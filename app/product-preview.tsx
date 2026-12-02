'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, BookOpen, MessageSquare, PanelLeft, Pause, Play, SquarePen } from 'lucide-react'
import styles from './product-preview.module.css'

const examples = [
  { title: 'Finding student guides', question: 'Where can I find guides for university processes?', answer: 'Start with Atlas Library. It brings practical student guides together in one searchable place.', detail: 'Search for the process you need help with, follow the steps, and report any information that looks outdated.' },
  { title: 'Getting a clearer answer', question: 'How do I get a useful answer from Atlas?', answer: 'Ask one clear question and include the details that matter to you.', detail: 'For example, mention whether you are applying or already enrolled, and which programme or process you mean. You can ask a follow-up if you need more detail.' },
  { title: 'Checking university information', question: 'Should I double-check important information?', answer: 'Yes. Atlas can help you find your way, but important details should be confirmed with the university.', detail: 'Before paying a fee or acting on a deadline, check the current official notice or contact the relevant university office.' },
]
const duration = 16000

export default function ProductPreview() {
  const root = useRef<HTMLDivElement>(null)
  const [clock, setClock] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(false)
  const [foreground, setForeground] = useState(true)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReduced(motion.matches)
    const syncVisibility = () => setForeground(!document.hidden)
    syncMotion(); syncVisibility()
    motion.addEventListener('change', syncMotion)
    document.addEventListener('visibilitychange', syncVisibility)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    if (root.current) observer.observe(root.current)
    return () => { observer.disconnect(); motion.removeEventListener('change', syncMotion); document.removeEventListener('visibilitychange', syncVisibility) }
  }, [])
  useEffect(() => {
    if (!playing || !visible || !foreground || reduced) return
    const timer = window.setInterval(() => setClock(value => (value + 80) % (duration * examples.length)), 80)
    return () => window.clearInterval(timer)
  }, [playing, visible, foreground, reduced])

  const index = Math.floor(clock / duration)
  const elapsed = reduced ? 10000 : clock % duration
  const example = examples[index]
  const sent = elapsed >= 4600
  const answering = elapsed >= 5600
  const answer = `${example.answer}\n\n${example.detail}`
  const shownAnswer = answer.slice(0, reduced ? answer.length : Math.max(0, Math.floor((elapsed - 5600) / 9)))
  const choose = (next: number) => { setClock(next * duration + 10000); setPlaying(false) }

  return (
    <div ref={root} className={`${styles.preview} reveal`} role="region" aria-label="Atlas AI product demonstration">
      <div className={styles.window}>
        <aside className={styles.sidebar} aria-label="Preview examples">
          <div className={styles.brand}><img className="brand-mark" src="/atlas-network-logo.svg" alt="" /><strong>Atlas</strong><PanelLeft size={17} aria-hidden="true" /></div>
          <button className={styles.newChat} onClick={() => { setClock(0); setPlaying(true) }}><SquarePen size={17} />New chat</button>
          <a href="https://atlas-library-henna.vercel.app/" target="_blank" rel="noreferrer"><BookOpen size={17} />Atlas Library</a>
          <p className={styles.sidebarLabel}>Example conversations</p>
          {examples.map((item, i) => <button key={item.title} className={styles.conversation} aria-pressed={index === i} onClick={() => choose(i)}><MessageSquare size={15} /><span>{item.title}</span></button>)}
          <p className={styles.sidebarNote}>Built for UNILESA students.</p>
        </aside>
        <div className={styles.workspace}>
          <div className={styles.topbar}><span>Atlas AI</span><span>Product demo</span></div>
          <div className={styles.stage} aria-hidden="true">
            {!sent ? <div className={styles.welcome}><img className="brand-mark" src="/atlas-network-logo.svg" alt="" /><h3>What can Atlas help you with today?</h3><div className={styles.suggestions}><span>Where do I start?</span><span>Find student guides</span></div></div>
              : <div className={styles.chat}><div className={styles.question}>{example.question}</div><div className={styles.reply}><img className="brand-mark" src="/atlas-network-logo.svg" alt="" /><div>{answering ? <p>{shownAnswer}<span className={styles.cursor} data-done={shownAnswer.length === answer.length} /></p> : <span className={styles.thinking}>Finding your answer<span>...</span></span>}</div></div></div>}
          </div>
          <div className="sr-only"><p>Sample question: {example.question}</p><p>Sample answer: {answer}</p></div>
          <div className={styles.composer} aria-hidden="true"><p>Atlas can make mistakes. Please double-check responses.</p><div><span>{!sent && elapsed > 1400 ? example.question.slice(0, Math.floor((elapsed - 1400) / 35)) : 'Ask Atlas'}</span><span className={styles.send}><ArrowUp size={20} /></span></div></div>
        </div>
      </div>
      <div className={styles.controls}>
        <div className={styles.examples} aria-label="Choose a sample conversation">{examples.map((item, i) => <button key={item.title} aria-label={item.title} aria-pressed={index === i} onClick={() => choose(i)}><span /></button>)}</div>
        <span className={styles.caption}>Sample conversation</span>
        {!reduced && <button className={styles.playback} onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause product demo' : 'Play product demo'}>{playing ? <Pause size={14} /> : <Play size={14} />}<span>{playing ? 'Pause' : 'Play'}</span></button>}
      </div>
    </div>
  )
}
