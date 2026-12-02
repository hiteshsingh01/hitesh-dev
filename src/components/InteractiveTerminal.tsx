import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react'
import { about, contacts, profile, stack } from '../data/content'
import { repoData } from '../data/repos'

const QUICK_COMMANDS = [
  'help',
  'whoami',
  'projects',
  'stack',
  'contact',
  'clear',
] as const

const COMMANDS = [
  { name: 'help', description: 'list available commands' },
  { name: 'whoami', description: 'name, role and location' },
  { name: 'about', description: 'short background' },
  { name: 'ls', description: 'list portfolio sections' },
  { name: 'projects', description: 'public repositories' },
  { name: 'stack', description: 'tools and platforms' },
  { name: 'contact', description: 'github, linkedin, email' },
  { name: 'github', description: 'open the github profile' },
  {
    name: 'theme',
    description: 'switch accent: green | blue | amber | white',
  },
  { name: 'clear', description: 'clear the output' },
] as const

const SECTIONS = [
  'about',
  'focus',
  'featured',
  'projects',
  'stack',
  'contact',
] as const

const THEMES = {
  green: '#33C482',
  blue: '#6EA8FF',
  amber: '#F2B45E',
  white: '#E7E7E7',
} as const

type ThemeName = keyof typeof THEMES

type TerminalEntry = {
  id: number
  node: ReactNode
}

function isThemeName(value: string): value is ThemeName {
  return Object.hasOwn(THEMES, value)
}

function AboutText() {
  const [before, ...rest] = about.split('Zentek Infosoft')

  if (rest.length === 0) return <>{about}</>

  return (
    <>
      {before}
      <span className="t-accent">Zentek Infosoft</span>
      {rest.join('Zentek Infosoft')}
    </>
  )
}

export function InteractiveTerminal() {
  const [lines, setLines] = useState<TerminalEntry[]>(() => [
    {
      id: 0,
      node: (
        <span className="t-dim">
          Type <span className="t-accent">help</span>, or pick a quick command
          below.
        </span>
      ),
    },
  ])
  const [input, setInput] = useState('')
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const idRef = useRef(1)

  useEffect(() => {
    const output = outputRef.current
    if (!output) return
    output.scrollTop = output.scrollHeight
  }, [lines])

  const pushEntries = (entries: ReactNode[]) => {
    const stamped = entries.map((node) => ({
      id: idRef.current++,
      node,
    }))

    setLines((previous) => [...previous, ...stamped].slice(-80))
  }

  const runCommand = (raw: string) => {
    const commandLine = raw.trim()
    if (!commandLine) return

    const [name, ...args] = commandLine.split(/\s+/)
    const command = name.toLowerCase()

    setInput('')

    if (command === 'clear') {
      setLines([])
      inputRef.current?.focus()
      return
    }

    const echo = (
      <span>
        <span className="t-prompt">hitesh@dev:~$</span> {commandLine}
      </span>
    )

    const output: ReactNode[] = [echo]

    switch (command) {
      case 'help':
        output.push(
          <div className="t-help">
            {COMMANDS.map((item) => (
              <p className="t-help-row" key={item.name}>
                <span className="t-key">{item.name}</span>
                <span className="t-dim">{item.description}</span>
              </p>
            ))}
          </div>,
        )
        break

      case 'whoami':
        output.push(
          <div className="t-block">
            <p className="t-line t-strong">{profile.name}</p>
            <p className="t-line t-dim">{profile.role}</p>
            <p className="t-line">{profile.tagline}</p>
          </div>,
        )
        break

      case 'about':
        output.push(
          <p className="t-line">
            <AboutText />
          </p>,
        )
        break

      case 'ls':
        output.push(
          <div className="t-ls">
            {SECTIONS.map((section) => (
              <a className="t-link" href={`#${section}`} key={section}>
                {section}/
              </a>
            ))}
          </div>,
        )
        break

      case 'projects':
        output.push(
          <div className="t-block">
            {repoData.repos.map((repo) => (
              <p className="t-line" key={repo.name}>
                <a
                  className="t-link"
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {repo.name}
                </a>
                <span className="t-dim"> · {repo.language}</span>
                {repo.description ? (
                  <span className="t-dim"> — {repo.description}</span>
                ) : null}
              </p>
            ))}
            <p className="t-line">
              <a
                className="t-link"
                href="https://github.com/hiteshsingh01?tab=repositories"
                target="_blank"
                rel="noopener noreferrer"
              >
                ... {repoData.total} repositories on github
              </a>
            </p>
          </div>,
        )
        break

      case 'stack':
        output.push(
          <div className="t-block">
            {stack.map((item) => (
              <p className="t-line" key={item.label}>
                <span className="t-key">{item.label}</span>
                <span className="t-dim">: </span>
                {item.value}
              </p>
            ))}
          </div>,
        )
        break

      case 'contact':
        output.push(
          <div className="t-block">
            {contacts.map((contact) => (
              <p className="t-line" key={contact.label}>
                <span className="t-key">{contact.label}</span>
                <span className="t-dim">: </span>
                <a
                  className="t-link"
                  href={contact.href}
                  {...(contact.external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                >
                  {contact.text}
                </a>
              </p>
            ))}

          </div>,
        )
        break

      case 'github':
        output.push(
          <p className="t-line">
            <a
              className="t-link"
              href="https://github.com/hiteshsingh01"
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/hiteshsingh01
            </a>
            <span className="t-dim">
              {' '}
              · {repoData.total} public repositories
            </span>
          </p>,
        )
        break

      case 'theme': {
        const requested = args[0]?.toLowerCase()

        if (!requested) {
          output.push(
            <p className="t-line t-dim">
              usage: theme &lt;green | blue | amber | white&gt;
            </p>,
          )
          break
        }

        if (!isThemeName(requested)) {
          output.push(
            <p className="t-line">
              <span className="t-strong">theme:</span> unknown option &apos;
              {requested}&apos; (try green, blue, amber or white)
            </p>,
          )
          break
        }

        document.documentElement.style.setProperty(
          '--accent',
          THEMES[requested],
        )
        output.push(
          <p className="t-line">
            accent set to <span className="t-accent">{requested}</span>
            <span className="t-dim"> ({THEMES[requested]})</span>
          </p>,
        )
        break
      }

      default:
        output.push(
          <p className="t-line">
            <span className="t-strong">command not found: {command}</span>
            <span className="t-dim"> (try &apos;help&apos;)</span>
          </p>,
        )
    }

    pushEntries(output)
    inputRef.current?.focus()
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    runCommand(input)
  }

  return (
    <div
      className="terminal glass"
      role="region"
      aria-label="Interactive terminal"
    >
      <div className="terminal-bar">
        <span className="terminal-dots" aria-hidden="true">
          <span className="terminal-dot" />
          <span className="terminal-dot" />
          <span className="terminal-dot" />
        </span>
        <span className="terminal-title">hitesh@dev: ~/portfolio</span>
      </div>

      <div
        className="terminal-output"
        ref={outputRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-label="Terminal output"
        tabIndex={0}
      >
        {lines.map((entry) => (
          <div className="t-entry" key={entry.id}>
            {entry.node}
          </div>
        ))}
      </div>

      <div className="terminal-chips" role="group" aria-label="Quick commands">
        {QUICK_COMMANDS.map((command) => (
          <button
            className="terminal-chip glass"
            type="button"
            key={command}
            onClick={() => runCommand(command)}
          >
            {command}
          </button>
        ))}
      </div>

      <form className="terminal-form" onSubmit={handleSubmit}>
        <span className="t-prompt" aria-hidden="true">
          hitesh@dev:~$
        </span>
        <label className="sr-only" htmlFor="terminal-input">
          Terminal command
        </label>
        <input
          id="terminal-input"
          ref={inputRef}
          className="terminal-input"
          type="text"
          aria-label="Terminal command"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="run a command…"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="send"
          aria-describedby="terminal-hint"
        />
      </form>

      <p id="terminal-hint" className="sr-only">
        Type a command and press Enter, or choose a quick command above.
      </p>
    </div>
  )
}
