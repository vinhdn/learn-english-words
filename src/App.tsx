import { useState } from 'react'
import {
  ArrowLeft, ArrowRight, Atom, BookOpen, Brain, CalendarDays, Check, CheckCircle2, ChevronRight,
  CircleHelp, Clock3, FlaskConical, GraduationCap, Headphones, Home, Languages, ListChecks,
  Menu, Mic2, Play, RotateCcw, Ruler, Search, Sparkles, Star, Trophy, Volume2, X, Zap,
} from 'lucide-react'
import { ALL_TERMS, FIRST_EXAM_DATE, QUIZ_QUESTIONS, STUDY_PLAN, SUBJECTS, SYLLABUS_DATE, TOPICS } from './data/midterm'
import { isEnglishText, patternAnswerKey, patternQuestionKey, quizAudioKey, speakableText, termAudioKey } from './data/midterm'
import type { Pattern, QuizQuestion, SubjectId, Topic } from './data/midterm'
import { speakEnglish } from './lib/speech'

/** Đọc câu hỏi rồi câu trả lời; dừng nếu bé chạm nút khác giữa chừng. */
async function speakPattern(item: Pattern) {
  if (isEnglishText(item.question)) {
    const finished = await speakEnglish(speakableText(item.question), 0.85, patternQuestionKey(item))
    if (!finished) return
  }
  await speakEnglish(speakableText(item.answer), 0.85, patternAnswerKey(item))
}

type Page = 'today' | 'topics' | 'practice' | 'handbook'
type SubjectFilter = SubjectId | 'all'
type TopicMode = 'words' | 'patterns'

interface ProgressState {
  masteredTerms: string[]
  completedDays: string[]
  quizBest: number
  quizAttempts: number
}

const STORAGE_KEY = 'final-2026-progress-v1'
// Tiến độ ôn thi giữa kỳ cũ: xóa hẳn khỏi trình duyệt khi mở trang.
const LEGACY_STORAGE_KEYS = ['midterm-2026-progress-v1']
try { LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key)) } catch { /* storage unavailable */ }
const DEFAULT_PROGRESS: ProgressState = { masteredTerms: [], completedDays: [], quizBest: 0, quizAttempts: 0 }

function loadProgress(): ProgressState {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '') as Partial<ProgressState>
    const validTerms = new Set(ALL_TERMS.map((item) => item.id))
    const validDays = new Set(STUDY_PLAN.map((item) => item.date))
    const masteredTerms = Array.isArray(parsed.masteredTerms)
      ? [...new Set(parsed.masteredTerms.filter((id): id is string => typeof id === 'string' && validTerms.has(id)))]
      : []
    const completedDays = Array.isArray(parsed.completedDays)
      ? [...new Set(parsed.completedDays.filter((date): date is string => typeof date === 'string' && validDays.has(date)))]
      : []
    return {
      masteredTerms,
      completedDays,
      quizBest: typeof parsed.quizBest === 'number' ? Math.max(0, Math.min(10, Math.round(parsed.quizBest))) : 0,
      quizAttempts: typeof parsed.quizAttempts === 'number' ? Math.max(0, Math.floor(parsed.quizAttempts)) : 0,
    }
  } catch {
    return DEFAULT_PROGRESS
  }
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function daysUntil(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  const target = new Date(year, month - 1, day)
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86_400_000))
}

function shuffle<T>(items: T[]) {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const next = Math.floor(Math.random() * (index + 1))
    ;[result[index], result[next]] = [result[next], result[index]]
  }
  return result
}

const NAV_ITEMS: { id: Page; label: string; icon: typeof Home }[] = [
  { id: 'today', label: 'Hôm nay', icon: Home },
  { id: 'topics', label: 'Chủ đề', icon: BookOpen },
  { id: 'practice', label: 'Luyện thi', icon: Zap },
  { id: 'handbook', label: 'Mẫu câu', icon: Languages },
]

const SUBJECT_ICONS: Record<SubjectId, typeof Languages> = {
  english: Languages,
  grammar: Brain,
  math: Ruler,
  science: FlaskConical,
}

function App() {
  const [page, setPage] = useState<Page>('today')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [progress, setProgress] = useState<ProgressState>(loadProgress)

  const updateProgress = (updater: (previous: ProgressState) => ProgressState) => {
    setProgress((previous) => {
      const next = updater(previous)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }

  const focusMain = () => window.setTimeout(() => document.getElementById('main-content')?.focus({ preventScroll: true }), 0)
  const scrollToTop = () => window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })

  const navigate = (next: Page) => {
    setPage(next)
    setSelectedTopic(null)
    setMobileOpen(false)
    scrollToTop()
    focusMain()
  }

  const openTopic = (topic: Topic) => {
    setSelectedTopic(topic)
    setPage('topics')
    scrollToTop()
    focusMain()
  }

  const toggleMastered = (termId: string) => updateProgress((previous) => ({
    ...previous,
    masteredTerms: previous.masteredTerms.includes(termId)
      ? previous.masteredTerms.filter((id) => id !== termId)
      : [...previous.masteredTerms, termId],
  }))

  const markDayComplete = (date: string) => updateProgress((previous) => ({
    ...previous,
    completedDays: previous.completedDays.includes(date)
      ? previous.completedDays.filter((item) => item !== date)
      : [...previous.completedDays, date],
  }))

  const recordQuiz = (score: number) => updateProgress((previous) => ({
    ...previous,
    quizBest: Math.max(previous.quizBest, score),
    quizAttempts: previous.quizAttempts + 1,
  }))

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="header-inner">
          <button className="brand" onClick={() => navigate('today')} type="button" aria-label="Về trang hôm nay">
            <span className="brand-mark"><GraduationCap aria-hidden="true" /></span>
            <span><strong>Biệt đội Cuối kỳ</strong><small>Lớp 2 · 2026</small></span>
          </button>
          <nav className="desktop-nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)} type="button" aria-current={page === item.id ? 'page' : undefined}><Icon aria-hidden="true" />{item.label}</button>
            })}
          </nav>
          <div className="header-exam-pill"><CalendarDays aria-hidden="true" /><span>Thi tiếng Anh</span><strong>16/12</strong></div>
          <button className="icon-button mobile-menu-button" onClick={() => setMobileOpen((value) => !value)} type="button" aria-expanded={mobileOpen} aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}>
            {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
        {mobileOpen && (
          <nav className="mobile-menu" aria-label="Điều hướng điện thoại">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              return <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)} type="button" aria-current={page === item.id ? 'page' : undefined}><Icon aria-hidden="true" />{item.label}</button>
            })}
          </nav>
        )}
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        {page === 'today' && <TodayPage progress={progress} onOpenTopic={openTopic} onMarkDay={markDayComplete} onNavigate={navigate} />}
        {page === 'topics' && (selectedTopic
          ? <TopicDetail topic={selectedTopic} masteredTerms={progress.masteredTerms} onBack={() => setSelectedTopic(null)} onToggleMastered={toggleMastered} onPractice={() => navigate('practice')} />
          : <TopicsPage masteredTerms={progress.masteredTerms} onOpenTopic={openTopic} />)}
        {page === 'practice' && <PracticePage bestScore={progress.quizBest} attempts={progress.quizAttempts} onRecordQuiz={recordQuiz} />}
        {page === 'handbook' && <HandbookPage />}
      </main>

      <nav className="bottom-nav" aria-label="Điều hướng nhanh">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          return <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)} type="button" aria-current={page === item.id ? 'page' : undefined}><Icon aria-hidden="true" /><span>{item.label}</span></button>
        })}
      </nav>

      <footer className="site-footer">
        <span><Sparkles aria-hidden="true" /> Mỗi ngày 15–20 phút, học vui và ngủ đủ.</span>
        <span>Nội dung bám sát đề cương ôn tập cuối học kỳ I ngày {SYLLABUS_DATE}.</span>
      </footer>
    </div>
  )
}

function TodayPage({
  progress,
  onOpenTopic,
  onMarkDay,
  onNavigate,
}: {
  progress: ProgressState
  onOpenTopic: (topic: Topic) => void
  onMarkDay: (date: string) => void
  onNavigate: (page: Page) => void
}) {
  const todayKey = localDateKey()
  const todayPlan = STUDY_PLAN.find((day) => day.date === todayKey) ?? STUDY_PLAN.find((day) => day.date > todayKey) ?? STUDY_PLAN[STUDY_PLAN.length - 1]
  const todayTopics = todayPlan.topicIds.map((id) => TOPICS.find((topic) => topic.id === id)).filter((topic): topic is Topic => Boolean(topic))
  const englishDays = daysUntil(FIRST_EXAM_DATE)
  const overallProgress = Math.round((progress.masteredTerms.length / ALL_TERMS.length) * 100)
  const dayDone = progress.completedDays.includes(todayPlan.date)

  return (
    <div className="page today-page">
      <section className="hero-card">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles aria-hidden="true" /> Nhiệm vụ cuối học kỳ I</span>
          <h1>Sẵn sàng tỏa sáng,<br /><span>chiến binh lớp 2!</span></h1>
          <p>Học đúng phần cần thi, từng chặng ngắn và luôn có thể ôn lại.</p>
          <div className="hero-actions">
            <button className="primary-button large" onClick={() => todayTopics[0] ? onOpenTopic(todayTopics[0]) : onNavigate('practice')} type="button"><Play fill="currentColor" aria-hidden="true" /> Bắt đầu nhiệm vụ</button>
            <span><Clock3 aria-hidden="true" /> {todayPlan.minutes} phút hôm nay</span>
          </div>
        </div>
        <div className="hero-countdown" aria-label={`Còn ${englishDays} ngày đến kỳ thi tiếng Anh`}>
          <div className="countdown-orbit orbit-one" aria-hidden="true" />
          <div className="countdown-orbit orbit-two" aria-hidden="true" />
          <span>Còn</span><strong>{englishDays}</strong><span>ngày</span>
          <small>đến 16/12</small>
        </div>
      </section>

      <section className="exam-strip" aria-label="Lịch kiểm tra">
        <article><span className="exam-icon blue"><Headphones aria-hidden="true" /></span><div><small>Thứ Tư · 16/12</small><strong>Tiếng Anh ngôn ngữ</strong><span>Nghe · Nói · Đọc · Viết</span></div></article>
        <article><span className="exam-icon green"><Atom aria-hidden="true" /></span><div><small>Thứ Năm · 17/12</small><strong>Toán · Khoa học</strong><span>Nghe · Đọc · Viết</span></div></article>
        <article><span className="exam-icon purple"><BookOpen aria-hidden="true" /></span><div><small>Thứ Sáu · 18/12</small><strong>Bổ trợ ngữ pháp</strong><span>Đọc · Viết</span></div></article>
      </section>

      <section className="daily-mission" aria-labelledby="mission-title">
        <div className="section-heading">
          <div><span className="eyebrow"><CalendarDays aria-hidden="true" /> Nhiệm vụ {todayPlan.shortDate}</span><h2 id="mission-title">{todayPlan.title}</h2><p>{todayPlan.focus}</p></div>
          <button className={`completion-button${dayDone ? ' done' : ''}`} onClick={() => onMarkDay(todayPlan.date)} type="button" aria-pressed={dayDone}>
            {dayDone ? <CheckCircle2 aria-hidden="true" /> : <CircleHelp aria-hidden="true" />}{dayDone ? 'Đã hoàn thành' : 'Đánh dấu xong'}
          </button>
        </div>
        {todayTopics.length > 0 ? (
          <div className="mission-topic-list">
            {todayTopics.map((topic, index) => {
              const Icon = SUBJECT_ICONS[topic.subject]
              return (
                <button key={topic.id} className={`mission-topic subject-${topic.subject}`} onClick={() => onOpenTopic(topic)} type="button">
                  <span className="mission-step">{index + 1}</span><span className="topic-icon"><Icon aria-hidden="true" /></span>
                  <span><small>{topic.unit}</small><strong>{topic.title}</strong><em>{topic.terms.length} từ · {topic.patterns.length} mẫu câu</em></span>
                  <ChevronRight aria-hidden="true" />
                </button>
              )
            })}
          </div>
        ) : (
          <div className="calm-card"><Trophy aria-hidden="true" /><div><h3>Hôm nay mình giữ tinh thần thật thoải mái!</h3><p>Chỉ nghe vài từ quen, đọc hai mẫu câu rồi nghỉ sớm nhé.</p></div><button className="secondary-button" onClick={() => onNavigate('handbook')} type="button">Xem mẫu câu</button></div>
        )}
      </section>

      <section className="overview-grid" aria-label="Tổng quan ôn tập">
        <article className="progress-card">
          <div className="progress-ring" role="progressbar" aria-label="Tỷ lệ thẻ đã nhớ" aria-valuemin={0} aria-valuemax={100} aria-valuenow={overallProgress} style={{ '--progress': `${overallProgress * 3.6}deg` } as React.CSSProperties}><span><strong>{overallProgress}%</strong><small>đã nhớ</small></span></div>
          <div><span className="eyebrow">Tiến độ của con</span><h2>{progress.masteredTerms.length}/{ALL_TERMS.length} thẻ đã nhớ</h2><p>Chạm “Con nhớ rồi” trong từng chủ đề. Có thể đổi lại bất cứ lúc nào.</p></div>
        </article>
        <article className="best-score-card"><span><Trophy aria-hidden="true" /></span><div><small>Kỷ lục luyện thi</small><strong>{progress.quizBest}/10</strong><p>{progress.quizAttempts ? `${progress.quizAttempts} lượt đã luyện` : 'Làm bài đầu tiên nhé!'}</p></div><button onClick={() => onNavigate('practice')} type="button" aria-label="Đi đến luyện thi"><ArrowRight aria-hidden="true" /></button></article>
      </section>

      <section className="plan-section" aria-labelledby="plan-title">
        <div className="section-heading"><div><span className="eyebrow">Đường đua nhẹ nhàng</span><h2 id="plan-title">Lộ trình đến ngày thi</h2></div></div>
        <div className="plan-scroller" tabIndex={0} aria-label="Lộ trình ôn tập theo ngày, có thể cuộn ngang">
          {STUDY_PLAN.map((day) => {
            const isToday = day.date === todayKey
            const done = progress.completedDays.includes(day.date)
            return <article key={day.date} className={`plan-day${isToday ? ' today' : ''}${done ? ' done' : ''}`}><span className="plan-date">{day.shortDate}</span><span className="plan-dot">{done ? <Check aria-hidden="true" /> : isToday ? <Star fill="currentColor" aria-hidden="true" /> : null}</span><strong>{day.title}</strong><p>{day.focus}</p><small>{day.minutes} phút</small></article>
          })}
        </div>
      </section>
    </div>
  )
}

function TopicsPage({ masteredTerms, onOpenTopic }: { masteredTerms: string[]; onOpenTopic: (topic: Topic) => void }) {
  const [filter, setFilter] = useState<SubjectFilter>('all')
  const [query, setQuery] = useState('')
  const visibleTopics = TOPICS.filter((topic) => {
    const matchesSubject = filter === 'all' || topic.subject === filter
    const text = `${topic.title} ${topic.unit} ${topic.description}`.toLowerCase()
    return matchesSubject && text.includes(query.trim().toLowerCase())
  })

  return (
    <div className="page topics-page">
      <PageHeader eyebrow="Kho kiến thức" title="Học theo từng chủ đề" description="Mỗi thẻ có phát âm, nghĩa và cụm từ ngắn. Con học phần nào cũng được, không bị khóa bài." icon={BookOpen} />
      <div className="topic-tools">
        <label className="search-field"><Search aria-hidden="true" /><span className="sr-only">Tìm chủ đề</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm Animal, Math…" /></label>
        <div className="filter-chips" aria-label="Lọc theo môn">
          <button className={filter === 'all' ? 'active' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')} type="button">Tất cả</button>
          {(Object.entries(SUBJECTS) as [SubjectId, (typeof SUBJECTS)[SubjectId]][]).map(([id, subject]) => <button key={id} className={filter === id ? 'active' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)} type="button">{subject.shortLabel}</button>)}
        </div>
      </div>
      <div className="topic-grid">
        {visibleTopics.map((topic) => {
          const Icon = SUBJECT_ICONS[topic.subject]
          const learned = topic.terms.filter((item) => masteredTerms.includes(item.id)).length
          const percent = topic.terms.length ? Math.round((learned / topic.terms.length) * 100) : 0
          return (
            <button key={topic.id} className={`topic-card subject-${topic.subject}`} onClick={() => onOpenTopic(topic)} type="button">
              <span className="topic-card-top"><span className="topic-icon"><Icon aria-hidden="true" /></span><span className="topic-unit">{topic.unit}</span></span>
              <span className="topic-card-copy"><strong>{topic.title}</strong><span>{topic.description}</span></span>
              <span className="topic-stats"><span>{topic.terms.length} từ</span><span>{topic.patterns.length} mẫu câu</span></span>
              <span className="topic-progress"><i role="progressbar" aria-label={`Tiến độ ${topic.title}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><b style={{ width: `${percent}%` }} /></i><em>{learned}/{topic.terms.length} đã nhớ</em></span>
              <span className="topic-open">Mở chủ đề <ChevronRight aria-hidden="true" /></span>
            </button>
          )
        })}
      </div>
      {!visibleTopics.length && <div className="empty-state"><Search aria-hidden="true" /><h2>Chưa tìm thấy chủ đề</h2><p>Thử một từ khóa khác nhé.</p></div>}
    </div>
  )
}

function TopicDetail({
  topic,
  masteredTerms,
  onBack,
  onToggleMastered,
  onPractice,
}: {
  topic: Topic
  masteredTerms: string[]
  onBack: () => void
  onToggleMastered: (termId: string) => void
  onPractice: () => void
}) {
  const [mode, setMode] = useState<TopicMode>('words')
  const [wordIndex, setWordIndex] = useState(0)
  const [patternIndex, setPatternIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const activeTerm = topic.terms[wordIndex]
  const activePattern = topic.patterns[patternIndex]
  const Icon = SUBJECT_ICONS[topic.subject]
  const learned = topic.terms.filter((item) => masteredTerms.includes(item.id)).length

  const changeWord = (direction: number) => {
    setWordIndex((current) => (current + direction + topic.terms.length) % topic.terms.length)
    setRevealed(false)
  }

  return (
    <div className="page topic-detail-page">
      <button className="back-button" onClick={onBack} type="button"><ArrowLeft aria-hidden="true" /> Tất cả chủ đề</button>
      <header className={`topic-detail-header subject-${topic.subject}`}>
        <span className="topic-icon large"><Icon aria-hidden="true" /></span><div><span className="eyebrow">{topic.unit} · {SUBJECTS[topic.subject].label}</span><h1>{topic.title}</h1><p>{topic.description}</p></div>
        <div className="topic-score"><strong>{learned}/{topic.terms.length}</strong><span>thẻ đã nhớ</span></div>
      </header>
      <div className="mode-switcher" aria-label="Nội dung chủ đề">
        <button aria-pressed={mode === 'words'} className={mode === 'words' ? 'active' : ''} onClick={() => { setMode('words'); setRevealed(false) }} type="button"><BookOpen aria-hidden="true" /> Từ & cụm từ</button>
        <button aria-pressed={mode === 'patterns'} className={mode === 'patterns' ? 'active' : ''} onClick={() => { setMode('patterns'); setRevealed(false) }} type="button"><Languages aria-hidden="true" /> Mẫu câu</button>
      </div>

      {mode === 'words' && activeTerm && (
        <section className="flashcard-area" aria-label="Thẻ từ vựng">
          <div className={`study-card subject-${topic.subject}${revealed ? ' revealed' : ''}`}>
            <span className="card-counter">Thẻ {wordIndex + 1}/{topic.terms.length}</span>
            <button className="sound-orb" onClick={() => void speakEnglish(speakableText(activeTerm.en), 0.85, termAudioKey(activeTerm))} type="button" aria-label={`Nghe ${activeTerm.en}`}><Volume2 aria-hidden="true" /><span>Nghe từ</span></button>
            <strong lang="en">{activeTerm.en}</strong>
            {activeTerm.chunk && <p lang="en">{activeTerm.chunk}</p>}
            {revealed ? <div className="meaning-panel"><small>Nghĩa</small><b>{activeTerm.vi}</b></div> : <button className="reveal-button" onClick={() => setRevealed(true)} type="button">Chạm để xem nghĩa</button>}
            <button className={`master-button${masteredTerms.includes(activeTerm.id) ? ' mastered' : ''}`} onClick={() => onToggleMastered(activeTerm.id)} type="button" aria-pressed={masteredTerms.includes(activeTerm.id)}>
              {masteredTerms.includes(activeTerm.id) ? <CheckCircle2 aria-hidden="true" /> : <Star aria-hidden="true" />}{masteredTerms.includes(activeTerm.id) ? 'Con đã nhớ' : 'Con nhớ rồi'}
            </button>
          </div>
          <div className="card-nav"><button onClick={() => changeWord(-1)} type="button"><ArrowLeft aria-hidden="true" /> Thẻ trước</button><div className="card-dots" aria-hidden="true">{topic.terms.slice(Math.max(0, wordIndex - 2), wordIndex + 3).map((item) => <i key={item.id} className={item.id === activeTerm.id ? 'active' : masteredTerms.includes(item.id) ? 'done' : ''} />)}</div><button onClick={() => changeWord(1)} type="button">Thẻ sau <ArrowRight aria-hidden="true" /></button></div>
          <div className="all-terms-list">
            <h2>Danh sách nhanh</h2>
            <div>{topic.terms.map((item, index) => <button key={item.id} className={index === wordIndex ? 'active' : ''} onClick={() => { setWordIndex(index); setRevealed(false) }} type="button"><span lang="en">{item.en}</span><small>{item.vi}</small>{masteredTerms.includes(item.id) && <Check aria-hidden="true" />}</button>)}</div>
          </div>
        </section>
      )}

      {mode === 'patterns' && activePattern && (
        <section className="pattern-study-area" aria-label="Mẫu câu">
          <div className="pattern-card">
            <span className="card-counter">Mẫu {patternIndex + 1}/{topic.patterns.length}</span>
            <span className="pattern-label">Hỏi</span>
            <h2 lang="en">{activePattern.question}</h2>
            {isEnglishText(activePattern.question) && <button className="inline-sound" onClick={() => void speakEnglish(speakableText(activePattern.question), 0.85, patternQuestionKey(activePattern))} type="button"><Volume2 aria-hidden="true" /> Nghe câu hỏi</button>}
            <div className="answer-divider"><span>Trả lời</span></div>
            <p lang="en">{activePattern.answer}</p>
            <button className="inline-sound" onClick={() => void speakEnglish(speakableText(activePattern.answer), 0.85, patternAnswerKey(activePattern))} type="button"><Volume2 aria-hidden="true" /> Nghe câu trả lời</button>
            {activePattern.note && <aside><Sparkles aria-hidden="true" /><span>{activePattern.note}</span></aside>}
          </div>
          <div className="card-nav"><button onClick={() => setPatternIndex((current) => (current - 1 + topic.patterns.length) % topic.patterns.length)} type="button"><ArrowLeft aria-hidden="true" /> Mẫu trước</button><span>{patternIndex + 1} / {topic.patterns.length}</span><button onClick={() => setPatternIndex((current) => (current + 1) % topic.patterns.length)} type="button">Mẫu sau <ArrowRight aria-hidden="true" /></button></div>
          <div className="speaking-tip"><Mic2 aria-hidden="true" /><div><h3>Luyện nói 3 bước</h3><p>Nghe một lần → nói cùng máy → tự nói lại không nhìn.</p></div></div>
        </section>
      )}
      <div className="topic-cta"><div><strong>Sẵn sàng thử sức?</strong><span>Làm 10 câu hỗn hợp và xem giải thích ngay.</span></div><button className="primary-button" onClick={onPractice} type="button"><Zap aria-hidden="true" /> Vào luyện thi</button></div>
    </div>
  )
}

function PracticePage({ bestScore, attempts, onRecordQuiz }: { bestScore: number; attempts: number; onRecordQuiz: (score: number) => void }) {
  const [subject, setSubject] = useState<SubjectFilter>('all')
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const availableQuestions = subject === 'all'
    ? QUIZ_QUESTIONS.length
    : QUIZ_QUESTIONS.filter((question) => question.subject === subject).length
  const quizLength = Math.min(10, availableQuestions)

  const startQuiz = () => {
    const pool = subject === 'all' ? QUIZ_QUESTIONS : QUIZ_QUESTIONS.filter((question) => question.subject === subject)
    const selection = shuffle(pool).slice(0, Math.min(10, pool.length))
    setQuestions(selection)
    setIndex(0)
    setSelected(null)
    setScore(0)
    setFinished(false)
  }

  const answer = (option: string) => {
    if (selected) return
    setSelected(option)
    if (option === questions[index].answer) setScore((value) => value + 1)
  }

  const next = () => {
    if (index === questions.length - 1) {
      const normalizedScore = questions.length ? Math.round((score / questions.length) * 10) : 0
      setFinished(true)
      onRecordQuiz(normalizedScore)
      window.setTimeout(() => document.getElementById('quiz-result-title')?.focus(), 0)
    } else {
      setIndex((value) => value + 1)
      setSelected(null)
    }
  }

  if (!questions.length) {
    return (
      <div className="page practice-page">
        <PageHeader eyebrow="Phòng luyện thi" title="10 câu, từng bước tự tin" description="Chọn môn, trả lời từng câu và xem giải thích ngay. Sai không sao — mình thử lại là giỏi rồi!" icon={Zap} />
        <section className="quiz-setup">
          <div className="quiz-setup-visual"><span><Trophy aria-hidden="true" /></span><div className="spark spark-one" /><div className="spark spark-two" /></div>
          <div className="quiz-setup-copy">
            <span className="eyebrow">Chọn thử thách</span><h2>Con muốn luyện phần nào?</h2>
            <div className="subject-options">
              <button className={subject === 'all' ? 'active' : ''} aria-pressed={subject === 'all'} onClick={() => setSubject('all')} type="button"><ListChecks aria-hidden="true" /><span><strong>Tổng hợp</strong><small>Cả 4 môn</small></span></button>
              {(Object.entries(SUBJECTS) as [SubjectId, (typeof SUBJECTS)[SubjectId]][]).map(([id, item]) => {
                const Icon = SUBJECT_ICONS[id]
                return <button key={id} className={subject === id ? 'active' : ''} aria-pressed={subject === id} onClick={() => setSubject(id)} type="button"><Icon aria-hidden="true" /><span><strong>{item.shortLabel}</strong><small>{QUIZ_QUESTIONS.filter((question) => question.subject === id).length} câu</small></span></button>
              })}
            </div>
            <button className="primary-button large full" onClick={startQuiz} type="button"><Play fill="currentColor" aria-hidden="true" /> Bắt đầu {quizLength} câu</button>
            <p className="quiz-record"><Trophy aria-hidden="true" /> Kỷ lục {bestScore}/10 · {attempts} lượt luyện</p>
          </div>
        </section>
        <section className="skill-row" aria-label="Bốn kỹ năng"><article><Headphones aria-hidden="true" /><strong>Nghe</strong><span>Nghe từ và chọn</span></article><article><Mic2 aria-hidden="true" /><strong>Nói</strong><span>Lặp lại mẫu câu</span></article><article><BookOpen aria-hidden="true" /><strong>Đọc</strong><span>Đọc kỹ câu hỏi</span></article><article><Languages aria-hidden="true" /><strong>Viết</strong><span>Chọn từ đúng</span></article></section>
      </div>
    )
  }

  if (finished) {
    const total = questions.length
    const strong = score >= Math.ceil(total * 0.8)
    return (
      <div className="page quiz-result-page">
        <section className={`result-card${strong ? ' strong' : ''}`}>
          <span className="result-icon">{strong ? <Trophy aria-hidden="true" /> : <Sparkles aria-hidden="true" />}</span>
          <span className="eyebrow">Hoàn thành thử thách</span><h1 id="quiz-result-title" tabIndex={-1}>{strong ? 'Tuyệt vời, con làm rất chắc!' : 'Giỏi lắm, con đã cố gắng!'}</h1>
          <div className="result-score"><strong>{score}</strong><span>/ {total} câu đúng</span></div>
          <p>{strong ? 'Mình giữ nhịp ôn nhẹ mỗi ngày nhé.' : 'Mỗi câu sai là một từ mình sắp nhớ lâu hơn.'}</p>
          <div className="result-actions"><button className="primary-button" onClick={startQuiz} type="button"><RotateCcw aria-hidden="true" /> Làm lượt mới</button><button className="secondary-button" onClick={() => setQuestions([])} type="button">Đổi môn</button></div>
        </section>
      </div>
    )
  }

  const question = questions[index]
  const isCorrect = selected === question.answer
  return (
    <div className="page quiz-page">
      <header className="quiz-header"><div><span className="eyebrow">Câu {index + 1}/{questions.length}</span><div className="quiz-progress" role="progressbar" aria-label="Tiến độ bài luyện" aria-valuemin={1} aria-valuemax={questions.length} aria-valuenow={index + 1}><i style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div></div><span className="live-score"><Star aria-hidden="true" /> {score} điểm</span></header>
      <section className="question-card">
        <div className="question-meta"><span>{question.skill}</span><em>{SUBJECTS[question.subject].shortLabel}</em></div>
        {question.audio && <button className="listen-button" onClick={() => void speakEnglish(question.audio!, 0.85, quizAudioKey(question.audio!))} type="button"><Volume2 aria-hidden="true" /><span>Chạm để nghe</span></button>}
        <h1>{question.prompt}</h1>
        <div className="answer-options">
          {question.options.map((option, optionIndex) => {
            const correctOption = selected && option === question.answer
            const wrongOption = selected === option && option !== question.answer
            return <button key={option} className={`${correctOption ? 'correct' : ''}${wrongOption ? ' wrong' : ''}`} onClick={() => answer(option)} disabled={Boolean(selected)} type="button"><span>{String.fromCharCode(65 + optionIndex)}</span><strong lang="en">{option}</strong>{correctOption && <CheckCircle2 aria-hidden="true" />}{wrongOption && <X aria-hidden="true" />}</button>
          })}
        </div>
        <div className="feedback-region" aria-live="polite">
          {selected && <div className={`answer-feedback${isCorrect ? ' correct' : ' retry'}`}><span>{isCorrect ? <CheckCircle2 aria-hidden="true" /> : <Brain aria-hidden="true" />}</span><div><strong>{isCorrect ? 'Chính xác!' : 'Mình nhớ thêm một điều nhé!'}</strong><p>{question.explanation}</p></div></div>}
        </div>
        <button className="primary-button next-question" onClick={next} disabled={!selected} type="button">{index === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo'} <ArrowRight aria-hidden="true" /></button>
      </section>
    </div>
  )
}

function HandbookPage() {
  const [filter, setFilter] = useState<SubjectFilter>('all')
  const topics = filter === 'all' ? TOPICS : TOPICS.filter((topic) => topic.subject === filter)
  const count = topics.reduce((total, topic) => total + topic.patterns.length, 0)

  return (
    <div className="page handbook-page">
      <PageHeader eyebrow="Sổ tay mẫu câu" title={`${count} mẫu câu trọng tâm`} description="Chạm mở từng nhóm, nghe câu hỏi và câu trả lời. Các câu được giữ đúng theo đề cương ôn tập." icon={Languages} />
      <div className="filter-chips handbook-filters" aria-label="Lọc mẫu câu theo môn">
        <button className={filter === 'all' ? 'active' : ''} aria-pressed={filter === 'all'} onClick={() => setFilter('all')} type="button">Tất cả</button>
        {(Object.entries(SUBJECTS) as [SubjectId, (typeof SUBJECTS)[SubjectId]][]).map(([id, item]) => <button key={id} className={filter === id ? 'active' : ''} aria-pressed={filter === id} onClick={() => setFilter(id)} type="button">{item.shortLabel}</button>)}
      </div>
      <div className="handbook-list">
        {topics.map((topic, topicIndex) => {
          const Icon = SUBJECT_ICONS[topic.subject]
          return (
            <details key={topic.id} className={`handbook-topic subject-${topic.subject}`} open={topicIndex === 0}>
              <summary><span className="topic-icon"><Icon aria-hidden="true" /></span><span><small>{topic.unit}</small><strong>{topic.title}</strong><em>{topic.patterns.length} mẫu câu</em></span><ChevronRight aria-hidden="true" /></summary>
              <div className="handbook-patterns">
                {topic.patterns.map((item, index) => <article key={item.id}><span>{index + 1}</span><div><p lang="en">{item.question}</p><strong lang="en">{item.answer}</strong>{item.note && <small>{item.note}</small>}</div><button onClick={() => void speakPattern(item)} type="button" aria-label={`Nghe mẫu câu ${index + 1}`}><Volume2 aria-hidden="true" /></button></article>)}
              </div>
            </details>
          )
        })}
      </div>
      <aside className="handbook-tip"><Brain aria-hidden="true" /><div><strong>Mẹo nhớ nhanh</strong><p>Không học thuộc lòng cả trang. Mỗi lần chỉ chọn 3 mẫu, nghe và đổi một từ trong câu.</p></div></aside>
    </div>
  )
}

function PageHeader({ eyebrow, title, description, icon: Icon }: { eyebrow: string; title: string; description: string; icon: typeof BookOpen }) {
  return <header className="page-header"><span className="page-header-icon"><Icon aria-hidden="true" /></span><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div></header>
}

export default App
