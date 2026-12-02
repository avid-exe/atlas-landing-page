'use client'

import styles from './product-preview.module.css'

export default function ProductPreview() {
  return (
    <div className={`${styles.preview} reveal`}>
      <div className={styles.edge}>
        <iframe
          className={styles.frame}
          title="Atlas AI — live student assistant"
          src="https://unilesa-atlas.vercel.app/embed"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </div>
  )
}
