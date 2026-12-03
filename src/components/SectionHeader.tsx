import type { ReactNode } from 'react'

type SectionHeaderProps = {
  sectionId: string
  index: string
  label: string
  title: ReactNode
  className?: string
}

export function SectionHeader({
  sectionId,
  index,
  label,
  title,
  className = '',
}: SectionHeaderProps) {
  return (
    <div className={`section-head ${className}`.trim()} data-reveal>
      <p className="section-label">
        <span className="accent">{index}</span> / {label}
      </p>
      <h2 id={`${sectionId}-heading`} className="section-title">
        {title}
      </h2>
    </div>
  )
}
