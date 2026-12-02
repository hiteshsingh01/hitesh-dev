import type { ReactNode } from 'react'

type TerminalSectionProps = {
  id: string
  command: string
  children: ReactNode
  className?: string
}

export function TerminalSection({
  id,
  command,
  children,
  className = '',
}: TerminalSectionProps) {
  const headingId = `${id}-heading`

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`terminal-section ${className}`.trim()}
    >
      <h2 id={headingId} className="prompt">
        <span className="prompt-dollar" aria-hidden="true">
          $
        </span>
        <span>{command}</span>
      </h2>
      {children}
    </section>
  )
}
