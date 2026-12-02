export const profile = {
  name: 'Hitesh Singh',
  role: 'DevOps Engineer · Jaipur, India',
  tagline: 'Automate the path from commit to production.',
} as const

export const about =
  'DevOps Engineer at Zentek Infosoft. I build CI/CD pipelines, containerized deployments and Kubernetes workloads, on a base of Linux, networking and infrastructure as code.'

export const featured = {
  title: 'Azure DevOps CI/CD for a Java finance application',
  description:
    'Multi-stage YAML pipeline, approval gates, artifact versioning, Azure Key Vault secrets, across Dev, Staging and Production.',
  tags: ['azure-devops', 'yaml', 'sonarqube', 'key-vault'],
} as const

export const focus = [
  {
    area: 'ci-cd/',
    detail: 'Azure DevOps, SonarQube quality gates',
  },
  {
    area: 'containers/',
    detail: 'Dockerfiles, containerized deployments',
  },
  {
    area: 'kubernetes/',
    detail: 'Pods, Deployments, Services, troubleshooting',
  },
  {
    area: 'iac/',
    detail: 'Terraform, Ansible',
  },
  {
    area: 'monitoring/',
    detail: 'Prometheus, Grafana, CloudWatch',
  },
  {
    area: 'data-network/',
    detail: 'on-prem MongoDB master-slave HA cluster, subnetting, TCP/IP',
  },
] as const

export const stack = [
  { label: 'cloud', value: 'AWS, Azure, GCP' },
  { label: 'containers', value: 'Docker, Kubernetes, Helm' },
  {
    label: 'ci/cd',
    value: 'Azure DevOps, GitHub Actions, Jenkins, Bitbucket Pipelines',
  },
  { label: 'iac', value: 'Terraform, Ansible' },
  {
    label: 'data',
    value: 'PostgreSQL, MySQL, MongoDB, Redis, RabbitMQ, Kafka',
  },
  { label: 'observability', value: 'Prometheus, Grafana, CloudWatch' },
  { label: 'systems', value: 'Linux, Nginx, Apache, Git, SSL/TLS' },
] as const

export const contacts = [
  {
    label: 'github',
    text: 'github.com/hiteshsingh01',
    href: 'https://github.com/hiteshsingh01',
    external: true,
  },
  {
    label: 'linkedin',
    text: 'linkedin.com/in/hiteshsingh01',
    href: 'https://www.linkedin.com/in/hiteshsingh01',
    external: true,
  },
  {
    label: 'email',
    text: 'hiteshsingh2k4@gmail.com',
    href: 'mailto:hiteshsingh2k4@gmail.com',
    external: false,
  },
] as const

export const stats = [
  {
    value: '2025',
    detail: 'joined Zentek Infosoft',
  },
  {
    value: 'RHCSA',
    detail: 'Red Hat certified',
  },
  {
    value: 'B.Tech',
    detail: 'CSE · Arya College · 2021–2025',
  },
] as const

export const heroBadges = [
  'RHCSA',
  'Zentek Infosoft',
  'B.Tech CSE',
] as const

export const heroLinks = [
  {
    label: 'GitHub',
    href: 'https://github.com/hiteshsingh01',
    external: true,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/hiteshsingh01',
    external: true,
  },
  {
    label: 'email',
    href: 'mailto:hiteshsingh2k4@gmail.com',
    external: false,
  },
] as const

export const pipelineStages = [
  'dev',
  'approval',
  'staging',
  'approval',
  'production',
] as const

export const logoStages = [
  'plan',
  'code',
  'build',
  'test',
  'release',
  'deploy',
  'operate',
  'monitor',
] as const

export const stackFilters = [
  'all',
  'cloud',
  'containers',
  'ci/cd',
  'iac',
  'data',
  'observability',
  'systems',
] as const
