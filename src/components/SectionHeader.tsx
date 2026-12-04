import type { ReactNode } from 'react'

type SectionProps = Readonly<{
  id: string
  index: string
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  className?: string
  children: ReactNode
}>

/** Page section with the shared numbered header (`01 / about`). */
export function Section({ id, index, eyebrow, title, lead, className = '', children }: SectionProps) {
  return (
    <section id={id} className={`section ${className}`.trim()} aria-labelledby={`${id}-heading`}>
      <div className="container">
        <header className="section-head" data-reveal>
          <p className="eyebrow">
            <span className="eyebrow-index">{index}</span>
            <span className="eyebrow-rule" aria-hidden="true" />
            {eyebrow}
          </p>
          <h2 id={`${id}-heading`} className="section-title">
            {title}
          </h2>
          {lead ? <p className="section-lead">{lead}</p> : null}
        </header>
        {children}
      </div>
    </section>
  )
}
