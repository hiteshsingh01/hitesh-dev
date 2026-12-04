import type { CSSProperties } from 'react'
import { setTheme, useTheme, type ThemePreference } from '../lib/theme'
import { MonitorIcon, MoonIcon, SunIcon } from './Icons'

const options = [
  { value: 'light', label: 'Light', Icon: SunIcon },
  { value: 'system', label: 'System', Icon: MonitorIcon },
  { value: 'dark', label: 'Dark', Icon: MoonIcon },
] as const satisfies readonly { value: ThemePreference; label: string; Icon: unknown }[]

type ThemeToggleProps = Readonly<{ className?: string; showLabels?: boolean }>

/** Three-way segmented control: light / system / dark. */
export function ThemeToggle({ className = '', showLabels = false }: ThemeToggleProps) {
  const { preference } = useTheme()
  const activeIndex = options.findIndex((option) => option.value === preference)

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={`theme-toggle ${showLabels ? 'has-labels' : ''} ${className}`.trim()}
      style={{ '--active': activeIndex } as CSSProperties}
    >
      <span className="theme-toggle-thumb" aria-hidden="true" />
      {options.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={preference === value}
          title={`${label} theme`}
          onClick={() => setTheme(value)}
        >
          <Icon size={16} />
          <span className={showLabels ? undefined : 'sr-only'}>{label}</span>
        </button>
      ))}
    </div>
  )
}
