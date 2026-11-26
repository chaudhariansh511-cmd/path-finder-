'use client'

import { useEffect, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Command, Download, ExternalLink, GraduationCap, Layers3, Lightbulb, Menu, Moon, RotateCcw, Sparkles, Sun, X } from 'lucide-react'
import { allTopics, tracks, type Topic } from '@/app/roadmap-data'

type QuizResults = { goal: string; background: string; time: string }
type Filter = 'All' | 'Completed' | 'Pending'
const STORAGE_KEY = 'pathfinder-progress-v1'
const stackForTrack: Record<string, string> = {
  web: 'HTML · CSS · JavaScript · React · Tailwind · Node.js · Express · PostgreSQL · Vercel',
  ai: 'Python · NumPy · Pandas · scikit-learn · PyTorch · LLMs · RAG · AI agents',
  govt: 'Syllabus & PYQs · NCERTs · standard books · current affairs · mock tests · revision',
}
const questions = [
  { key: 'goal', title: 'What would you love to work toward?', options: [{ value: 'web', label: 'Build websites & apps', note: 'Create things people can use', icon: '⌘' }, { value: 'ai', label: 'Get into AI & machine learning', note: 'Explore data and intelligent tools', icon: '✳' }, { value: 'govt', label: 'Crack a government exam', note: 'UPSC, SSC and other exams', icon: '◎' }] },
  { key: 'background', title: 'Where are you starting from?', options: [{ value: 'beginner', label: 'Complete beginner / non-tech', note: 'Starting fresh — that’s a great place', icon: '○' }, { value: 'coding', label: 'I know a little coding', note: 'I’ve tried a few tutorials', icon: '</>' }, { value: 'student', label: 'Graduate or current student', note: 'I have some subject foundations', icon: '▤' }] },
  { key: 'time', title: 'How much time can you set aside?', options: [{ value: 'light', label: '1–2 hours a day', note: 'A steady pace around my schedule', icon: '◷' }, { value: 'steady', label: '3–4 hours a day', note: 'Ready to make consistent progress', icon: '◴' }, { value: 'full', label: 'Full-time, 6+ hours a day', note: 'I can focus on this every day', icon: '◉' }] },
] as const

function durationFor(trackId: string, time: string, background: string) {
  const base = trackId === 'govt' ? (background === 'student' ? '9–12 months' : '12–18 months') : trackId === 'ai' ? (background === 'student' ? '6–8 months' : '8–12 months') : (background === 'coding' ? '4–6 months' : '6–9 months')
  if (time === 'full') return trackId === 'govt' ? '6–10 months' : trackId === 'ai' ? '4–6 months' : '3–5 months'
  if (time === 'light') return trackId === 'govt' ? '12–18 months' : trackId === 'ai' ? '9–14 months' : '8–12 months'
  return base
}

export function PathfinderApp() {
  const [activeTrackId, setActiveTrackId] = useState('web')
  const [completedIds, setCompletedIds] = useState<string[]>([])
  const [quizResults, setQuizResults] = useState<QuizResults | null>(null)
  const [quizStep, setQuizStep] = useState(0)
  const [quizAnswers, setQuizAnswers] = useState<Partial<QuizResults>>({})
  const [filter, setFilter] = useState<Filter>('All')
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null)
  const [openPhases, setOpenPhases] = useState<number[]>([0, 1, 2, 3])
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [storageReady, setStorageReady] = useState(false)
  const [theme, setTheme] = useState<'light' | 'dark'>('light')

  useEffect(() => {
    const savedTheme = window.localStorage.getItem('pathfinder-theme')
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const applyTheme = () => {
      const nextTheme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : media.matches ? 'dark' : 'light'
      setTheme(nextTheme)
      document.documentElement.classList.toggle('dark', nextTheme === 'dark')
    }
    applyTheme()
    if (savedTheme) return
    const handleSystemTheme = (event: MediaQueryListEvent) => {
      setTheme(event.matches ? 'dark' : 'light')
      document.documentElement.classList.toggle('dark', event.matches)
    }
    media.addEventListener('change', handleSystemTheme)
    return () => media.removeEventListener('change', handleSystemTheme)
  }, [])

  useEffect(() => {
    if (!selectedTopic) return
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedTopic(null)
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [selectedTopic])

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (!saved) return
      const parsed = JSON.parse(saved) as { completedIds?: string[]; quizResults?: QuizResults | null; activeTrackId?: string }
      setCompletedIds(Array.isArray(parsed.completedIds) ? parsed.completedIds.filter((id) => allTopics.some((topic) => topic.id === id)) : [])
      setQuizResults(parsed.quizResults ?? null)
      if (tracks.some((track) => track.id === parsed.activeTrackId)) setActiveTrackId(parsed.activeTrackId!)
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
    } finally {
      setStorageReady(true)
    }
  }, [])

  useEffect(() => {
    if (!storageReady) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedIds, quizResults, activeTrackId }))
  }, [completedIds, quizResults, activeTrackId, storageReady])

  const track = tracks.find((item) => item.id === activeTrackId) ?? tracks[0]
  const topics = track.phases.flatMap((phase) => phase.topics)
  const completedCount = topics.filter((topic) => completedIds.includes(topic.id)).length
  const progress = Math.round((completedCount / topics.length) * 100)
  const recommended = quizResults ? tracks.find((item) => item.id === quizResults.goal) : undefined

  function toggleComplete(id: string) {
    setCompletedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
  }

  function chooseAnswer(key: string, value: string) {
    const updated = { ...quizAnswers, [key]: value } as Partial<QuizResults>
    setQuizAnswers(updated)
    if (quizStep < questions.length - 1) setQuizStep((step) => step + 1)
    else {
      const result = { goal: updated.goal!, background: updated.background!, time: updated.time! }
      setQuizResults(result)
      setActiveTrackId(result.goal)
      setQuizStep(0)
      setQuizAnswers({})
    }
  }

  function resetQuiz() {
    setQuizStep(0)
    setQuizAnswers({})
    setQuizResults(null)
  }

  function resetProgress() {
    if (!window.confirm('Reset all completed steps for this roadmap?')) return
    setCompletedIds([])
  }

  function exportPlan() {
    const content = `# PathFinder learning plan\n\n## ${track.name}\n${track.description}\n\nEstimated timeline: ${quizResults ? durationFor(track.id, quizResults.time, quizResults.background) : track.totalTime}\nProgress: ${completedCount} of ${topics.length} steps (${progress}%)\n\n${track.phases.map((phase, index) => `### Phase ${index + 1}: ${phase.title}\n${phase.topics.map((topic) => `- [${completedIds.includes(topic.id) ? 'x' : ' '}] ${topic.title} — ${topic.duration}`).join('\n')}`).join('\n\n')}\n\nMade with PathFinder`
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `pathfinder-${track.id}-roadmap.md`
    anchor.click()
    URL.revokeObjectURL(url)
    setNotice('Your roadmap is ready to save.')
    window.setTimeout(() => setNotice(''), 2600)
  }

  return (
    <div className={`min-h-screen bg-[#fafafa] text-slate-900 transition-colors duration-200 ${theme === 'dark' ? 'dark' : ''}`}>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between px-5 sm:px-8">
          <a href="#home" className="flex items-center gap-2.5" aria-label="PathFinder home">
            <span className="flex size-8 items-center justify-center rounded-[10px] ig-gradient-bg text-white shadow-sm"><Command size={17} strokeWidth={2.3} /></span>
            <span className="text-[16px] font-semibold tracking-[-0.045em]">pathfinder<span className="ig-accent-text">.</span></span>
          </a>
          <nav className="hidden items-center gap-8 text-[13px] font-medium text-slate-500 md:flex" aria-label="Main navigation">
            <a href="#roadmap" className="transition hover:text-slate-900">Explore roadmaps</a><a href="#finder" className="transition hover:text-slate-900">Find your track</a><a href="#about" className="transition hover:text-slate-900">How it works</a>
          </nav>
          <a href="#roadmap" className="hidden items-center gap-2 rounded-lg ig-gradient-bg px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:flex">My roadmap <ArrowRight size={15} /></a>
          <button onClick={() => { const nextTheme = theme === 'dark' ? 'light' : 'dark'; setTheme(nextTheme); window.localStorage.setItem('pathfinder-theme', nextTheme); document.documentElement.classList.toggle('dark', nextTheme === 'dark') }} className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          <button onClick={() => setMenuOpen((open) => !open)} className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 sm:hidden" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}>{menuOpen ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
        {menuOpen && <nav className="flex flex-col gap-1 border-t border-slate-100 bg-white px-5 py-3 text-sm md:hidden"><a className="rounded-lg px-3 py-2.5 text-slate-700" href="#roadmap" onClick={() => setMenuOpen(false)}>Explore roadmaps</a><a className="rounded-lg px-3 py-2.5 text-slate-700" href="#finder" onClick={() => setMenuOpen(false)}>Find your track</a><a className="rounded-lg px-3 py-2.5 text-slate-700" href="#about" onClick={() => setMenuOpen(false)}>How it works</a></nav>}
      </header>

      <main id="home">
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="pointer-events-none absolute inset-0 opacity-[0.42]" style={{ backgroundImage: 'radial-gradient(#cbd5e1 0.7px, transparent 0.7px)', backgroundSize: '20px 20px', maskImage: 'linear-gradient(to bottom, black, transparent 80%)' }} />
          <div className="relative mx-auto grid max-w-[1160px] items-center gap-12 px-5 pb-16 pt-14 sm:px-8 sm:pb-20 sm:pt-20 lg:grid-cols-[1.03fr_.97fr] lg:gap-16 lg:py-[88px]">
            <div className="max-w-[530px]">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/80 ig-story-ring px-3 py-1.5 text-[11px] font-semibold tracking-[.02em] ig-accent-text"><span className="size-1.5 rounded-full bg-indigo-500" /> A clearer path starts here</div>
              <h1 className="text-[42px] font-semibold leading-[1.08] tracking-[-.065em] text-slate-950 sm:text-[55px]">Your next chapter,<br />one step <span className="ig-accent-text">at a time.</span></h1>
              <p className="mt-5 max-w-[440px] text-[15px] leading-7 text-slate-600 sm:text-[16px]">Find a learning path that fits your goals, your schedule, and where you&apos;re starting from. No guesswork. Just progress.</p>
              <div className="mt-8 flex flex-wrap items-center gap-3"><a href="#finder" className="inline-flex h-11 items-center gap-2 rounded-lg ig-gradient-bg px-5 text-[13px] font-semibold text-white shadow-[0_2px_5px_rgba(79,70,229,.2)] transition hover:-translate-y-0.5 hover:bg-indigo-700">Find my learning path <ArrowRight size={15} /></a><a href="#roadmap" className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-[13px] font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50">Explore roadmaps <ArrowDown size={14} /></a></div>
              <div className="mt-9 flex items-center gap-3 text-[12px] text-slate-500"><div className="flex -space-x-2"><span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-amber-100 text-[10px] font-semibold text-amber-800 ig-avatar-ring">A</span><span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-emerald-100 text-[10px] font-semibold text-emerald-800 ig-avatar-ring">R</span><span className="flex size-7 items-center justify-center rounded-full border-2 border-white bg-sky-100 text-[10px] font-semibold text-sky-800 ig-avatar-ring">S</span></div><span>Made for learners across India <span className="text-slate-300">·</span> always free</span></div>
            </div>

            <div id="finder" className="scroll-mt-24">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_14px_50px_-22px_rgba(15,23,42,.17)]">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-indigo-50 ig-accent-text"><Sparkles size={17} /></span><div><p className="text-[13px] font-semibold text-slate-900">Track & stack finder</p><p className="mt-0.5 text-[11px] text-slate-500">A plan that starts with you</p></div></div><span className="rounded-md bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-500">{quizResults ? 'Your match' : `0${quizStep + 1} / 03`}</span></div>
                {quizResults && recommended ? <div className="p-5 sm:p-6"><div className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.09em] text-emerald-700"><CheckCircle2 size={15} /> Your recommended path</div><div className="rounded-xl border border-indigo-100 ig-feature-card p-4 sm:p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-[11px] font-medium ig-accent-text">BEST MATCH FOR YOU</p><h2 className="mt-1.5 text-[19px] font-semibold tracking-[-.04em] text-slate-900">{recommended.name}</h2></div><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-sm">{recommended.icon}</span></div><p className="mt-2 text-[12px] leading-5 text-slate-600">{recommended.description}</p><div className="mt-4 rounded-lg border border-indigo-100/80 bg-white/75 p-3"><p className="text-[10px] font-semibold uppercase tracking-[.08em] text-slate-500">{recommended.id === 'govt' ? 'Study strategy' : 'Recommended stack'}</p><p className="mt-1.5 text-[11px] leading-5 text-slate-700">{stackForTrack[recommended.id]}</p></div><div className="mt-4 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 rounded-md border border-white bg-white px-2.5 py-1.5 text-[10px] font-medium text-slate-600"><Clock3 size={12} className="text-indigo-500" />{durationFor(recommended.id, quizResults.time, quizResults.background)}</span><span className="inline-flex items-center gap-1.5 rounded-md border border-white bg-white px-2.5 py-1.5 text-[10px] font-medium text-slate-600"><Layers3 size={12} className="text-indigo-500" />{recommended.phases.length} guided phases</span></div></div><button onClick={() => { setActiveTrackId(recommended.id); document.getElementById('roadmap')?.scrollIntoView({ behavior: 'smooth' }) }} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg ig-gradient-bg text-[12px] font-semibold text-white transition hover:bg-indigo-700">Start this roadmap <ArrowRight size={14} /></button><button onClick={resetQuiz} className="mt-3 w-full text-center text-[11px] font-medium text-slate-500 transition hover:ig-accent-text">Retake the 3-question finder</button></div> : <div className="p-5 sm:p-6"><div className="mb-5 flex gap-1.5" aria-label={`Question ${quizStep + 1} of 3`}>{questions.map((_, index) => <span key={index} className={`h-1 flex-1 rounded-full transition-colors ${index <= quizStep ? 'ig-gradient-bg' : 'bg-slate-100'}`} />)}</div><h2 className="text-[18px] font-semibold tracking-[-.035em] text-slate-900 sm:text-[19px]">{questions[quizStep].title}</h2><p className="mt-1 text-[12px] text-slate-500">Choose what feels closest. There&apos;s no wrong answer.</p><div className="mt-4 flex flex-col gap-2">{questions[quizStep].options.map((option) => <button key={option.value} onClick={() => chooseAnswer(questions[quizStep].key, option.value)} className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-[15px] text-slate-700 transition group-hover:bg-indigo-100 group-hover:ig-accent-text">{option.icon}</span><span className="min-w-0 flex-1"><span className="block text-[12px] font-semibold text-slate-800">{option.label}</span><span className="mt-0.5 block text-[10px] text-slate-500">{option.note}</span></span><ChevronRight size={15} className="text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" /></button>)}</div>{quizStep > 0 && <button className="mt-4 text-[11px] font-medium text-slate-500 hover:text-slate-800" onClick={() => setQuizStep((step) => step - 1)}>← Back to previous question</button>}</div>}
              </div>
            </div>
          </div>
        </section>

        <section id="roadmap" className="scroll-mt-20 mx-auto max-w-[1160px] px-5 py-12 sm:px-8 sm:py-[68px]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><div><div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.12em] ig-accent-text"><span className="h-px w-5 bg-indigo-500" />Your learning plan</div><h2 className="text-[29px] font-semibold tracking-[-.055em] text-slate-950 sm:text-[34px]">Progress, made visible.</h2><p className="mt-2 text-[13px] leading-6 text-slate-500">Small steps add up. Pick a track and start where you are.</p></div><button onClick={exportPlan} className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-3.5 text-[12px] font-semibold text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 sm:self-auto"><Download size={14} /> Export plan <span className="hidden text-slate-400 sm:inline">· .md</span></button></div>

          <div className="mt-7 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Learning tracks">{tracks.map((item, index) => <button key={item.id} role="tab" aria-selected={activeTrackId === item.id} onClick={() => { setActiveTrackId(item.id); setFilter('All'); setOpenPhases([0, 1, 2, 3]) }} className={`flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[12px] font-semibold transition ${activeTrackId === item.id ? 'ig-story-ring ig-accent-text shadow-[0_1px_3px_rgba(15,23,42,.07)]' : 'border-transparent bg-transparent text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-800'}`}><span className={`flex size-5 items-center justify-center rounded-md text-[12px] ${activeTrackId === item.id ? 'bg-indigo-100 ig-accent-text' : 'bg-slate-100 text-slate-500'}`}>{item.icon}</span><span className="hidden sm:inline">{item.name}</span><span className="sm:hidden">Track {index + 1}</span></button>)}</div>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_2px_8px_rgba(15,23,42,.025)] sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4"><div className="flex items-start gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl ig-accent-text">{track.icon}</span><div><h3 className="text-[15px] font-semibold tracking-[-.025em] text-slate-900">{track.name}</h3><p className="mt-1 text-[11px] text-slate-500">{track.description}</p></div></div><button onClick={resetProgress} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium text-slate-500 transition hover:bg-slate-50 hover:text-slate-800"><RotateCcw size={12} /> Reset progress</button></div>
            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-[1fr_auto] sm:items-end"><div><div className="mb-2 flex items-center justify-between text-[11px]"><span className="font-medium text-slate-700">Your progress</span><span className="tabular-nums text-slate-500">{completedCount} <span className="text-slate-300">/</span> {topics.length} steps completed</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full ig-gradient-bg transition-all duration-500" style={{ width: `${progress}%` }} /></div></div><div className="flex items-center gap-2 sm:justify-end"><div className="relative flex size-[50px] items-center justify-center rounded-full" style={{ background: `conic-gradient(from -90deg, #F58529 0deg, #DD2A7B ${progress * 1.8}deg, #8134AF ${progress * 3.6}deg, ${theme === 'dark' ? '#262626' : '#EFEFEF'} ${progress * 3.6}deg 360deg)` }}><div className="flex size-[40px] items-center justify-center rounded-full bg-white text-[11px] font-semibold tabular-nums text-slate-800">{progress}%</div></div><div><p className="text-[12px] font-semibold text-slate-800">{progress === 100 ? 'Path complete!' : progress === 0 ? 'Ready when you are' : 'Keep it up'}</p><p className="mt-0.5 text-[10px] text-slate-500">{quizResults?.goal === track.id ? `About ${durationFor(track.id, quizResults.time, quizResults.background)}` : `${track.totalTime} at a steady pace`}</p></div></div></div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1" role="group" aria-label="Filter roadmap steps">{(['All', 'Completed', 'Pending'] as Filter[]).map((item) => <button key={item} onClick={() => setFilter(item)} aria-pressed={filter === item} className={`rounded-md px-3 py-1.5 text-[11px] font-medium transition ${filter === item ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}>{item}{item === 'Completed' && <span className="ml-1.5 text-slate-400">{completedCount}</span>}</button>)}</div><p className="flex items-center gap-1.5 text-[10px] text-slate-400"><CircleHelp size={12} /> Select a topic to see what to learn</p></div>

          <div className="mt-5 flex flex-col gap-4 sm:gap-5">{track.phases.map((phase, phaseIndex) => {
            const isOpen = openPhases.includes(phaseIndex)
            const phaseCompleted = phase.topics.filter((topic) => completedIds.includes(topic.id)).length
            const phaseTopics = phase.topics.filter((topic) => filter === 'All' || (filter === 'Completed' ? completedIds.includes(topic.id) : !completedIds.includes(topic.id)))
            if (filter !== 'All' && phaseTopics.length === 0) return null
            return <section key={phase.title} className="overflow-hidden rounded-xl border border-slate-200 bg-white"><button onClick={() => setOpenPhases((current) => current.includes(phaseIndex) ? current.filter((item) => item !== phaseIndex) : [...current, phaseIndex])} aria-expanded={isOpen} className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-slate-50/70 sm:px-5"><span className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-semibold ${phaseCompleted === phase.topics.length ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>{phaseCompleted === phase.topics.length ? <Check size={15} /> : `0${phaseIndex + 1}`}</span><span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold text-slate-800">{phase.title}</span><span className="mt-0.5 block text-[10px] text-slate-400">Phase {phaseIndex + 1} <span className="mx-1">·</span>{phase.topics.length} steps</span></span><span className="mr-1 text-[10px] tabular-nums text-slate-400">{phaseCompleted}/{phase.topics.length}</span>{isOpen ? <ChevronDown size={15} className="text-slate-400" /> : <ChevronRight size={15} className="text-slate-400" />}</button>
              {isOpen && <div className="border-t border-slate-100 px-3 pb-2 sm:px-5"><div className="ml-[15px] border-l border-slate-200 py-2">{phaseTopics.length ? phaseTopics.map((topic) => {
                const isDone = completedIds.includes(topic.id)
                return <div key={topic.id} className="group relative ml-4 border-b border-slate-100 last:border-0"><span className={`absolute -left-[21px] top-[22px] size-2 rounded-full border-2 border-white ring-1 ${isDone ? 'bg-emerald-500 ring-emerald-200' : 'bg-slate-300 ring-slate-200'}`} /><div className="flex items-center gap-3 py-3"><button onClick={() => toggleComplete(topic.id)} aria-label={`${isDone ? 'Mark incomplete' : 'Mark complete'}: ${topic.title}`} aria-pressed={isDone} className={`flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${isDone ? 'border-transparent ig-gradient-bg text-white shadow-[0_0_14px_rgba(236,72,153,.24)]' : 'border-slate-300 bg-white text-transparent hover:border-indigo-500'}`}><Check size={12} strokeWidth={3} /></button><button onClick={() => setSelectedTopic(topic)} className="min-w-0 flex-1 text-left"><span className={`block text-[12px] font-medium transition group-hover:ig-accent-text ${isDone ? 'text-slate-400 line-through decoration-slate-300' : 'text-slate-800'}`}>{topic.title}</span><span className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className="rounded border border-slate-200 bg-slate-50 px-1.5 py-[2px] text-[9px] font-medium text-slate-500">{topic.duration}</span><span className={`rounded px-1.5 py-[2px] text-[9px] font-medium ${topic.difficulty === 'Beginner' ? 'bg-emerald-50 text-emerald-700' : topic.difficulty === 'Milestone' ? 'ig-gradient-badge' : 'bg-amber-50 text-amber-700'}`}>{topic.difficulty}</span></span></button><button onClick={() => setSelectedTopic(topic)} aria-label={`View ${topic.title} details`} className="flex size-8 shrink-0 items-center justify-center rounded-lg text-slate-300 opacity-100 transition hover:bg-indigo-50 hover:ig-accent-text sm:opacity-0 sm:group-hover:opacity-100"><ArrowUpRight size={15} /></button></div></div>
              }) : <p className="py-4 pl-1 text-[11px] text-slate-400">No {filter.toLowerCase()} steps in this phase.</p>}</div></div>}
            </section>
          })}</div>
          <div id="about" className="mt-8 flex flex-col gap-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"><div className="flex items-start gap-3"><span className="mt-0.5 ig-accent-text"><Lightbulb size={17} /></span><div><p className="text-[12px] font-semibold text-slate-800">A little progress is still progress.</p><p className="mt-1 text-[11px] leading-5 text-slate-500">Go at your own pace. Your progress stays saved on this device, so you can pick up right where you left off.</p></div></div><span className="flex items-center gap-1.5 whitespace-nowrap text-[10px] font-medium ig-accent-text"><GraduationCap size={14} /> Made for your journey</span></div>
          <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-slate-200 py-6 text-[10px] text-slate-400 sm:flex-row"><span>© 2026 PathFinder <span className="mx-1.5 text-slate-300">·</span> Your learning journey, made clearer.</span><span>Thoughtfully made for learners in India <span aria-hidden="true">🇮🇳</span></span></footer>
        </section>
      </main>

      {selectedTopic && <div className="fixed inset-0 z-50 flex justify-end" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedTopic(null) }}><div className="absolute inset-0 bg-slate-950/30 backdrop-blur-sm" onClick={() => setSelectedTopic(null)} /><aside role="dialog" aria-modal="true" aria-labelledby="topic-title" className="relative flex h-full w-full max-w-[460px] flex-col overflow-y-auto border-l border-slate-200 bg-white shadow-2xl animate-in slide-in-from-right duration-300 ease-out"><div className="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[.09em] ig-accent-text"><BookOpen size={14} /> Topic guide</div><button onClick={() => setSelectedTopic(null)} aria-label="Close topic guide" className="flex size-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"><X size={17} /></button></div><div className="flex-1 px-6 py-8 sm:px-9 sm:py-10"><div className="flex flex-wrap gap-2"><span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[10px] font-medium text-slate-600">{selectedTopic.duration}</span><span className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium ig-accent-text">{selectedTopic.difficulty}</span></div><h2 id="topic-title" className="mt-4 text-[24px] font-semibold leading-tight tracking-[-.05em] text-slate-950">{selectedTopic.title}</h2><p className="mt-3 text-[13px] leading-6 text-slate-600">{selectedTopic.description}</p><div className="mt-9 rounded-xl border border-slate-200 bg-slate-50/70 p-6"><div className="flex items-center gap-2 text-[12px] font-semibold text-slate-800"><span className="flex size-7 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Lightbulb size={15} /></span>Put it into practice</div><p className="mt-3 text-[12px] leading-6 text-slate-600">{selectedTopic.practice}</p></div><div className="mt-7"><h3 className="flex items-center gap-2 text-[12px] font-semibold text-slate-800"><BookOpen size={14} className="ig-accent-text" /> Free resources to get started</h3><div className="mt-3 flex flex-col gap-2">{selectedTopic.resources.map((resource) => <a key={resource.label} href={resource.url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-3 text-[12px] font-medium text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50/40 hover:ig-accent-text">{resource.label}<ExternalLink size={13} className="text-slate-400" /></a>)}</div></div></div><div className="border-t border-slate-100 bg-white p-5 sm:px-7"><button onClick={() => toggleComplete(selectedTopic.id)} className={`flex h-11 w-full items-center justify-center gap-2 rounded-lg text-[12px] font-semibold transition ${completedIds.includes(selectedTopic.id) ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100' : 'ig-gradient-bg text-white hover:bg-indigo-700'}`}>{completedIds.includes(selectedTopic.id) ? <><CheckCircle2 size={15} /> Completed — mark as pending</> : <>Mark this step complete <ArrowRight size={14} /></>}</button></div></aside></div>}
      {notice && <div role="status" className="fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-lg bg-slate-900 px-4 py-2.5 text-[12px] font-medium text-white shadow-lg">{notice}</div>}
    </div>
  )
}
