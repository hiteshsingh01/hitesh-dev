import type { ReactNode } from 'react'
import { About } from './components/About'
import { Certifications } from './components/Certifications'
import { Contact } from './components/Contact'
import { Experience } from './components/Experience'
import { Expertise } from './components/Expertise'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar, type NavItem } from './components/Navbar'
import { Projects } from './components/Projects'
import { Section } from './components/SectionHeader'
import { Skills } from './components/Skills'
import { Testimonials } from './components/Testimonials'
import { caseStudies, certifications, published, testimonials, timeline } from './data/content'
import { useActiveSection } from './hooks/useActiveSection'
import { useReveal } from './hooks/useReveal'

const visibleTimeline = published(timeline)
const visibleStudies = published(caseStudies)
const visibleCerts = published(certifications)
const visibleTestimonials = published(testimonials)

type SectionConfig = NavItem & {
  eyebrow: string
  title: ReactNode
  lead?: ReactNode
  content: ReactNode
  /** Sections with no published entries are left out entirely. */
  enabled?: boolean
}

/** Page order. Numbering and navigation are derived from this list. */
const sections = (
  [
    {
      id: 'about',
      label: 'About',
      primary: true,
      eyebrow: 'about',
      title: 'Commit to production, automated.',
      content: <About />,
    },
    {
      id: 'expertise',
      label: 'Expertise',
      primary: true,
      eyebrow: 'expertise',
      title: 'What I work on.',
      lead: 'The parts of the delivery lifecycle I build, run and troubleshoot.',
      content: <Expertise />,
    },
    {
      id: 'skills',
      label: 'Skills',
      primary: true,
      eyebrow: 'stack',
      title: 'Tools across the platform.',
      lead: 'Grouped by layer, from pipelines down to the operating system.',
      content: <Skills />,
    },
    {
      id: 'experience',
      label: 'Experience',
      primary: true,
      eyebrow: 'experience',
      title: 'Where I’ve shipped.',
      content: <Experience entries={visibleTimeline} />,
      enabled: visibleTimeline.length > 0,
    },
    {
      id: 'projects',
      label: 'Projects',
      primary: true,
      eyebrow: 'projects',
      title: 'What I’ve built.',
      lead: 'Production pipeline work, plus public repositories pulled from GitHub at build time.',
      content: <Projects studies={visibleStudies} />,
    },
    {
      id: 'certifications',
      label: 'Certifications',
      eyebrow: 'certifications',
      title: 'Certifications.',
      content: <Certifications items={visibleCerts} />,
      enabled: visibleCerts.length > 0,
    },
    {
      id: 'testimonials',
      label: 'Testimonials',
      eyebrow: 'testimonials',
      title: 'What people say.',
      content: <Testimonials items={visibleTestimonials} />,
      enabled: visibleTestimonials.length > 0,
    },
    {
      id: 'contact',
      label: 'Contact',
      eyebrow: 'contact',
      title: (
        <>
          Let&apos;s build something <span className="gradient-text">reliable</span>.
        </>
      ),
      content: <Contact />,
    },
  ] satisfies SectionConfig[]
).filter((section: SectionConfig) => section.enabled !== false)

const navItems: NavItem[] = sections.map(({ id, label, primary }) => ({ id, label, primary }))

function App() {
  const activeSection = useActiveSection()
  useReveal()

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <div className="backdrop" aria-hidden="true">
        <span className="glow glow-a" />
        <span className="glow glow-b" />
        <span className="grid-lines" />
      </div>

      <Navbar items={navItems} activeId={activeSection} />

      <main id="main" tabIndex={-1}>
        <Hero />
        {sections.map((section, index) => (
          <Section
            key={section.id}
            id={section.id}
            index={String(index + 1).padStart(2, '0')}
            eyebrow={section.eyebrow}
            title={section.title}
            lead={section.lead}
            className={`section-${section.id}`}
          >
            {section.content}
          </Section>
        ))}
      </main>

      <Footer items={navItems} />
    </>
  )
}

export default App
