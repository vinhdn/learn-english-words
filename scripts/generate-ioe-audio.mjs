// Generates MP3 files for the IOE tab (words, patterns and practice sentences).
// Requires Python with `edge-tts` (pip install edge-tts), FFmpeg on PATH and Node 22+.
// Run: npm run audio:ioe            (only missing files)
//      npm run audio:ioe -- --force (regenerate everything)
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { promisify } from 'node:util'

const run = promisify(execFile)
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tempDir = join(root, '.deploy', 'ioe-audio-temp')
const outputDir = join(root, 'public', 'audio')
const force = process.argv.includes('--force')
const voice = process.argv.find((argument) => argument.startsWith('--voice='))?.split('=')[1] || 'en-US-AvaNeural'
const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
const ffmpeg = process.env.FFMPEG || 'ffmpeg'
const rates = { word: '-15%', sentence: '-8%' }
const leadingSilenceMs = 140
const trailingSilenceSeconds = 0.28
const concurrency = 6

const { ioeAudioTexts } = await import(pathToFileURL(join(root, 'src', 'data', 'ioe.ts')).href)
const entries = ioeAudioTexts()

mkdirSync(tempDir, { recursive: true })
mkdirSync(outputDir, { recursive: true })

let generated = 0
let skipped = 0
const failures = []

async function generate(entry) {
  const output = join(outputDir, `${entry.key}.mp3`)
  if (!force && existsSync(output)) {
    skipped += 1
    return
  }
  const source = join(tempDir, `${entry.key}.src.mp3`)
  const encoded = join(tempDir, `${entry.key}.mp3`)
  try {
    await run(python, ['-m', 'edge_tts', '--voice', voice, `--rate=${rates[entry.kind]}`, '--text', entry.text, '--write-media', source])
    await run(ffmpeg, [
      '-y', '-loglevel', 'error', '-i', source,
      '-af', `silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,highpass=f=70,lowpass=f=10000,loudnorm=I=-17:TP=-2:LRA=7,adelay=${leadingSilenceMs},apad=pad_dur=${trailingSilenceSeconds},asetpts=N/SR/TB`,
      '-codec:a', 'libmp3lame', '-b:a', '64k', '-ar', '44100', '-ac', '1',
      '-metadata', `title=${entry.text}`,
      '-metadata', `artist=Vườn Từ Vựng IOE (${voice})`,
      encoded,
    ])
    renameSync(encoded, output)
    generated += 1
    if (generated % 25 === 0) process.stdout.write(`Generated ${generated} IOE audio files…\n`)
  } catch (error) {
    failures.push(`${entry.key}: ${error instanceof Error ? error.message.split('\n')[0] : error}`)
  } finally {
    rmSync(source, { force: true })
  }
}

try {
  const queue = [...entries]
  await Promise.all(Array.from({ length: concurrency }, async () => {
    while (queue.length) await generate(queue.shift())
  }))

  writeFileSync(join(outputDir, 'ioe-manifest.json'), `${JSON.stringify({
    version: 1,
    generatedAt: new Date().toISOString(),
    voice,
    engine: 'edge-tts',
    locale: 'en-US',
    files: entries.length,
    words: entries.filter((entry) => entry.kind === 'word').length,
    sentences: entries.filter((entry) => entry.kind === 'sentence').length,
    processing: { rates, leadingSilenceMs, trailingSilenceMs: trailingSilenceSeconds * 1000, loudness: '-17 LUFS', truePeak: '-2 dBTP', sampleRate: 44100, channels: 1, bitrate: '64k' },
    entries: entries.map(({ key, text, kind }) => ({ key, text, kind })),
  }, null, 2)}\n`)
} finally {
  rmSync(tempDir, { recursive: true, force: true })
}

console.log(`IOE audio: ${generated} generated, ${skipped} already existed, ${failures.length} failed, ${entries.length} total, voice ${voice}.`)
if (failures.length) {
  console.error(failures.join('\n'))
  process.exitCode = 1
}
