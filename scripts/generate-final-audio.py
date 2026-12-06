"""Render MP3 phát âm cho website ôn thi cuối kỳ (public/audio/final).

Yêu cầu: Node + dependency dự án, Python có `edge-tts`, FFmpeg trong PATH.

    python scripts/generate-final-audio.py          # chỉ tạo file còn thiếu
    python scripts/generate-final-audio.py --force  # render lại toàn bộ
"""
from __future__ import annotations

import argparse
import asyncio
import json
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public' / 'audio'
TMP = ROOT / '.deploy' / 'final-audio'
VOICE = 'en-US-AriaNeural'
RATE = '-12%'
FILTER = ('silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,areverse,'
          'silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,'
          'highpass=f=70,lowpass=f=10000,loudnorm=I=-17:TP=-2:LRA=7,adelay=140,apad=pad_dur=0.28,asetpts=N/SR/TB')


def load_clips() -> list[dict[str, str]]:
    compiled = TMP / 'data'
    tsc = ROOT / 'node_modules' / '.bin' / ('tsc.cmd' if sys.platform == 'win32' else 'tsc')
    subprocess.run([str(tsc), str(ROOT / 'src' / 'data' / 'midterm.ts'), '--ignoreConfig', '--outDir', str(compiled),
                    '--module', 'ES2022', '--target', 'ES2022', '--skipLibCheck'], check=True)
    module = (compiled / 'midterm.js').as_uri()
    script = f"import('{module}').then(m => process.stdout.write(JSON.stringify(m.audioClips())))"
    result = subprocess.run(['node', '--input-type=module', '-e', script], check=True, capture_output=True, text=True, encoding='utf-8')
    return json.loads(result.stdout)


async def render(clip: dict[str, str], semaphore: asyncio.Semaphore) -> None:
    target = OUT / f"{clip['key']}.mp3"
    raw = TMP / f"{clip['key'].replace('/', '_')}.raw.mp3"
    async with semaphore:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(clip['text'], VOICE, rate=RATE).save(str(raw))
                break
            except Exception:
                if attempt == 2:
                    raise
                await asyncio.sleep(2)
        target.parent.mkdir(parents=True, exist_ok=True)
        proc = await asyncio.create_subprocess_exec(
            'ffmpeg', '-y', '-loglevel', 'error', '-i', str(raw), '-af', FILTER,
            '-codec:a', 'libmp3lame', '-b:a', '64k', '-ar', '44100', '-ac', '1', str(target))
        if await proc.wait() != 0:
            raise RuntimeError(f"ffmpeg failed for {clip['key']}")
        raw.unlink(missing_ok=True)


async def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument('--force', action='store_true')
    args = parser.parse_args()
    TMP.mkdir(parents=True, exist_ok=True)
    try:
        clips = load_clips()
        final_dir = OUT / 'final'
        if args.force and final_dir.exists():
            shutil.rmtree(final_dir)
        todo = [clip for clip in clips if not (OUT / f"{clip['key']}.mp3").exists()]
        semaphore = asyncio.Semaphore(6)
        await asyncio.gather(*(render(clip, semaphore) for clip in todo))
        keys = {f"{clip['key']}.mp3" for clip in clips}
        for stale in final_dir.glob('*.mp3'):
            if f'final/{stale.name}' not in keys:
                stale.unlink()
        (final_dir / 'manifest.json').write_text(json.dumps({
            'version': 3,
            'generatedAt': datetime.now(timezone.utc).isoformat(),
            'voice': VOICE, 'rate': RATE, 'locale': 'en-US', 'files': len(clips),
            'processing': {'loudness': '-17 LUFS', 'truePeak': '-2 dBTP', 'leadingSilenceMs': 140,
                           'trailingSilenceMs': 280, 'sampleRate': 44100, 'channels': 1, 'bitrate': '64k'},
            'clips': {clip['key'].removeprefix('final/'): clip['text'] for clip in clips},
        }, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'Audio ready: {len(todo)} rendered, {len(clips) - len(todo)} kept, {len(clips)} total, voice {VOICE}.')
    finally:
        shutil.rmtree(TMP, ignore_errors=True)


if __name__ == '__main__':
    asyncio.run(main())
