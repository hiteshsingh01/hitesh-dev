/**
 * All portfolio copy lives here. Edit this file to update the site; the
 * components only handle layout.
 *
 * Entries with `placeholder: true` are templates: visible in `npm run dev`,
 * removed from production builds (see `published()` below).
 */
import type {
  CaseStudy,
  Certification,
  Expertise,
  SkillGroup,
  Testimonial,
  TimelineEntry,
} from './types'

export const profile = {
  name: 'Hitesh Singh',
  firstName: 'Hitesh',
  lastName: 'Singh',
  title: 'DevOps Engineer',
  company: 'Zentek Infosoft',
  location: 'Jaipur, India',
  education: 'Arya College of Engineering and IT',
  tagline: 'Automate the path from commit to production.',
  summary:
    'DevOps Engineer at Zentek Infosoft. I build CI/CD pipelines, containerized deployments and Kubernetes workloads, on a base of Linux, networking and infrastructure as code.',
  email: 'hiteshsingh2k4@gmail.com',
  github: 'https://github.com/hiteshsingh01',
  githubHandle: 'hiteshsingh01',
  linkedin: 'https://www.linkedin.com/in/hiteshsingh01',
  linkedinHandle: 'hiteshsingh01',
  /** Absolute URL or a file in /public (e.g. 'resume.pdf'). Empty hides the button. */
  resumeUrl: 'resume/HiteshSingh_Resume.pdf',
} as const

export const about = [
  `I'm ${profile.firstName}, a ${profile.title} at ${profile.company} in ${profile.location}. My job is to make shipping software predictable: repeatable builds, gated releases and infrastructure the whole team can read.`,
  'Day to day that means Azure DevOps pipelines with SonarQube quality gates, Dockerfiles and containerized deployments, Kubernetes Pods, Deployments and Services, and infrastructure described in Terraform and Ansible, watched over with Prometheus, Grafana and CloudWatch.',
  'Underneath the tooling I care about the fundamentals: Linux, subnetting and TCP/IP, and keeping stateful systems like a MongoDB master-slave cluster highly available.',
] as const

export const expertise: readonly Expertise[] = [
  {
    icon: 'pipeline',
    path: 'ci-cd/',
    title: 'CI/CD pipelines',
    detail:
      'Multi-stage Azure DevOps YAML pipelines with SonarQube quality gates, approvals and versioned artifacts.',
  },
  {
    icon: 'container',
    path: 'containers/',
    title: 'Containerization',
    detail: 'Dockerfiles and containerized deployments that behave the same from laptop to production.',
  },
  {
    icon: 'kubernetes',
    path: 'kubernetes/',
    title: 'Kubernetes',
    detail: 'Pods, Deployments and Services, plus the troubleshooting when they misbehave.',
  },
  {
    icon: 'code',
    path: 'iac/',
    title: 'Infrastructure as code',
    detail: 'Terraform for provisioning and Ansible for configuration, reviewed like any other code.',
  },
  {
    icon: 'chart',
    path: 'monitoring/',
    title: 'Monitoring',
    detail: 'Prometheus, Grafana and CloudWatch dashboards and alerts for visibility into running systems.',
  },
  {
    icon: 'network',
    path: 'data-network/',
    title: 'Data & networking',
    detail: 'On-prem MongoDB master-slave HA cluster, subnetting and TCP/IP fundamentals.',
  },
]

export const skills: readonly SkillGroup[] = [
  {
    label: 'ci/cd',
    items: ['Azure DevOps', 'GitHub Actions', 'Jenkins', 'Bitbucket Pipelines', 'SonarQube'],
  },
  { label: 'containers', items: ['Docker', 'Kubernetes', 'Helm'] },
  { label: 'iac', items: ['Terraform', 'Ansible'] },
  { label: 'cloud', items: ['AWS', 'Azure', 'GCP'] },
  { label: 'observability', items: ['Prometheus', 'Grafana', 'CloudWatch'] },
  {
    label: 'data',
    items: ['PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'RabbitMQ', 'Kafka'],
  },
  { label: 'systems', items: ['Linux', 'Nginx', 'Apache', 'Git', 'SSL/TLS'] },
]

export const timeline: readonly TimelineEntry[] = [
  {
    kind: 'work',
    title: 'DevOps Engineer',
    org: 'Zentek Infosoft',
    location: 'Jaipur, India',
    // Edit: add your start date, e.g. 'Jan 2024 – Present'.
    period: 'Present',
    summary:
      'Building and running CI/CD pipelines, containerized deployments and Kubernetes workloads, from pipeline design to production releases.',
    highlights: [
      'Built a multi-stage Azure DevOps YAML pipeline for a Java finance application with approval gates, artifact versioning and Azure Key Vault secrets across Dev, Staging and Production.',
      'Added SonarQube quality gates so code quality is enforced before anything is promoted.',
      'Containerized services with Docker and run them on Kubernetes, troubleshooting Pods, Deployments and Services.',
      'Set up an on-prem MongoDB master-slave high-availability cluster.',
      'Monitor workloads with Prometheus, Grafana and CloudWatch.',
    ],
  },
  {
    kind: 'work',
    placeholder: true,
    title: 'Previous role (optional)',
    org: 'Company name',
    period: 'YYYY – YYYY',
    highlights: ['Add a measurable achievement, e.g. "Cut build time from 20 to 6 minutes".'],
  },
  {
    kind: 'education',
    title: 'Engineering',
    org: profile.education,
    location: 'Jaipur, India',
    // Edit: add your degree and graduation year, e.g. 'B.Tech CSE · 2024'.
    period: 'Education',
  },
]

export const caseStudies: readonly CaseStudy[] = [
  {
    title: 'Azure DevOps CI/CD for a Java finance application',
    description:
      'Multi-stage YAML pipeline with approval gates, artifact versioning and Azure Key Vault secrets, promoting builds across Dev, Staging and Production.',
    tags: ['azure-devops', 'yaml', 'sonarqube', 'key-vault'],
    pipeline: ['dev', 'approval', 'staging', 'approval', 'production'],
  },
  {
    placeholder: true,
    title: 'Your next DevOps project',
    description:
      'Describe a public infrastructure project, e.g. a Terraform module that provisions an EKS cluster with GitHub Actions deploys. Add repo/demo links.',
    tags: ['terraform', 'aws', 'github-actions'],
    repoUrl: 'https://github.com/hiteshsingh01',
  },
]

export const certifications: readonly Certification[] = [
  {
    placeholder: true,
    name: 'Certification name (e.g. AZ-400, CKA, Terraform Associate)',
    issuer: 'Issuing organization',
    year: 'YYYY',
    credentialUrl: '',
  },
  {
    placeholder: true,
    name: 'Another certification or achievement',
    issuer: 'Issuing organization',
    year: 'YYYY',
  },
]

export const testimonials: readonly Testimonial[] = [
  {
    placeholder: true,
    quote:
      'Paste a recommendation from a manager, teammate or client here, e.g. one from your LinkedIn recommendations.',
    name: 'Full name',
    role: 'Role, Company',
  },
  {
    placeholder: true,
    quote: 'A second recommendation keeps the section balanced. Keep each one under ~60 words.',
    name: 'Full name',
    role: 'Role, Company',
  },
]

/**
 * Drops placeholder entries from production builds. In development they stay
 * visible (with a badge) so you can see where content is missing.
 */
export function published<T extends { placeholder?: boolean }>(items: readonly T[]) {
  return import.meta.env.DEV ? items : items.filter((item) => !item.placeholder)
}
