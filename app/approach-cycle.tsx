'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Hammer, RefreshCw, Pause, Play } from 'lucide-react'
import styles from './approach-cycle.module.css'

const stages = [
  { title: 'Listen first', description: 'Understand the challenges UNILESA students experience.', icon: MessageCircle },
  { title: 'Build thoughtfully', description: 'Develop tools that solve meaningful problems rather than adding unnecessary features.', icon: Hammer },
  { title: 'Improve continuously', description: 'Use student feedback to refine existing features and guide what comes next.', icon: RefreshCw },
]

function point(radius: number, angle: number) {
  const radians = angle * Math.PI / 180
  return `${(220 + radius * Math.cos(radians)).toFixed(3)} ${(220 + radius * Math.sin(radians)).toFixed(3)}`
}

function segment(index: number) {
  const start = -150 + index * 120
  const end = start + 120
  return `M ${point(158, start)} A 158 158 0 0 1 ${point(158, end)} L ${point(134, end + 9)} L ${point(110, end)} A 110 110 0 0 0 ${point(110, start)} L ${point(134, start + 9)} Z`
}

export default function ApproachCycle() {
  const wheelRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [visible, setVisible] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [paused, setPaused] = useState(false)
  const [interacting, setInteracting] = useState(false)

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    const narrow = matchMedia('(max-width: 720px)')
    const sync = () => { setReducedMotion(motion.matches); setMobile(narrow.matches) }
    const visibility = () => setPageVisible(!document.hidden)
    sync()
    visibility()
    motion.addEventListener('change', sync)
    narrow.addEventListener('change', sync)
    document.addEventListener('visibilitychange', visibility)
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 })
    if (wheelRef.current) observer.observe(wheelRef.current)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', sync)
      narrow.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  useEffect(() => {
    if (!visible || !pageVisible || reducedMotion || paused || interacting) return
    const timer = window.setTimeout(() => setActive((value) => (value + 1) % stages.length), 4000)
    return () => window.clearTimeout(timer)
  }, [active, visible, pageVisible, reducedMotion, paused, interacting])

  return (
    <section id="approach" className="section container" aria-labelledby="approach-heading">
      <div className={`${styles.heading} reveal`}>
        <h2 id="approach-heading">Built with students,<br /><em>for students.</em></h2>
        <p>Every improvement starts with you. We listen, build, and keep learning.</p>
      </div>
      <div className={`${styles.cycle} reveal`}
        onFocusCapture={() => setInteracting(true)}
        onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false) }}>
        <ol className={styles.list}>
          {stages.map((stage, index) => (
            <li key={stage.title} data-active={active === index}>
              <h3><button type="button" aria-expanded={mobile || active === index} aria-controls={`approach-panel-${index}`} onClick={() => setActive(index)}>{stage.title}</button></h3>
              <div id={`approach-panel-${index}`} aria-hidden={!mobile && active !== index} className={styles.description}><div><p>{stage.description}</p></div></div>
            </li>
          ))}
        </ol>
        <div ref={wheelRef} className={styles.visual}>
          <div className={styles.wheel}>
            <svg viewBox="0 0 440 440" aria-hidden="true" className={styles.ring}>
              {stages.map((stage, index) => <path key={stage.title} d={segment(index)} className={styles.segment} data-active={active === index} data-past={index < active} onClick={() => setActive(index)} />)}
              <text x="220" y="35" textAnchor="middle" data-active={active === 0}>Listen first</text>
              <text x="340" y="405" textAnchor="middle" data-active={active === 1}><tspan x="340">Build</tspan><tspan x="340" dy="20">thoughtfully</tspan></text>
              <text x="100" y="405" textAnchor="middle" data-active={active === 2}><tspan x="100">Improve</tspan><tspan x="100" dy="20">continuously</tspan></text>
            </svg>
            {stages.map(({ title, icon: Icon }, index) => (
              <button key={title} type="button" className={`${styles.stage} ${styles[`stage${index}`]}`} aria-label={title} aria-pressed={active === index} onClick={() => setActive(index)}><Icon size={25} strokeWidth={1.5} aria-hidden="true" /></button>
            ))}
            <div className={styles.hub}><img src="/atlas-network-logo.svg" className="brand-mark" alt="Atlas" width="56" height="56" /></div>
          </div>
          {!reducedMotion && <button type="button" className={styles.playback} aria-label={paused ? 'Play approach animation' : 'Pause approach animation'} onClick={() => { setPaused(!paused); setInteracting(false) }}>{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}<span>{paused ? 'Play' : 'Pause'}</span></button>}
        </div>
      </div>
    </section>
  )
}

