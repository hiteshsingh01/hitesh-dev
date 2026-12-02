export const profile = {
  name: 'Hitesh Singh',
  role: 'DevOps Engineer · Jaipur, India',
  tagline: 'Automate the path from commit to production.',
} as const

export const about =
  'DevOps Engineer at Zentek Infosoft since August 2025. Builds CI/CD pipelines, containerized deployments and Kubernetes workloads, with a base in Linux, networking and infrastructure as code. B.Tech CSE (2021-2025), RHCSA certified.'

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

export const credentials = [
  {
    label: 'cert',
    value: 'Red Hat Certified System Administrator (RHCSA)',
  },
  {
    label: 'education',
    value:
      'B.Tech CSE, Arya College of Engineering and IT, 2021-2025',
  },
  {
    label: 'work',
    value: 'DevOps Engineer, Zentek Infosoft, 2025-present',
  },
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
    label: 'work',
    detail: credentials[2].value,
  },
  {
    value: 'RHCSA',
    label: 'cert',
    detail: credentials[0].value,
  },
  {
    value: 'B.Tech',
    label: 'education',
    detail: credentials[1].value,
  },
] as const

export const pipelineStages = [
  'dev',
  'approval',
  'staging',
  'approval',
  'production',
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
