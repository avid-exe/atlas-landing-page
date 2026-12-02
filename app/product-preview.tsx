'use client'

import { useEffect, useRef, useState } from 'react'
import { Pause, Play, RotateCcw } from 'lucide-react'
import styles from './product-preview.module.css'

export default function ProductPreview() {
  const frame = useRef<HTMLIFrameElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [ready, setReady] = useState(false)
  const [foreground, setForeground] = useState(true)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 })
    if (root.current) observer.observe(root.current)
    const message = (event: MessageEvent) => {
      if (event.origin === 'https://unilesa-atlas.vercel.app' && event.source === frame.current?.contentWindow && event.data?.type === 'atlas:walkthrough-ready') setReady(true)
    }
    const visibility = () => setForeground(!document.hidden)
    visibility()
    window.addEventListener('message', message)
    document.addEventListener('visibilitychange', visibility)
    return () => { observer.disconnect(); window.removeEventListener('message', message); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  useEffect(() => {
    if (ready) frame.current?.contentWindow?.postMessage({ type: 'atlas:walkthrough', playing: visible && foreground && !paused }, 'https://unilesa-atlas.vercel.app')
  }, [ready, visible, foreground, paused])
  return (
    <div ref={root} className={`${styles.preview} reveal`}>
      <div className={styles.edge}>
        <iframe
          ref={frame}
          className={styles.frame}
          title="Atlas AI product walkthrough — sample conversations in the actual app"
          src="https://unilesa-atlas.vercel.app/embed?walkthrough=1"
          tabIndex={-1}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
      <div className={styles.controls}>
        <span>Atlas AI · Product walkthrough</span>
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play walkthrough' : 'Pause walkthrough'}>{paused ? <Play size={14} /> : <Pause size={14} />}{paused ? 'Play' : 'Pause'}</button>
        <button type="button" aria-label="Replay walkthrough" onClick={() => { frame.current?.contentWindow?.postMessage({ type: 'atlas:walkthrough', restart: true }, 'https://unilesa-atlas.vercel.app'); setPaused(false) }}><RotateCcw size={14} /></button>
      </div>
    </div>
  )
}
