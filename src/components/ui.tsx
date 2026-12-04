import { profile } from '../data/content'
import { GitHubIcon, LinkedInIcon, MailIcon } from './Icons'

/** Dev-only marker for template entries (production builds drop them). */
export function PlaceholderBadge({ show }: Readonly<{ show?: boolean }>) {
  if (!show) return null
  return (
    <span className="placeholder-badge" title="Edit src/data/content.ts">
      placeholder · edit me
    </span>
  )
}

export function BlinkingCursor() {
  return <span className="cursor" aria-hidden="true" />
}

const socials = [
  { label: 'GitHub', href: profile.github, Icon: GitHubIcon, external: true },
  { label: 'LinkedIn', href: profile.linkedin, Icon: LinkedInIcon, external: true },
  { label: 'Email', href: `mailto:${profile.email}`, Icon: MailIcon, external: false },
] as const

export function SocialLinks({ className = '' }: Readonly<{ className?: string }>) {
  return (
    <ul className={`social-links ${className}`.trim()}>
      {socials.map(({ label, href, Icon, external }) => (
        <li key={label}>
          <a
            className="icon-btn"
            href={href}
            aria-label={external ? `${label} (opens in a new tab)` : label}
            title={label}
            {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  )
}
