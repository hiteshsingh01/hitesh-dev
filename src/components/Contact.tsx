import { useEffect, useState, type FormEvent } from 'react'
import { profile } from '../data/content'
import { CheckIcon, CopyIcon, GitHubIcon, LinkedInIcon, MailIcon, MapPinIcon, SendIcon } from './Icons'

/**
 * Optional form backend (Formspree, Getform, a serverless function...) that
 * accepts a JSON POST. Without it, the form opens the visitor's mail app with
 * the message prefilled, so the site stays fully static.
 */
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT?.trim() ?? ''

type Status =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'success' | 'error'; message: string }

const channels = [
  {
    label: 'LinkedIn',
    value: `in/${profile.linkedinHandle}`,
    href: profile.linkedin,
    Icon: LinkedInIcon,
  },
  {
    label: 'GitHub',
    value: `@${profile.githubHandle}`,
    href: profile.github,
    Icon: GitHubIcon,
  },
] as const

function CopyEmail() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
    } catch {
      // Clipboard blocked (insecure context / permissions): fall back to mailto.
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <button
      type="button"
      className="icon-btn icon-btn-sm"
      onClick={copy}
      aria-label={copied ? 'Email address copied' : 'Copy email address'}
      title={copied ? 'Copied' : 'Copy email'}
    >
      {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
      <span className="sr-only" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </button>
  )
}

export function Contact() {
  const [status, setStatus] = useState<Status>({ state: 'idle' })

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    const data = new FormData(form)
    // Honeypot: real visitors never see or fill this field.
    if (data.get('company')) return

    const name = String(data.get('name') ?? '').trim()
    const email = String(data.get('email') ?? '').trim()
    const message = String(data.get('message') ?? '').trim()

    if (!CONTACT_ENDPOINT) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${name}`)
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`)
      window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
      setStatus({
        state: 'success',
        message: `Your email app should open with the message ready to send. If it doesn't, write to ${profile.email}.`,
      })
      return
    }

    setStatus({ state: 'sending' })
    try {
      const response = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ name, email, message }),
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const result = (await response.json()) as { ok?: boolean }
      if (!result.ok) throw new Error('Submission was not accepted')
      form.reset()
      setStatus({ state: 'success', message: "Thanks, your message is on its way. I'll reply soon." })
    } catch {
      setStatus({
        state: 'error',
        message: `Something went wrong sending that. Please email ${profile.email} directly.`,
      })
    }
  }

  const sending = status.state === 'sending'

  return (
    <div className="contact-grid">
      <div className="contact-info" data-reveal>
        <p className="contact-intro">
          Have a pipeline to automate, a cluster to tame, or a role on your platform team? I&apos;m
          always happy to talk DevOps.
        </p>

        <div className="card contact-email">
          <span className="fact-icon" aria-hidden="true">
            <MailIcon size={18} />
          </span>
          <a href={`mailto:${profile.email}`} className="contact-email-link">
            {profile.email}
          </a>
          <CopyEmail />
        </div>

        <ul className="contact-channels">
          {channels.map(({ label, value, href, Icon }) => (
            <li key={label}>
              <a className="card card-interactive channel" href={href} target="_blank" rel="noopener noreferrer">
                <Icon size={18} />
                <span>
                  <span className="channel-label">{label}</span>
                  <span className="channel-value">{value}</span>
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>

        <p className="contact-location">
          <MapPinIcon size={16} /> {profile.location}
        </p>
      </div>

      <form
        className="card contact-form"
        onSubmit={onSubmit}
        noValidate
        data-reveal
        aria-describedby="form-status"
      >
        <div className="field-row">
          <div className="field">
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" type="text" autoComplete="name" required maxLength={100} placeholder="Your name" />
          </div>
          <div className="field">
            <label htmlFor="contact-email">Email</label>
            <input
              id="contact-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={200}
              placeholder="you@company.com"
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="contact-message">Message</label>
          <textarea
            id="contact-message"
            name="message"
            required
            minLength={10}
            maxLength={4000}
            rows={5}
            placeholder="What are you working on?"
          />
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="contact-company">Company</label>
          <input id="contact-company" name="company" type="text" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="form-foot">
          <button type="submit" className="btn btn-primary" disabled={sending} aria-busy={sending}>
            {sending ? (
              <>
                <span className="spinner" aria-hidden="true" /> Sending…
              </>
            ) : (
              <>
                Send message <SendIcon size={16} />
              </>
            )}
          </button>
          <p
            id="form-status"
            className={`form-status${status.state === 'error' ? ' is-error' : ''}`}
            role="status"
            aria-live="polite"
          >
            {status.state === 'success' || status.state === 'error' ? status.message : ''}
          </p>
        </div>
      </form>
    </div>
  )
}
