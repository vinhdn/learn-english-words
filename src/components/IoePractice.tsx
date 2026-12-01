import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import {
  ArrowLeft, Check, ChevronRight, Clock3, FastForward, Info, Layers, ListChecks, Play, RotateCcw, Star, Timer, Trophy, Volume2, X,
} from 'lucide-react'
import {
  IOE_EXAMS, IOE_FORMATS, IOE_TOPICS, IOE_TOTAL_WORDS, IOE_BANK, buildExamQuestions, buildFormatQuestions, buildTopicQuestions,
  examById, formatByKind, ioeAudioKey, ioeSpeechForm, topicById,
  type IoeExamPreset, type IoeQuestion, type IoeQuestionKind, type IoeWord,
} from '../data/ioe'
import { bestPercent, makeIoeAttempt } from '../lib/ioeStorage'
import { speakEnglish } from '../lib/speech'
import type { AppSettings, IoeAttempt } from '../types'

const speakIoe = (text: string, rate: number) => speakEnglish(ioeSpeechForm(text), rate, ioeAudioKey(text))
const LETTERS = ['A', 'B', 'C', 'D']

interface AnswerRecord {
  question: IoeQuestion
  /** Index of the chosen option, -1 when skipped; typed answers use `typed`. */
  choice: number
  typed?: string
  correct: boolean
}

type QuizSource =
  | { type: 'topic'; topicId: string }
  | { type: 'exam'; examId: IoeExamPreset['id'] }
  | { type: 'format'; kind: IoeQuestionKind }

interface QuizSetup {
  source: QuizSource
  questions: IoeQuestion[]
  startedAt: number
  /** Retry rounds of wrong answers: always with feedback, untimed and not saved. */
  retry: boolean
}

type View =
  | { name: 'overview' }
  | ({ name: 'quiz' } & QuizSetup)
  | ({ name: 'result' } & QuizSetup & { answers: AnswerRecord[]; seconds: number; timedOut: boolean })

function formatTime(totalSeconds: number) {
  const safe = Math.max(0, Math.round(totalSeconds))
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`
}

function starsFor(percent: number) {
  if (percent >= 90) return 3
  if (percent >= 70) return 2
  if (percent >= 50) return 1
  return 0
}

function sourceTitle(source: QuizSource) {
  if (source.type === 'topic') return topicById(source.topicId).title
  if (source.type === 'format') return formatByKind(source.kind).title
  return examById(source.examId).title
}

function sourceAttemptId(source: QuizSource): string | null {
  if (source.type === 'topic') return source.topicId
  if (source.type === 'format') return `format:${source.kind}`
  return examById(source.examId).attemptId
}

function buildFor(source: QuizSource) {
  if (source.type === 'topic') return buildTopicQuestions(source.topicId)
  if (source.type === 'format') return buildFormatQuestions(source.kind)
  return buildExamQuestions(source.examId)
}

function timeLimit(setup: QuizSetup): number | null {
  if (setup.retry || setup.source.type !== 'exam') return null
  return examById(setup.source.examId).seconds
}

function isExamMode(setup: QuizSetup): boolean {
  return !setup.retry && setup.source.type === 'exam' && examById(setup.source.examId).exam
}

function answerLabel(question: IoeQuestion) {
  if (question.typed) return question.typed
  const choice = question.choices[question.answer]
  return choice?.text ?? choice?.word?.english ?? ''
}

function choiceLabel(question: IoeQuestion, record: AnswerRecord) {
  if (question.typed) return record.typed || '—'
  if (record.choice < 0) return ''
  const choice = question.choices[record.choice]
  return choice?.text ?? choice?.word?.english ?? ''
}

export function IoePage({ settings, attempts, onRecordAttempt }: { settings: AppSettings; attempts: IoeAttempt[]; onRecordAttempt: (attempt: IoeAttempt) => void }) {
  const [view, setView] = useState<View>({ name: 'overview' })
  const [openTopicId, setOpenTopicId] = useState<string>(IOE_TOPICS[0].id)

  const start = (source: QuizSource) => {
    setView({ name: 'quiz', source, questions: buildFor(source), startedAt: Date.now(), retry: false })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const retryWrong = (source: QuizSource, answers: AnswerRecord[]) => {
    const questions = answers.filter((item) => !item.correct).map((item, index) => ({ ...item.question, id: `${item.question.id}-retry-${index}-${Date.now()}` }))
    if (!questions.length) return
    setView({ name: 'quiz', source, questions, startedAt: Date.now(), retry: true })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const finish = (setup: QuizSetup, answers: AnswerRecord[], timedOut: boolean) => {
    const seconds = Math.round((Date.now() - setup.startedAt) / 1000)
    if (!setup.retry && answers.length) {
      onRecordAttempt(makeIoeAttempt({
        topicId: sourceAttemptId(setup.source),
        score: answers.filter((item) => item.correct).length,
        // Unanswered questions count as wrong, like the real exam.
        total: setup.questions.length,
        seconds,
      }))
    }
    setView({ ...setup, name: 'result', answers, seconds, timedOut })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (view.name === 'quiz') {
    return (
      <IoeQuiz
        key={view.startedAt}
        setup={view}
        settings={settings}
        onExit={() => setView({ name: 'overview' })}
        onFinish={(answers, timedOut) => finish(view, answers, timedOut)}
      />
    )
  }

  if (view.name === 'result') {
    return (
      <IoeResult
        setup={view}
        answers={view.answers}
        seconds={view.seconds}
        timedOut={view.timedOut}
        settings={settings}
        onRetryWrong={() => retryWrong(view.source, view.answers)}
        onAgain={() => start(view.source)}
        onBack={() => setView({ name: 'overview' })}
      />
    )
  }

  const openTopic = topicById(openTopicId)
  const formatGroups: { id: string; title: string }[] = [
    { id: 'word', title: 'Dạng bài với từ' },
    { id: 'sentence', title: 'Dạng bài với câu' },
    { id: 'workbook', title: `Bài tập từ sách luyện thi (${IOE_BANK.length} câu)` },
  ]

  return (
    <div className="page ioe-page">
      <header className="page-header">
        <span className="eyebrow"><Trophy aria-hidden="true" /> Ôn luyện IOE · Lớp 2</span>
        <h1>Luyện IOE đúng dạng đề</h1>
        <p>{IOE_TOPICS.length} chủ đề, {IOE_TOTAL_WORDS} từ vựng và các dạng bài theo đề luyện IOE lớp 2 (Global Success). Mọi câu đều trắc nghiệm A/B/C/D; đề cấp trường và cấp xã có 100 câu trong 15 phút.</p>
      </header>

      <section className="ioe-exam-section" aria-labelledby="ioe-mock-title">
        <div className="section-heading">
          <div><span className="eyebrow"><Timer aria-hidden="true" /> Thi thử</span><h2 id="ioe-mock-title">Chọn mức đề</h2></div>
        </div>
        <div className="ioe-exam-grid">
          {IOE_EXAMS.map((exam) => {
            const best = bestPercent(attempts, exam.attemptId)
            const count = attempts.filter((attempt) => attempt.topicId === exam.attemptId).length
            return (
              <article key={exam.id} className={`ioe-exam-card level-${exam.id}`}>
                <span className="ioe-exam-badge">{exam.subtitle}</span>
                <h3>{exam.title}</h3>
                <p>{exam.description}</p>
                <div className="ioe-exam-footer">
                  <span className="ioe-best">{best === null ? 'Chưa làm đề nào' : `Cao nhất ${best}% · ${count} lần`}</span>
                  <button className={exam.exam ? 'primary-button' : 'secondary-button'} onClick={() => start({ type: 'exam', examId: exam.id })} type="button"><Play fill="currentColor" aria-hidden="true" /> Bắt đầu</button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="ioe-formats-title">
        <div className="section-heading">
          <div><span className="eyebrow"><Layers aria-hidden="true" /> Luyện theo dạng bài</span><h2 id="ioe-formats-title">Mỗi dạng 10 câu, có giải thích</h2></div>
        </div>
        {formatGroups.map((group) => (
          <div key={group.id} className="ioe-format-group">
            <h3>{group.title}</h3>
            <div className="ioe-format-grid">
              {IOE_FORMATS.filter((format) => format.group === group.id).map((format) => {
                const Icon = format.icon
                const best = bestPercent(attempts, `format:${format.kind}`)
                return (
                  <button key={format.kind} className="ioe-format-card" onClick={() => start({ type: 'format', kind: format.kind })} type="button">
                    <span className="ioe-format-icon"><Icon aria-hidden="true" /></span>
                    <span className="ioe-format-copy"><strong>{format.title}</strong><small lang="en">{format.text}</small></span>
                    <span className="ioe-topic-best">{best === null ? <ChevronRight aria-hidden="true" /> : <><Star aria-hidden="true" /> {best}%</>}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="ioe-topics-title">
        <div className="section-heading">
          <div><span className="eyebrow"><ListChecks aria-hidden="true" /> Luyện theo chủ đề</span><h2 id="ioe-topics-title">Xem từ của chủ đề rồi làm 10 câu</h2></div>
        </div>
        <div className="ioe-topic-grid">
          {IOE_TOPICS.map((topic) => {
            const Icon = topic.icon
            const best = bestPercent(attempts, topic.id)
            const isOpen = topic.id === openTopicId
            return (
              <article key={topic.id} className={`ioe-topic-card${isOpen ? ' open' : ''}`} style={{ '--topic-color': topic.color } as CSSProperties}>
                <button className="ioe-topic-main" onClick={() => setOpenTopicId(topic.id)} type="button" aria-expanded={isOpen} aria-controls="ioe-word-panel">
                  <span className="ioe-topic-icon"><Icon aria-hidden="true" /></span>
                  <span className="ioe-topic-copy"><strong>{topic.title}</strong><small lang="en">{topic.english} · {topic.words.length} từ</small></span>
                </button>
                <div className="ioe-topic-footer">
                  <span className="ioe-topic-best">{best === null ? 'Chưa luyện' : <><Star aria-hidden="true" /> {best}%</>}</span>
                  <button className="text-button" onClick={() => start({ type: 'topic', topicId: topic.id })} type="button">Luyện <ChevronRight aria-hidden="true" /></button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section id="ioe-word-panel" className="ioe-word-panel" aria-labelledby="ioe-word-title" style={{ '--topic-color': openTopic.color } as CSSProperties}>
        <div className="section-heading">
          <div><span className="eyebrow">Sổ từ chủ đề</span><h2 id="ioe-word-title">{openTopic.title}</h2></div>
          <button className="primary-button compact" onClick={() => start({ type: 'topic', topicId: openTopic.id })} type="button"><Play fill="currentColor" aria-hidden="true" /> Luyện 10 câu</button>
        </div>
        <div className="ioe-word-grid">
          {openTopic.words.map((item) => (
            <article key={item.english} className="ioe-word-chip">
              <button className="ioe-word-main" onClick={() => void speakIoe(item.english, settings.speechRate)} type="button" aria-label={`Nghe từ ${item.english}, nghĩa ${item.vietnamese}`}>
                <IoeVisualView word={item} small />
                <span>
                  <strong lang="en">{item.english}</strong>
                  {item.ipa && <small className="ioe-ipa" lang="en">{item.ipa}</small>}
                  {settings.showVietnamese && <small>{item.vietnamese}</small>}
                </span>
                <Volume2 aria-hidden="true" />
              </button>
              {item.example && (
                <button className="ioe-example" onClick={() => void speakIoe(item.example!, settings.speechRate)} type="button" aria-label={`Nghe câu ví dụ: ${item.example}`}>
                  <span lang="en">{item.example}</span>
                  {settings.showVietnamese && item.exampleVi && <small>{item.exampleVi}</small>}
                </button>
              )}
            </article>
          ))}
        </div>
        {openTopic.patterns.length > 0 && (
          <>
            <h3 className="ioe-pattern-title">Mẫu câu hay gặp</h3>
            <div className="ioe-pattern-list">
              {openTopic.patterns.map((pattern) => (
                <button key={pattern} onClick={() => void speakIoe(pattern, settings.speechRate)} type="button">
                  <Volume2 aria-hidden="true" /><span lang="en">{pattern}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </section>

      <aside className="ioe-parent-note">
        <Info aria-hidden="true" />
        <div>
          <strong>Gợi ý cho bố mẹ</strong>
          <p>Đề 100 câu chỉ có khoảng 9 giây mỗi câu. Trước khi làm đề, cho con luyện từng chủ đề và các dạng bài con hay sai (xem phần “Kết quả theo dạng bài” sau mỗi đề). Câu khó thì bấm “Bỏ qua” để giữ thời gian. Thể lệ và lịch thi IOE có thể thay đổi theo năm học; bố mẹ xem thông báo trên ioe.vn hoặc hỏi giáo viên.</p>
        </div>
      </aside>
    </div>
  )
}

function IoeVisualView({ word, small = false }: { word: IoeWord; small?: boolean }) {
  const className = `ioe-visual${small ? ' small' : ''}`
  if (word.swatch) return <span className={`${className} swatch`} style={{ '--swatch': word.swatch } as CSSProperties} aria-hidden="true"><i /></span>
  if (word.glyph) return <span className={`${className} glyph`} aria-hidden="true"><strong>{word.glyph}</strong></span>
  if (word.emoji) return <span className={`${className} emoji`} aria-hidden="true">{word.emoji}</span>
  return <span className={`${className} text-only`} aria-hidden="true"><strong>{word.english.slice(0, 2)}</strong></span>
}

interface IoeQuizProps {
  setup: QuizSetup
  settings: AppSettings
  onExit: () => void
  onFinish: (answers: AnswerRecord[], timedOut: boolean) => void
}

function IoeQuiz({ setup, settings, onExit, onFinish }: IoeQuizProps) {
  const { questions, startedAt } = setup
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<AnswerRecord[]>([])
  const [now, setNow] = useState(Date.now())
  const limit = timeLimit(setup)
  const examMode = isExamMode(setup)
  const elapsed = Math.floor((now - startedAt) / 1000)
  const remaining = limit === null ? 0 : limit - elapsed
  const question = questions[index]
  const current = examMode ? undefined : answers[index]

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (limit !== null && remaining <= 0) onFinish(answers, true)
    // onFinish is stable for the lifetime of this quiz instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [limit, remaining <= 0])

  const record = (choice: number, typed?: string) => {
    if (answers.length > index) return
    const correct = question.typed
      ? (typed ?? '').trim().toUpperCase() === question.typed
      : choice === question.answer
    const next = [...answers, { question, choice, typed, correct }]
    setAnswers(next)
    if (examMode) {
      if (index + 1 >= questions.length) onFinish(next, false)
      else setIndex(index + 1)
    }
  }

  const next = () => {
    if (index + 1 >= questions.length) onFinish(answers, false)
    else setIndex(index + 1)
  }

  const exit = () => {
    if (!answers.length || window.confirm('Dừng bài này? Kết quả các câu đã làm sẽ không được lưu.')) onExit()
  }

  const submitEarly = () => {
    if (window.confirm(`Nộp bài bây giờ? Còn ${questions.length - answers.length} câu chưa làm sẽ tính là sai.`)) onFinish(answers, false)
  }

  const title = `${sourceTitle(setup.source)}${setup.retry ? ' · Luyện lại câu sai' : ''}`

  return (
    <div className="page ioe-quiz-page">
      <div className="ioe-quiz-header">
        <button className="icon-button" onClick={exit} type="button" aria-label="Thoát bài luyện"><ArrowLeft aria-hidden="true" /></button>
        <div className="ioe-quiz-heading">
          <span className="eyebrow">{title}</span>
          <strong>Câu {index + 1}/{questions.length}</strong>
          <div className="ioe-quiz-bar" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answers.length} aria-label="Tiến độ bài làm">
            <span style={{ width: `${(answers.length / questions.length) * 100}%` }} />
          </div>
        </div>
        <span className={`session-timer${limit !== null && remaining <= 60 ? ' overtime' : ''}`}>
          {limit !== null ? <Timer aria-hidden="true" /> : <Clock3 aria-hidden="true" />}
          <span aria-label={limit !== null ? 'Thời gian còn lại' : 'Thời gian đã làm'}>{formatTime(limit !== null ? remaining : elapsed)}</span>
        </span>
      </div>

      <QuestionCard key={question.id} number={index + 1} question={question} settings={settings} result={current} onAnswer={record} />

      {examMode && (
        <div className="ioe-exam-actions">
          <button className="secondary-button" onClick={() => record(-1)} type="button"><FastForward aria-hidden="true" /> Bỏ qua</button>
          <button className="text-button" onClick={submitEarly} type="button"><Check aria-hidden="true" /> Nộp bài</button>
        </div>
      )}

      {current && (
        <div className="ioe-next-row">
          <button className="primary-button large" onClick={next} type="button" autoFocus>
            {index + 1 >= questions.length ? <><Trophy aria-hidden="true" /> Xem kết quả</> : <>Câu tiếp <ChevronRight aria-hidden="true" /></>}
          </button>
        </div>
      )}
    </div>
  )
}

interface QuestionCardProps {
  number: number
  question: IoeQuestion
  settings: AppSettings
  result?: AnswerRecord
  onAnswer: (choice: number, typed?: string) => void
}

function QuestionCard({ number, question, settings, result, onAnswer }: QuestionCardProps) {
  const play = () => { if (question.audio) void speakIoe(question.audio, settings.speechRate) }
  const listening = Boolean(question.autoplay)

  useEffect(() => {
    if (question.autoplay) play()
    // Play once when a listening question appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id])

  const promptIsStem = question.stemStyle === 'sentence' && question.prompt === question.stem

  return (
    <section className="ioe-question-card" aria-labelledby={`${question.id}-prompt`}>
      <span className="ioe-kind-tag">{formatByKind(question.kind).title}</span>
      <h1 id={`${question.id}-prompt`} className={promptIsStem ? 'ioe-prompt sentence' : 'ioe-prompt'} lang="en">
        <span className="ioe-number">{number}.</span> {promptIsStem ? <SentenceWithBlank text={question.prompt} result={result} answer={answerLabel(question)} /> : question.prompt}
      </h1>
      {question.promptVi && <p className="ioe-prompt-vi">{question.promptVi}</p>}
      {question.stem && question.stemStyle === 'tokens' && !question.prompt.includes(question.stem) && <p className="ioe-tokens" lang="en">{question.stem}</p>}

      {question.passage && <div className="ioe-passage" lang="en">{question.passage}</div>}

      {(question.picture || listening) && (
        <div className="ioe-stage ioe-stage-row">
          {question.picture && (question.pictureCount
            ? <CountGrid word={question.picture} count={question.pictureCount} />
            : <IoeVisualView word={question.picture} />)}
          {listening && <button className="listen-hero" onClick={play} type="button"><Volume2 aria-hidden="true" /> Nghe lại</button>}
        </div>
      )}

      {question.typed
        ? <TypedAnswer question={question} result={result} onAnswer={(value) => onAnswer(-1, value)} />
        : <ChoiceGrid question={question} result={result} onAnswer={onAnswer} />}

      {result && <AnswerFeedback question={question} result={result} onPlay={question.audio ? play : undefined} />}
    </section>
  )
}

function SentenceWithBlank({ text, result, answer }: { text: string; result?: AnswerRecord; answer: string }) {
  const parts = text.split('___')
  if (parts.length < 2) return <>{text}</>
  return (
    <>
      {parts.map((part, index) => (
        <span key={index}>{part}{index < parts.length - 1 && <span className={`ioe-blank${result ? (result.correct ? ' correct' : ' incorrect') : ''}`}>{result ? answer : '\u00a0'}</span>}</span>
      ))}
    </>
  )
}

function CountGrid({ word, count }: { word: IoeWord; count: number }) {
  return (
    <span className="ioe-count-grid" role="img" aria-label={`Một nhóm ${word.english}`}>
      {Array.from({ length: count }, (_, index) => <span key={index}>{word.emoji}</span>)}
    </span>
  )
}

function ChoiceGrid({ question, result, onAnswer }: { question: IoeQuestion; result?: AnswerRecord; onAnswer: (choice: number) => void }) {
  const pictures = question.choices.every((choice) => choice.word)
  const long = question.choices.some((choice) => (choice.text?.length ?? 0) > 16)
  const short = !pictures && question.choices.every((choice) => (choice.text?.length ?? 99) <= 9)
  return (
    <div className={`ioe-choice-grid${pictures ? ' pictures' : ''}${long ? ' long' : ''}${short ? ' short' : ''}`}>
      {question.choices.map((choice, index) => {
        const isAnswer = index === question.answer
        const isPicked = result?.choice === index
        const state = result ? (isAnswer ? ' correct' : isPicked ? ' incorrect' : ' dimmed') : ''
        return (
          <button key={index} className={`ioe-choice${state}`} onClick={() => onAnswer(index)} disabled={Boolean(result)} type="button" lang="en"
            aria-label={choice.word ? `${LETTERS[index]}. hình ${choice.word.english}` : undefined}>
            <span className="ioe-choice-letter">{LETTERS[index]}</span>
            {choice.word ? <IoeVisualView word={choice.word} /> : <span className="ioe-choice-text">{choice.text}</span>}
            {result && isAnswer && <Check aria-hidden="true" />}
            {result && isPicked && !isAnswer && <X aria-hidden="true" />}
          </button>
        )
      })}
    </div>
  )
}

function TypedAnswer({ question, result, onAnswer }: { question: IoeQuestion; result?: AnswerRecord; onAnswer: (value: string) => void }) {
  const [value, setValue] = useState('')
  const size = question.typed?.length ?? 1
  return (
    <form className="ioe-typed" onSubmit={(event) => { event.preventDefault(); if (value.trim()) onAnswer(value) }}>
      <strong className="ioe-masked" lang="en">{question.stem}</strong>
      <label className="sr-only" htmlFor={`${question.id}-typed`}>Gõ {size} chữ cái còn thiếu</label>
      <input id={`${question.id}-typed`} value={result ? (result.typed ?? '') : value} onChange={(event) => setValue(event.target.value.replace(/[^a-z]/gi, '').slice(0, size).toUpperCase())}
        maxLength={size} autoComplete="off" autoCapitalize="characters" spellCheck={false} disabled={Boolean(result)} inputMode="text" lang="en" />
      {!result && <button className="primary-button" type="submit" disabled={!value.trim()}><Check aria-hidden="true" /> Kiểm tra</button>}
    </form>
  )
}

function AnswerFeedback({ question, result, onPlay }: { question: IoeQuestion; result: AnswerRecord; onPlay?: () => void }) {
  return (
    <div className={`feedback ${result.correct ? 'correct' : 'retry'}`} role="status" aria-live="polite">
      {result.correct ? <Check aria-hidden="true" /> : <RotateCcw aria-hidden="true" />}
      <span>
        <strong>{result.correct ? 'Đúng rồi, giỏi quá!' : `Đáp án đúng: ${answerLabel(question)}`}</strong>
        {question.explain && <small>{question.explain}</small>}
      </span>
      {onPlay && <button className="sound-button icon-only" onClick={onPlay} type="button" aria-label="Nghe lại"><Volume2 aria-hidden="true" /></button>}
    </div>
  )
}

interface IoeResultProps {
  setup: QuizSetup
  answers: AnswerRecord[]
  seconds: number
  timedOut: boolean
  settings: AppSettings
  onRetryWrong: () => void
  onAgain: () => void
  onBack: () => void
}

function IoeResult({ setup, answers, seconds, timedOut, settings, onRetryWrong, onAgain, onBack }: IoeResultProps) {
  const total = setup.questions.length
  const score = answers.filter((item) => item.correct).length
  const unanswered = total - answers.length
  const skipped = answers.filter((item) => item.choice < 0 && !item.typed).length
  const percent = total ? Math.round((score / total) * 100) : 0
  const stars = starsFor(percent)
  const wrong = answers.filter((item) => !item.correct)
  const title = `${sourceTitle(setup.source)}${setup.retry ? ' · Luyện lại câu sai' : ''}`
  const message = percent >= 90 ? 'Xuất sắc! Con nắm rất chắc.' : percent >= 70 ? 'Rất tốt! Ôn thêm vài từ nữa là vững.' : percent >= 50 ? 'Con đang tiến bộ. Mình xem lại câu sai nhé.' : 'Không sao cả. Mình xem lại từ rồi luyện tiếp nhé.'
  const breakdown = useMemo(() => IOE_FORMATS.map((format) => {
    const asked = setup.questions.filter((question) => question.kind === format.kind).length
    const right = answers.filter((item) => item.question.kind === format.kind && item.correct).length
    return { ...format, asked, right }
  }).filter((row) => row.asked > 0), [answers, setup.questions])
  const notes = [
    timedOut ? 'Hết giờ' : null,
    unanswered > 0 ? `${unanswered} câu chưa làm` : null,
    skipped > 0 ? `${skipped} câu bỏ qua` : null,
  ].filter(Boolean)

  return (
    <div className="page ioe-result-page">
      <section className="ioe-result-card">
        <span className="eyebrow"><Trophy aria-hidden="true" /> {title}</span>
        <div className="ioe-stars" aria-label={`${stars} trên 3 sao`}>
          {[1, 2, 3].map((value) => <Star key={value} className={value <= stars ? 'filled' : ''} aria-hidden="true" />)}
        </div>
        <h1>{score}/{total} câu đúng</h1>
        <p>{message}</p>
        <p className="ioe-result-meta"><Clock3 aria-hidden="true" /> {formatTime(seconds)}{notes.length ? ` · ${notes.join(' · ')}` : ''}</p>
        <div className="ioe-result-actions">
          {wrong.length > 0 && <button className="primary-button" onClick={onRetryWrong} type="button"><RotateCcw aria-hidden="true" /> Luyện lại {wrong.length} câu sai</button>}
          <button className={wrong.length ? 'secondary-button' : 'primary-button'} onClick={onAgain} type="button"><Play aria-hidden="true" /> Làm đề mới</button>
          <button className="text-button" onClick={onBack} type="button"><ArrowLeft aria-hidden="true" /> Về trang IOE</button>
        </div>
      </section>

      {breakdown.length > 1 && (
        <section className="ioe-breakdown" aria-labelledby="ioe-breakdown-title">
          <h2 id="ioe-breakdown-title">Kết quả theo dạng bài</h2>
          <ul>
            {breakdown.map((row) => {
              const Icon = row.icon
              const rate = row.asked ? Math.round((row.right / row.asked) * 100) : 0
              return (
                <li key={row.kind}>
                  <span className="ioe-format-icon"><Icon aria-hidden="true" /></span>
                  <span className="ioe-breakdown-name">{row.title}</span>
                  <span className="ioe-breakdown-bar" aria-hidden="true"><i style={{ width: `${rate}%` }} /></span>
                  <strong>{row.right}/{row.asked}</strong>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {wrong.length > 0 && (
        <section className="ioe-review" aria-labelledby="ioe-review-title">
          <h2 id="ioe-review-title">Xem lại câu chưa đúng</h2>
          <ul>
            {wrong.map((item) => {
              const picked = choiceLabel(item.question, item)
              const correctText = answerLabel(item.question)
              const context = item.question.stem && item.question.stemStyle === 'tokens' ? `${item.question.prompt.replace(/:$/, '')}: ${item.question.stem}` : item.question.prompt
              return (
                <li key={item.question.id}>
                  <span className="ioe-review-context" lang="en">{context}</span>
                  <span className="ioe-review-answers">
                    <span className="wrong" lang="en">{picked ? `Con chọn: ${picked}` : 'Bỏ qua'}</span>
                    <span className="right" lang="en">Đúng: {correctText}</span>
                  </span>
                  {item.question.audio && <button className="sound-button icon-only" onClick={() => void speakIoe(item.question.audio!, settings.speechRate)} type="button" aria-label={`Nghe ${correctText}`}><Volume2 aria-hidden="true" /></button>}
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
