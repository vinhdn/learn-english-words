let activeAudio: HTMLAudioElement | null = null
let finishActive: ((played: boolean) => void) | null = null
const AUDIO_VERSION = '3'

export function canSpeak(): boolean {
  return typeof window !== 'undefined' && ('speechSynthesis' in window || typeof Audio !== 'undefined')
}

/** Android Chrome trả danh sách giọng rỗng cho tới khi sự kiện voiceschanged chạy. */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis
  const voices = synth.getVoices()
  if (voices.length) return Promise.resolve(voices)
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices())
    synth.addEventListener('voiceschanged', done, { once: true })
    window.setTimeout(done, 800)
  })
}

async function synthesizeEnglish(text: string, rate: number): Promise<boolean> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false
  const synth = window.speechSynthesis
  const voices = await loadVoices()
  const isEnglish = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase().startsWith('en')
  const isUs = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase() === 'en-us'

  return new Promise((resolve) => {
    synth.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice =
      voices.find((voice) => isUs(voice) && /Samantha|Ava|Google US English|Aria|Jenny/i.test(voice.name)) ??
      voices.find(isUs) ??
      voices.find(isEnglish) ??
      null
    utterance.lang = 'en-US'
    utterance.rate = rate
    utterance.pitch = 1.05
    utterance.volume = 1
    utterance.onend = () => resolve(true)
    utterance.onerror = () => resolve(false)
    synth.speak(utterance)
    // Một số máy Android bị kẹt hàng đợi nếu không resume.
    if (synth.paused) synth.resume()
  })
}

export function stopSpeaking() {
  finishActive?.(false)
  finishActive = null
  if (activeAudio) {
    activeAudio.pause()
    activeAudio.removeAttribute('src')
    activeAudio = null
  }
  if (typeof window !== 'undefined') window.speechSynthesis?.cancel()
}

export function speakEnglish(text: string, rate = 0.85, audioKey?: string): Promise<boolean> {
  stopSpeaking()
  if (!audioKey || typeof Audio === 'undefined') return synthesizeEnglish(text, rate)

  const audio = new Audio(`/audio/${audioKey}.mp3?v=${AUDIO_VERSION}`)
  audio.preload = 'auto'
  activeAudio = audio

  return new Promise((resolve) => {
    let settled = false
    const finish = (played: boolean) => {
      if (settled) return
      settled = true
      if (activeAudio === audio) activeAudio = null
      if (finishActive === finish) finishActive = null
      resolve(played)
    }
    const fallback = () => {
      if (settled) return
      settled = true
      if (activeAudio === audio) activeAudio = null
      if (finishActive === finish) finishActive = null
      void synthesizeEnglish(text, rate).then(resolve)
    }
    finishActive = finish
    audio.onended = () => finish(true)
    audio.onerror = fallback
    // Gọi play() đồng bộ ngay trong thao tác chạm để Android cho phép phát.
    const playback = audio.play()
    if (playback) playback.catch((error: DOMException) => {
      if (error?.name === 'AbortError') finish(false)
      else fallback()
    })
  })
}
