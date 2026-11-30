import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowLeft, Check, ChevronRight, Clock3, Delete, FastForward, Info, ListChecks, Play, RotateCcw, Star, Timer, Trophy, Volume2, X,
} from 'lucide-react'
import {
  IOE_EXAMS, IOE_FORMATS, IOE_TOPICS, IOE_TOTAL_WORDS, buildExamQuestions, buildTopicQuestions, examById, ioeAudioKey,
  ioeSpeechForm, questionSpeechText, topicById,
  type IoeExamPreset, type IoeQuestion, type IoeWord,
} from '../data/ioe'
import { bestPercent, makeIoeAttempt } from '../lib/ioeStorage'
import { speakEnglish } from '../lib/speech'
import type { AppSettings, IoeAttempt } from '../types'

const speakIoe = (text: string, rate: number) => speakEnglish(ioeSpeechForm(text), rate, ioeAudioKey(text))

interface AnswerRecord {
  question: IoeQuestion
  given: string
  correct: boolean
}

type QuizSource = { type: 'topic'; topicId: string } | { type: 'exam'; examId: IoeExamPreset['id'] }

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

const normalize = (value: string) => value.trim().toLowerCase().replace(/[’']/g, "'")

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
  return source.type === 'topic' ? topicById(source.topicId).title : examById(source.examId).title
}

function sourceAttemptId(source: QuizSource): string | null {
  return source.type === 'topic' ? source.topicId : examById(source.examId).attemptId
}

function buildFor(source: QuizSource) {
  return source.type === 'topic' ? buildTopicQuestions(source.topicId) : buildExamQuestions(source.examId)
}

/** Seconds allowed, or null when the round is untimed. */
function timeLimit(setup: QuizSetup): number | null {
  if (setup.retry || setup.source.type === 'topic') return null
  return examById(setup.source.examId).seconds
}

function isExamMode(setup: QuizSetup): boolean {
  return !setup.retry && setup.source.type === 'exam' && examById(setup.source.examId).exam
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

  return (
    <div className="page ioe-page">
      <header className="page-header">
        <span className="eyebrow"><Trophy aria-hidden="true" /> Ôn luyện IOE · Lớp 2</span>
        <h1>Luyện IOE từng chút một</h1>
        <p>IOE là sân chơi Olympic tiếng Anh trên mạng cho học sinh phổ thông. Tab này gom {IOE_TOPICS.length} chủ đề với {IOE_TOTAL_WORDS} từ quen thuộc của lớp 2 và 7 dạng bài hay gặp. Đề cấp trường và cấp xã mô phỏng 100 câu trong 15 phút.</p>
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
        <ul className="ioe-format-list" aria-label="Các dạng bài">
          {IOE_FORMATS.map((format) => {
            const Icon = format.icon
            return (
              <li key={format.kind}>
                <span className="ioe-format-icon"><Icon aria-hidden="true" /></span>
                <span><strong>{format.title}</strong><small>{format.text}</small></span>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="ioe-topics-title">
        <div className="section-heading">
          <div><span className="eyebrow"><ListChecks aria-hidden="true" /> Luyện theo chủ đề</span><h2 id="ioe-topics-title">Chọn chủ đề, xem từ rồi làm 10 câu</h2></div>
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
            <button key={item.english} className="ioe-word-chip" onClick={() => void speakIoe(item.english, settings.speechRate)} type="button" aria-label={`Nghe từ ${item.english}, nghĩa ${item.vietnamese}`}>
              <IoeVisualView word={item} small />
              <span><strong lang="en">{item.english}</strong>{settings.showVietnamese && <small>{item.vietnamese}</small>}</span>
              <Volume2 aria-hidden="true" />
            </button>
          ))}
        </div>
        <h3 className="ioe-pattern-title">Mẫu câu hay gặp</h3>
        <div className="ioe-pattern-list">
          {openTopic.patterns.map((pattern) => (
            <button key={pattern} onClick={() => void speakIoe(pattern, settings.speechRate)} type="button">
              <Volume2 aria-hidden="true" /><span lang="en">{pattern}</span>
            </button>
          ))}
        </div>
      </section>

      <aside className="ioe-parent-note">
        <Info aria-hidden="true" />
        <div>
          <strong>Gợi ý cho bố mẹ</strong>
          <p>Đề 100 câu chỉ có khoảng 9 giây mỗi câu, nên trước khi làm đề thật hãy cho con luyện từng chủ đề cho quen từ. Khi làm đề thi thử, con chọn đáp án là sang câu mới, câu khó thì bấm “Bỏ qua” để giữ thời gian. Thể lệ và lịch thi IOE có thể thay đổi theo năm học; bố mẹ xem thông báo trên ioe.vn hoặc hỏi giáo viên.</p>
        </div>
      </aside>
    </div>
  )
}

function IoeVisualView({ word, small = false }: { word: IoeWord; small?: boolean }) {
  const visual = word.visual
  const className = `ioe-visual${small ? ' small' : ''}`
  if (!visual) return <span className={`${className} text-only`} aria-hidden="true"><strong>{word.english.slice(0, 2)}</strong></span>
  if (visual.swatch) return <span className={`${className} swatch`} style={{ '--swatch': visual.swatch } as CSSProperties} aria-hidden="true"><i /></span>
  if (visual.glyph) return <span className={`${className} glyph`} aria-hidden="true"><strong>{visual.glyph}</strong></span>
  const Icon = visual.icon!
  return <span className={className} aria-hidden="true"><Icon strokeWidth={1.8} /></span>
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

  const record = (given: string) => {
    if (answers.length > index) return
    const next = [...answers, { question, given, correct: given !== '' && normalize(given) === normalize(question.answer) }]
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

      <QuestionCard key={question.id} question={question} settings={settings} result={current} onAnswer={record} />

      {examMode && (
        <div className="ioe-exam-actions">
          <button className="secondary-button" onClick={() => record('')} type="button"><FastForward aria-hidden="true" /> Bỏ qua</button>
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

const KIND_PROMPTS: Record<IoeQuestion['kind'], string> = {
  picture: 'Nhìn tranh, chọn từ đúng',
  listen: 'Nghe và chọn từ con nghe được',
  'missing-letter': 'Chọn chữ cái còn thiếu',
  unscramble: 'Sắp xếp chữ cái thành từ đúng',
  'odd-one-out': 'Chọn từ khác loại',
  'fill-blank': 'Chọn từ điền vào chỗ trống',
  reorder: 'Sắp xếp các từ thành câu đúng',
}

interface QuestionCardProps {
  question: IoeQuestion
  settings: AppSettings
  result?: AnswerRecord
  onAnswer: (given: string) => void
}

function QuestionCard({ question, settings, result, onAnswer }: QuestionCardProps) {
  const speech = questionSpeechText(question)
  const play = (text = speech) => void speakIoe(text, settings.speechRate)

  useEffect(() => {
    if (question.kind === 'listen') play()
    // Play once when a listening question appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id])

  return (
    <section className="ioe-question-card" aria-labelledby={`${question.id}-prompt`}>
      <span className="ioe-kind-tag">{IOE_FORMATS.find((format) => format.kind === question.kind)?.title}</span>
      <h1 id={`${question.id}-prompt`}>{KIND_PROMPTS[question.kind]}</h1>
      <QuestionBody question={question} result={result} onAnswer={onAnswer} onPlay={play} />
      {result && <AnswerFeedback question={question} result={result} showVietnamese={settings.showVietnamese} onPlay={() => play()} />}
    </section>
  )
}

function QuestionBody({ question, result, onAnswer, onPlay }: { question: IoeQuestion; result?: AnswerRecord; onAnswer: (given: string) => void; onPlay: (text?: string) => void }) {
  switch (question.kind) {
    case 'picture':
      return (
        <>
          <div className="ioe-stage"><IoeVisualView word={question.word} /></div>
          <ChoiceGrid options={question.options} answer={question.answer} result={result} onAnswer={onAnswer} english />
        </>
      )
    case 'listen':
      return (
        <>
          <button className="listen-hero" onClick={() => onPlay()} type="button"><Volume2 aria-hidden="true" /> Nghe lại</button>
          <ChoiceGrid options={question.options} answer={question.answer} result={result} onAnswer={onAnswer} english />
        </>
      )
    case 'missing-letter':
      return (
        <>
          <div className="ioe-stage ioe-stage-row">
            <IoeVisualView word={question.word} small />
            <strong className="ioe-masked" lang="en" aria-label={`Từ còn thiếu một chữ: ${question.masked.replace('_', 'chỗ trống')}`}>{question.masked}</strong>
            <button className="sound-button icon-only" onClick={() => onPlay()} type="button" aria-label="Nghe từ"><Volume2 aria-hidden="true" /></button>
          </div>
          <ChoiceGrid options={question.options} answer={question.answer} result={result} onAnswer={onAnswer} letters english />
        </>
      )
    case 'unscramble':
      return <TileBuilder key={question.id} tokens={question.letters} joiner="" result={result} onAnswer={onAnswer} lead={<IoeVisualView word={question.word} small />} onPlay={() => onPlay()} />
    case 'odd-one-out':
      return <ChoiceGrid options={question.options} answer={question.answer} result={result} onAnswer={onAnswer} english />
    case 'fill-blank':
      return (
        <>
          <p className="ioe-sentence" lang="en">{question.sentence.text.split('___').map((part, partIndex, parts) => (
            <span key={partIndex}>{part}{partIndex < parts.length - 1 && <span className={`ioe-blank${result ? (result.correct ? ' correct' : ' incorrect') : ''}`}>{result ? question.answer : '\u00a0'}</span>}</span>
          ))}</p>
          <ChoiceGrid options={question.options} answer={question.answer} result={result} onAnswer={onAnswer} english />
        </>
      )
    case 'reorder':
      return <TileBuilder key={question.id} tokens={question.tokens} joiner=" " ending={question.ending} result={result} onAnswer={onAnswer} />
  }
}

function ChoiceGrid({ options, answer, result, onAnswer, letters = false, english = false }: { options: string[]; answer: string; result?: AnswerRecord; onAnswer: (given: string) => void; letters?: boolean; english?: boolean }) {
  return (
    <div className={`ioe-choice-grid${letters ? ' letters' : ''}`}>
      {options.map((option) => {
        const isAnswer = normalize(option) === normalize(answer)
        const isPicked = result && normalize(result.given) === normalize(option)
        const state = result ? (isAnswer ? ' correct' : isPicked ? ' incorrect' : ' dimmed') : ''
        return (
          <button key={option} className={`ioe-choice${state}`} onClick={() => onAnswer(option)} disabled={Boolean(result)} type="button" lang={english ? 'en' : undefined}>
            <span>{option}</span>
            {result && isAnswer && <Check aria-hidden="true" />}
            {result && isPicked && !isAnswer && <X aria-hidden="true" />}
          </button>
        )
      })}
    </div>
  )
}

interface TileBuilderProps {
  tokens: string[]
  joiner: string
  ending?: string
  result?: AnswerRecord
  onAnswer: (given: string) => void
  lead?: ReactNode
  onPlay?: () => void
}

function TileBuilder({ tokens, joiner, ending = '', result, onAnswer, lead, onPlay }: TileBuilderProps) {
  const [picked, setPicked] = useState<number[]>([])
  const built = picked.map((tokenIndex) => tokens[tokenIndex]).join(joiner)
  const complete = picked.length === tokens.length

  return (
    <div className="ioe-builder">
      <div className="ioe-stage ioe-stage-row">
        {lead}
        <div className={`ioe-build-line${result ? (result.correct ? ' correct' : ' incorrect') : ''}`} aria-live="polite" lang="en">
          {picked.length ? picked.map((tokenIndex, position) => (
            <button key={`${tokenIndex}-${position}`} className="ioe-built-tile" onClick={() => setPicked(picked.filter((_, itemIndex) => itemIndex !== position))} disabled={Boolean(result)} type="button" aria-label={`Bỏ ${tokens[tokenIndex]}`}>{tokens[tokenIndex]}</button>
          )) : <span className="ioe-build-placeholder">Bấm các ô bên dưới</span>}
          {ending && picked.length > 0 && <span className="ioe-ending">{ending}</span>}
        </div>
        {onPlay && <button className="sound-button icon-only" onClick={onPlay} type="button" aria-label="Nghe từ"><Volume2 aria-hidden="true" /></button>}
      </div>
      <div className="ioe-tile-bank">
        {tokens.map((token, tokenIndex) => (
          <button key={`${token}-${tokenIndex}`} className="ioe-tile" onClick={() => setPicked([...picked, tokenIndex])} disabled={Boolean(result) || picked.includes(tokenIndex)} type="button" lang="en">{token}</button>
        ))}
      </div>
      {!result && (
        <div className="ioe-builder-actions">
          <button className="secondary-button" onClick={() => setPicked(picked.slice(0, -1))} disabled={!picked.length} type="button"><Delete aria-hidden="true" /> Xóa</button>
          <button className="primary-button" onClick={() => onAnswer(built)} disabled={!complete} type="button"><Check aria-hidden="true" /> Xong</button>
        </div>
      )}
    </div>
  )
}

function answerText(question: IoeQuestion) {
  return question.kind === 'reorder' ? `${question.answer}${question.ending}` : question.answer
}

function reviewContext(question: IoeQuestion) {
  switch (question.kind) {
    case 'fill-blank':
      return question.sentence.text
    case 'missing-letter':
      return `${KIND_PROMPTS[question.kind]}: ${question.masked}`
    case 'odd-one-out':
      return `${KIND_PROMPTS[question.kind]}: ${question.options.join(', ')}`
    case 'reorder':
      return `${KIND_PROMPTS[question.kind]}: ${question.tokens.join(' / ')}`
    default:
      return KIND_PROMPTS[question.kind]
  }
}

function AnswerFeedback({ question, result, showVietnamese, onPlay }: { question: IoeQuestion; result: AnswerRecord; showVietnamese: boolean; onPlay: () => void }) {
  const explanation = useMemo(() => {
    switch (question.kind) {
      case 'picture':
      case 'listen':
      case 'missing-letter':
      case 'unscramble':
        return `${question.word.english}${showVietnamese ? ` = ${question.word.vietnamese}` : ''}`
      case 'odd-one-out':
        return question.reason
      case 'fill-blank':
        return question.sentence.hint
      case 'reorder':
        return `${question.answer}${question.ending}`
    }
  }, [question, showVietnamese])

  return (
    <div className={`feedback ${result.correct ? 'correct' : 'retry'}`} role="status" aria-live="polite">
      {result.correct ? <Check aria-hidden="true" /> : <RotateCcw aria-hidden="true" />}
      <span>
        <strong>{result.correct ? 'Đúng rồi, giỏi quá!' : `Đáp án đúng: ${answerText(question)}`}</strong>
        <small lang={question.kind === 'reorder' ? 'en' : undefined}>{explanation}</small>
      </span>
      <button className="sound-button icon-only" onClick={onPlay} type="button" aria-label="Nghe đáp án"><Volume2 aria-hidden="true" /></button>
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
  const skipped = answers.filter((item) => item.given === '').length
  const percent = total ? Math.round((score / total) * 100) : 0
  const stars = starsFor(percent)
  const wrong = answers.filter((item) => !item.correct)
  const title = `${sourceTitle(setup.source)}${setup.retry ? ' · Luyện lại câu sai' : ''}`
  const message = percent >= 90 ? 'Xuất sắc! Con nắm rất chắc.' : percent >= 70 ? 'Rất tốt! Ôn thêm vài từ nữa là vững.' : percent >= 50 ? 'Con đang tiến bộ. Mình xem lại câu sai nhé.' : 'Không sao cả. Mình xem lại từ rồi luyện tiếp nhé.'
  const breakdown = IOE_FORMATS.map((format) => {
    const asked = setup.questions.filter((question) => question.kind === format.kind).length
    const right = answers.filter((item) => item.question.kind === format.kind && item.correct).length
    return { ...format, asked, right }
  }).filter((row) => row.asked > 0)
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
              const correctText = answerText(item.question)
              return (
                <li key={item.question.id}>
                  <span className="ioe-review-context" lang="en">{reviewContext(item.question)}</span>
                  <span className="ioe-review-answers"><span className="wrong" lang="en">{item.given ? `Con chọn: ${item.given}` : 'Bỏ qua'}</span><span className="right" lang="en">Đúng: {correctText}</span></span>
                  <button className="sound-button icon-only" onClick={() => void speakIoe(questionSpeechText(item.question), settings.speechRate)} type="button" aria-label={`Nghe ${correctText}`}><Volume2 aria-hidden="true" /></button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}
