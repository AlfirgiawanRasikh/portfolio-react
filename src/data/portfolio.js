export const profile = {
  name: 'Alfirgiawan Rasikh',
  role: 'Full Stack Developer',
  education: 'Informatics Engineering Graduate · 2026',
  location: 'Jakarta, Indonesia',
  email: 'alfirgiawan234@gmail.com',
  github: 'https://github.com/AlfirgiawanRasikh',
  linkedin: 'https://linkedin.com/in/alfirgiawanrasikh/',
  portfolio: 'https://alfirgiawan-rasikh.vercel.app/',
  introduction:
    'I build practical web applications and explore the systems that support them  -  from interfaces and backend logic to databases and self-hosted infrastructure.',
  about:
    'I am an Informatics Engineering graduate who learns by building. My work moves between frontend experiences, backend services, relational data, Linux infrastructure, and hands-on technical problem solving.',
  aboutMore:
    'I enjoy understanding how the pieces fit together: how information is modeled, how an application behaves, how services are deployed, and how a system can be monitored and maintained after it is built.',
};

export const experience = [
  {
    period: 'Oct  -  Dec 2025',
    role: 'UI Full Stack Developer Intern',
    company: 'PT Atrindo Asia Global',
    description:
      'Contributed to web application development across interface implementation, PHP-based backend functionality, and database management using MariaDB and phpMyAdmin.',
    technologies: ['PHP', 'MariaDB', 'phpMyAdmin', 'Web Development'],
    type: 'Internship',
  },
];

export const projects = [
  {
    number: '01',
    title: 'DeskOps',
    category: 'IT Operations Platform',
    year: '2026',
    description:
      'A role-aware IT operations platform for service tickets, asset inventory, SLA tracking, approval and resolution workflows, knowledge articles, notifications, audit logs, and operational reporting.',
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'Better Auth', 'Tailwind CSS'],
    repository: 'https://github.com/AlfirgiawanRasikh/deskops',
    featured: true,
    art: 'deskops',
  },
  {
    number: '02',
    title: 'Self-Hosted Home Server',
    category: 'Infrastructure / DevOps',
    year: '2026',
    description:
      'Bare-metal Linux infrastructure built from repurposed hardware for hosting applications, APIs, databases, private storage, automated deployments, encrypted off-site backups, monitoring, and AI-assisted server operations.',
    stack: ['Linux', 'Nginx', 'PostgreSQL', 'Cloudflare', 'Tailscale', 'systemd', 'Hermes Agent'],
    caseStudy: '/projects/home-server',
    featured: true,
    art: 'server',
  },
  {
    number: '03',
    title: 'Media Monitoring Backend API',
    category: 'Backend API',
    year: '2026',
    description:
      'A backend service for ingesting, searching, and analyzing media mentions with duplicate detection, data normalization, filtering, pagination, and aggregated statistics.',
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'pytest'],
    repository: 'https://github.com/AlfirgiawanRasikh/media-monitoring-assessment',
    featured: true,
    art: 'monitoring',
  },
  {
    number: '04',
    title: 'FORME',
    category: 'Creative Frontend',
    year: '2026',
    description:
      'A creative studio portfolio focused on editorial layouts, refined motion, responsive design, and interactive brand case studies across fashion, music, hospitality, and furniture.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Framer Motion'],
    live: 'https://forme-drab.vercel.app/',
    repository: 'https://github.com/AlfirgiawanRasikh/forme',
    art: 'forme',
  },
  {
    number: '05',
    title: 'MORI',
    category: 'Product Frontend',
    year: '2026',
    description:
      'A mental wellness product concept designed to reduce decision fatigue through guided emotional check-ins, contextual recommendations, grounding exercises, and reflective patterns.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP'],
    live: 'https://mori-alpha.vercel.app/',
    repository: 'https://github.com/AlfirgiawanRasikh/MORI',
    art: 'mori',
  },
  {
    number: '06',
    title: 'Hardware Diagnosis Expert System',
    category: 'Expert System',
    year: '2026',
    description:
      'A web-based expert system for diagnosing computer hardware problems from selected symptoms using rule-based diagnosis, with authentication, diagnosis history, administrative management, and PDF reporting.',
    stack: ['PHP', 'MySQL', 'JavaScript', 'Dompdf'],
    repository: 'https://github.com/AlfirgiawanRasikh/sistem-pakar-hardware',
    art: 'hardware',
  },
];

export const capabilities = [
  {
    number: '01',
    title: 'Frontend & Interface',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'HTML / CSS', 'Three.js'],
  },
  {
    number: '02',
    title: 'Backend & APIs',
    items: ['Node.js', 'Express.js', 'Python', 'FastAPI', 'PHP', 'REST API', 'Swagger / OpenAPI', 'Postman'],
  },
  {
    number: '03',
    title: 'Database & Data',
    items: ['PostgreSQL', 'MySQL', 'SQL', 'Prisma ORM', 'JSONB', 'Schema Migrations', 'Data Normalization'],
  },
  {
    number: '04',
    title: 'Application Logic',
    items: ['Better Auth', 'JWT', 'bcrypt', 'Authorization', 'Validation', 'Filtering & Pagination'],
  },
  {
    number: '05',
    title: 'Testing & Workflow',
    items: ['pytest', 'Automated Testing', 'Git', 'GitHub', 'Branching', 'Pull Requests', 'Debugging'],
  },
  {
    number: '06',
    title: 'Infrastructure & IT',
    items: ['Linux', 'Self-hosting', 'Nginx', 'systemd', 'Monitoring', 'Windows', 'Hardware Troubleshooting'],
  },
];
