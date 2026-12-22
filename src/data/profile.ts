import type { EliasBook, EliasLetter } from '../components/ui/elias-author-hero';

export interface CertificationItem {
  id: string;
  index: string;
  title: string;
  issuer: string;
  category: 'ai' | 'simulation' | 'event';
  categoryLabel: string;
  summary: string;
}

export interface MajorProject {
  id: string;
  index: string;
  repo: string;
  title: string;
  category: 'ai' | 'python' | 'web';
  categoryLabel: string;
  language: string;
  stack: string;
  summary: string;
  githubUrl: string;
  liveUrl?: string;
  updatedLabel: string;
}

export interface EducationItem {
  id: string;
  period: string;
  dateRange: string;
  institution: string;
  degree: string;
  field: string;
  location: string;
  highlights: string[];
}

export interface FocusPillar {
  id: string;
  index: string;
  title: string;
  summary: string;
  items: string[];
}

export interface SkillNode {
  id: string;
  label: string;
  group: 'ai' | 'data' | 'foundations';
  description: string;
  connections: string[];
  xRatio: number;
  yRatio: number;
  primary?: boolean;
}

export const PROFILE = {
  name: 'Lohith Raj R',
  role: 'AI & Machine Learning Student',
  institution: 'Jain Institute of Technology, Davangere',
  degreeShort: 'B.E. AI & Machine Learning',
  classYear: 'Class of 2029',
  locationShort: 'Davangere, Karnataka, India',
  locationFull: 'Hosa Badavane, Kadajji Village, Davangere taluk, Davangere district - 577002',
  email: 'iamrlohit@gmail.com',
  phoneDisplay: '+91 91135 88172',
  phoneHref: 'tel:+919113588172',
  linkedinLabel: 'linkedin.com/in/redhat-hithaa',
  linkedinUrl: 'https://www.linkedin.com/in/redhat-hithaa',
  githubUsername: 'iamrlohit-eng',
  githubLabel: 'github.com/iamrlohit-eng',
  githubUrl: 'https://github.com/iamrlohit-eng',
  portraitUrl: '/assets/aistudio/lohith_4ad246cb.jpg',
  heroLead:
    'Building intelligent solutions with data, Python, and Generative AI — driven by hands-on learning, experimentation, and real-world problem solving.',
  statementHighlight:
    'I am pursuing a B.E. in Artificial Intelligence & Machine Learning, focused on how data, automation, and Generative AI come together to solve real problems.',
  summaryParagraphs: [
    "I'm currently pursuing my B.E. in Artificial Intelligence & Machine Learning at Jain Institute of Technology, Davangere. What really drives me is building intelligent solutions that actually make a difference in people's lives using data and AI.",
    "I'm genuinely fascinated by Generative AI and how Python can unlock insights from data. Beyond just the technical stuff, I love the process of learning through doing — whether that's building projects, experimenting with new tools, or just diving deep into concepts that catch my interest. There's something exciting about seeing how data, automation, and AI come together to solve real problems.",
    "Right now, I'm spending a lot of time with Python libraries like NumPy and Pandas, exploring data analysis and visualization, diving deeper into Generative AI applications, and strengthening my engineering fundamentals. Every day feels like a new opportunity to learn something.",
    "I'm actively seeking internships, project collaborations, hackathons, or mentorship opportunities where I can apply what I know, learn from experienced people, and contribute meaningfully. If you're working in AI, Data Science, or any emerging tech space, I'd love to connect and see where we can collaborate or learn from each other.",
  ],
  marqueeItems: [
    'Generative AI',
    'Prompt Design',
    'Python',
    'NumPy & Pandas',
    'Data Visualization',
    'AI Awareness',
    'Open to Internships',
    'Hackathons & Collaboration',
  ],
  anchorStats: [
    { label: 'Program', value: 'B.E. AI & ML' },
    { label: 'Timeline', value: '2025 – 2029' },
    { label: 'Credentials', value: '5 Listed' },
    { label: 'Seeking', value: 'Internships & Hackathons' },
  ],
} as const;

export const FOCUS_PILLARS: FocusPillar[] = [
  {
    id: 'genai',
    index: '01',
    title: 'Generative AI & Prompt Design',
    summary:
      'Studying large language models and structured prompting to turn emerging Generative AI capabilities into practical, thoughtful applications.',
    items: ['Generative AI', 'Prompt Design', 'Large Language Models', 'AI Awareness'],
  },
  {
    id: 'data',
    index: '02',
    title: 'Python & Data Analysis',
    summary:
      'Working hands-on with NumPy and Pandas to structure datasets, uncover patterns, and communicate insights through clear visual exploration.',
    items: ['Python', 'NumPy', 'Pandas', 'Data Visualization'],
  },
  {
    id: 'foundations',
    index: '03',
    title: 'Engineering & Collaboration',
    summary:
      'Strengthening core AI & ML engineering fundamentals through guided job simulations, ideation events, and collaborative learning.',
    items: ['Problem Framing', 'Automation', 'Project Planning', 'Hackathons'],
  },
];

export const SKILL_NODES: SkillNode[] = [
  {
    id: 'genai',
    label: 'Generative AI',
    group: 'ai',
    description:
      'Core interest area listed on profile — exploring how modern generative systems create, reason, and assist real-world workflows.',
    connections: ['prompt', 'llm', 'python', 'awareness'],
    xRatio: 0.5,
    yRatio: 0.44,
    primary: true,
  },
  {
    id: 'prompt',
    label: 'Prompt Design',
    group: 'ai',
    description:
      'Top profile skill focused on structuring clear instructions and context to guide reliable outputs from language models.',
    connections: ['genai', 'llm', 'automation'],
    xRatio: 0.28,
    yRatio: 0.26,
  },
  {
    id: 'llm',
    label: 'Large Language Models',
    group: 'ai',
    description:
      'Foundational understanding of how LLMs operate, reinforced by completing the Introduction to Large Language Models certification.',
    connections: ['genai', 'prompt', 'awareness'],
    xRatio: 0.72,
    yRatio: 0.25,
  },
  {
    id: 'awareness',
    label: 'AI Awareness',
    group: 'ai',
    description:
      'Top profile skill covering responsible adoption, capabilities, and practical boundaries of artificial intelligence in everyday contexts.',
    connections: ['genai', 'llm', 'fundamentals'],
    xRatio: 0.82,
    yRatio: 0.54,
  },
  {
    id: 'python',
    label: 'Python',
    group: 'data',
    description:
      'Primary language for unlocking insights from data and connecting automation workflows with AI tools.',
    connections: ['genai', 'numpy', 'pandas', 'viz'],
    xRatio: 0.34,
    yRatio: 0.64,
    primary: true,
  },
  {
    id: 'numpy',
    label: 'NumPy',
    group: 'data',
    description:
      'Numerical computing library used actively to build fluency with arrays, mathematical operations, and foundational ML workflows.',
    connections: ['python', 'pandas'],
    xRatio: 0.16,
    yRatio: 0.52,
  },
  {
    id: 'pandas',
    label: 'Pandas',
    group: 'data',
    description:
      'Data manipulation and tabular analysis library for cleaning, grouping, and exploring structured datasets.',
    connections: ['python', 'numpy', 'viz'],
    xRatio: 0.24,
    yRatio: 0.81,
  },
  {
    id: 'viz',
    label: 'Data Visualization',
    group: 'data',
    description:
      'Translating quantitative patterns into readable charts and visual narratives that support clear decisions.',
    connections: ['python', 'pandas', 'fundamentals'],
    xRatio: 0.55,
    yRatio: 0.8,
  },
  {
    id: 'automation',
    label: 'Automation',
    group: 'foundations',
    description:
      'Connecting data, scripts, and AI capabilities to reduce repetitive work and build practical student projects.',
    connections: ['prompt', 'python', 'fundamentals'],
    xRatio: 0.17,
    yRatio: 0.31,
  },
  {
    id: 'fundamentals',
    label: 'Engineering Fundamentals',
    group: 'foundations',
    description:
      'Core B.E. coursework and disciplined problem solving across mathematics, computing, and project planning.',
    connections: ['awareness', 'viz', 'automation'],
    xRatio: 0.74,
    yRatio: 0.76,
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'tata-genai',
    index: '01',
    title: 'Tata — GenAI Powered Data Analytics Job Simulation',
    issuer: 'Tata',
    category: 'simulation',
    categoryLabel: 'Job Simulation',
    summary:
      'Applied Generative AI approaches to data analytics scenarios, connecting exploratory reasoning with business-ready interpretation.',
  },
  {
    id: 'siemens-pm',
    index: '02',
    title: 'Siemens Mobility — Commercial Project Manager Job Simulation',
    issuer: 'Siemens Mobility',
    category: 'simulation',
    categoryLabel: 'Job Simulation',
    summary:
      'Explored commercial project management workflows, stakeholder coordination, and structured decision framing in an engineering context.',
  },
  {
    id: 'intro-llm',
    index: '03',
    title: 'Introduction to Large Language Models',
    issuer: 'Online Certification',
    category: 'ai',
    categoryLabel: 'AI & GenAI',
    summary:
      'Covered core concepts behind large language models, prompt interactions, and practical real-world use cases.',
  },
  {
    id: 'intro-genai',
    index: '04',
    title: 'Introduction to Generative AI',
    issuer: 'Online Certification',
    category: 'ai',
    categoryLabel: 'AI & GenAI',
    summary:
      'Built foundational literacy around how generative models differ from traditional machine learning and where they create value.',
  },
  {
    id: 'ideation-26',
    index: '05',
    title: 'Certificate of Participation in IDEATION of Ideation-26',
    issuer: 'Ideation-26',
    category: 'event',
    categoryLabel: 'Participation',
    summary:
      'Participated in the IDEATION event at Ideation-26, practicing collaborative problem framing and concept presentation.',
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'jit-davangere',
    period: '2025 – 2029',
    dateRange: 'August 2025 – March 2029',
    institution: 'Jain Institute of Technology, Davangere',
    degree: 'Bachelor of Engineering (B.E.)',
    field: 'Artificial Intelligence and Machine Learning',
    location: 'Davangere, Karnataka',
    highlights: [
      'Focusing on Python, NumPy, Pandas, data analysis, and Generative AI applications alongside core engineering fundamentals.',
      'Actively exploring internships, hackathons, project collaborations, and mentorship in AI and Data Science.',
    ],
  },
  {
    id: 'spss-pu',
    period: '2023 – 2025',
    dateRange: 'June 2023 – March 2025',
    institution: 'SPSS PU Science College',
    degree: 'Pre-University',
    field: 'Science (PCMB)',
    location: 'Karnataka, India',
    highlights: [
      'Completed foundational coursework in Physics, Chemistry, Mathematics, and Biology prior to entering AI & ML engineering.',
    ],
  },
];

export const CREDENTIAL_BOOKS: EliasBook[] = [
  {
    label: 'Tata · Data Analytics',
    title: 'Tata GenAI Simulation',
    coverLines: ['GenAI', 'Analytics', 'Tata'],
    topics: ['GenAI', 'Simulation'],
    art: 'mesh',
    colors: { cover: '#0E0A17', type: '#EAE5EC', spine: '#7F40FF' },
    chapter: 'Credential 01',
    chapterTitle: 'GenAI Powered Data Analytics',
    text: 'Applied Generative AI approaches to data analytics scenarios, connecting exploratory reasoning with clear interpretation.',
  },
  {
    label: 'Siemens Mobility',
    title: 'Siemens Mobility PM',
    coverLines: ['Commercial', 'Project', 'Mgmt'],
    topics: ['Siemens', 'Simulation'],
    art: 'lamp',
    colors: { cover: '#110D1B', type: '#EAE5EC', spine: '#5B2DC4' },
    chapter: 'Credential 02',
    chapterTitle: 'Commercial Project Manager',
    text: 'Explored project management workflows, stakeholder coordination, and structured decision framing in an engineering setting.',
  },
  {
    label: 'LLMs · Certification',
    title: 'Intro to LLMs',
    coverLines: ['Large', 'Language', 'Models'],
    topics: ['LLMs', 'AI & ML'],
    art: 'path',
    colors: { cover: '#100C1A', type: '#EAE5EC', spine: '#7F40FF' },
    chapter: 'Credential 03',
    chapterTitle: 'Introduction to Large Language Models',
    text: 'Covered core concepts behind large language models, prompt interactions, and practical real-world use cases.',
  },
  {
    label: 'GenAI · Certification',
    title: 'Intro to GenAI',
    coverLines: ['Intro to', 'Generative', 'AI'],
    topics: ['GenAI', 'Foundations'],
    art: 'sunrise',
    colors: { cover: '#120D1E', type: '#EAE5EC', spine: '#6A32DB' },
    chapter: 'Credential 04',
    chapterTitle: 'Introduction to Generative AI',
    text: 'Built foundational literacy around how generative models differ from traditional ML and where they create value.',
  },
  {
    label: 'Ideation-26 Event',
    title: 'IDEATION of Ideation-26',
    coverLines: ['Ideation', '26', 'Event'],
    topics: ['Event', 'Ideation'],
    art: 'days',
    colors: { cover: '#0F0C18', type: '#EAE5EC', spine: '#7F40FF' },
    chapter: 'Credential 05',
    chapterTitle: 'Participation in IDEATION',
    text: 'Participated in the IDEATION event at Ideation-26, practicing collaborative problem framing and concept presentation.',
  },
];

export const LEARNING_LETTER: EliasLetter = {
  eyebrow: 'A note on learning',
  greeting: 'Dear collaborator,',
  stamp: 'Seal & send',
  postmark: 'Next up',
  seal: 'L',
  sealing: 'Sealed for tomorrow',
  counter: 'Note',
  messages: [
    'Pursuing a B.E. in AI & Machine Learning at Jain Institute of Technology, Davangere — focused on building intelligent solutions with data.',
    'Genuinely fascinated by Generative AI and how Python unlocks insights from data through hands-on experimentation and real problem solving.',
    'Spending time with NumPy and Pandas, exploring data analysis and visualization, and strengthening core engineering fundamentals daily.',
    'Actively seeking internships, hackathons, project collaborations, and mentorship in AI, Data Science, or emerging tech.',
  ],
};

export const MAJOR_PROJECTS: MajorProject[] = [
  {
    id: 'cognitive-ai-dashboard',
    index: '01',
    repo: 'cognitive-ai-dashboard',
    title: 'Cognitive AI Dashboard',
    category: 'ai',
    categoryLabel: 'AI Security & RAG',
    language: 'TypeScript',
    stack: 'RAG · PII Scrubbing · WebGL',
    summary:
      'Private, zero-retention cybersecurity AI workspace with client-side PDF text extraction, automatic PII and secret scrubbing, document-scoped RAG chat, and voice dictation.',
    githubUrl: 'https://github.com/iamrlohit-eng/cognitive-ai-dashboard',
    updatedLabel: 'Dec 2026',
  },
  {
    id: 'codebharath-consentos',
    index: '02',
    repo: 'CodeBharath-Project',
    title: 'ConsentOS — CodeBharath',
    category: 'web',
    categoryLabel: 'Privacy Governance',
    language: 'TypeScript',
    stack: 'Next.js · Audit Trails',
    summary:
      'Privacy-governance workspace built around an integrated shopping flow demonstrating consent decisions, audit trails, access monitoring, retention, and personal-data erasure.',
    githubUrl: 'https://github.com/iamrlohit-eng/CodeBharath-Project',
    updatedLabel: 'Dec 2026',
  },
  {
    id: 'exam-buddy',
    index: '03',
    repo: 'ai-exam-buddy',
    title: 'ExamBuddy',
    category: 'python',
    categoryLabel: 'Local LLM SaaS',
    language: 'Python',
    stack: 'FastAPI · Streamlit · GGUF',
    summary:
      'Self-hosted multi-user study application running local GGUF model inference so uploaded notes, files, and prompts stay private with no external LLM API calls.',
    githubUrl: 'https://github.com/iamrlohit-eng/ai-exam-buddy',
    updatedLabel: 'Oct 2026',
  },
  {
    id: 'ai-interview-coach',
    index: '04',
    repo: 'ai-interview-coach',
    title: 'AI Interview Coach',
    category: 'ai',
    categoryLabel: 'Full-Stack AI',
    language: 'JavaScript',
    stack: 'FastAPI · React · Groq',
    summary:
      'Full-stack interview preparation app pairing a FastAPI backend for live tailored prep briefs with a responsive React and Tailwind CSS frontend.',
    githubUrl: 'https://github.com/iamrlohit-eng/ai-interview-coach',
    updatedLabel: 'Sep 2026',
  },
  {
    id: 'job-automation',
    index: '05',
    repo: 'job-automation',
    title: 'Job Automation System',
    category: 'python',
    categoryLabel: 'Automation',
    language: 'Python',
    stack: 'Playwright · Gmail API',
    summary:
      'Human-in-the-loop Python workflow that collects publicly visible LinkedIn job listings into CSV and prepares tailored email applications with resume attachments.',
    githubUrl: 'https://github.com/iamrlohit-eng/job-automation',
    updatedLabel: 'Jul 2026',
  },
  {
    id: 'gramin-artha-ai',
    index: '06',
    repo: 'Gramin',
    title: 'Gramin Artha AI',
    category: 'ai',
    categoryLabel: 'AI Initiative',
    language: 'TypeScript',
    stack: 'TypeScript · Web App',
    summary:
      'Applied web platform built for the Gramin Artha AI initiative, exploring accessible AI-assisted digital experiences.',
    githubUrl: 'https://github.com/iamrlohit-eng/Gramin',
    updatedLabel: 'Dec 2026',
  },
  {
    id: 'suryan-solar-audit',
    index: '07',
    repo: 'Team-Alpha',
    title: 'SURYAN — Solar PV Audit',
    category: 'web',
    categoryLabel: 'Deployed Web App',
    language: 'TypeScript',
    stack: 'TypeScript · Vercel',
    summary:
      'Solar PV audit model web application built with TypeScript and deployed live for interactive exploration.',
    githubUrl: 'https://github.com/iamrlohit-eng/Team-Alpha',
    liveUrl: 'https://team-alpha-livid.vercel.app',
    updatedLabel: 'Nov 2025',
  },
  {
    id: 'ai-resume-reviewer',
    index: '08',
    repo: 'ai-resume-reviewer',
    title: 'AI Resume Reviewer',
    category: 'python',
    categoryLabel: 'NLP & Career Tool',
    language: 'Python',
    stack: 'Python · OpenRouter API',
    summary:
      'Recruiter-style resume evaluation tool that checks resumes against ATS standards and surfaces missing keywords for target roles.',
    githubUrl: 'https://github.com/iamrlohit-eng/ai-resume-reviewer',
    updatedLabel: 'Aug 2026',
  },
];


