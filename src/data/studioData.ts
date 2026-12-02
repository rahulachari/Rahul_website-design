export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface CaseStudy {
  id: 'akshara' | 'rovera' | 'gscms' | 'voiceos';
  index: string;
  name: string;
  year: string;
  category: string;
  tags: string[];
  clientType: string;
  headline: string;
  summary: string;
  challenge: string;
  approach: string;
  deliverables: string[];
  stack: string[];
  metrics: CaseStudyMetric[];
  image?: string;
  liveUrl?: string;
  githubUrl?: string;
  previewMode: 'image' | 'rovera-ui';
}

export interface ServiceCardItem {
  number: string;
  slug: string;
  title: string;
  kicker: string;
  timeline: string;
  summary: string;
  deliverables: string[];
  idealFor: string;
  palette: 'blue' | 'ink' | 'mint' | 'sand';
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const SITE_INFO = {
  name: 'Rahul Achari',
  role: 'Web Design & Digital Product Studio',
  email: 'rahulyc6@gmail.com',
  portfolioUrl: 'https://rahulachari-portfolio.vercel.app/',
  githubUrl: 'https://github.com/rahulachari',
  linkedinUrl: 'https://linkedin.com/in/rahulyc',
  location: 'Bengaluru, IN',
  availability: 'Booking Q1/Q2 web & product sprints',
};

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'akshara',
    index: '01',
    name: 'Akshara',
    year: '2025–2026',
    category: 'GIS & Plotted Land Platform',
    tags: ['Web Platform', 'GIS Mapping', 'Conversion UX'],
    clientType: 'Real Estate & Plotted Land Developers',
    headline: 'Turning complex plotted-land GIS boundaries into an instant buyer web experience',
    summary:
      'GIS-powered plotted land intelligence platform combining interactive parcel boundary mapping, real-time availability, and structured buyer inquiry flows.',
    challenge:
      'Land buyers struggled to verify plot orientation, road widths, and live parcel inventory from static PDFs, causing slow sales cycles and high drop-off before site visits.',
    approach:
      'Designed a clean editorial property storefront over interactive geospatial layers—giving developers instant parcel status toggles, clear dimension readouts, and one-tap inquiry capture.',
    deliverables: [
      'Interactive parcel map UI & spatial state badges',
      'Responsive buyer storefront across mobile & desktop',
      'Lead qualification & plot reservation workflow',
      'Design system & high-speed static asset pipeline',
    ],
    stack: ['React', 'TypeScript', 'GIS Layers', 'Geospatial Analytics', 'Vercel'],
    metrics: [
      { value: 'Live', label: 'Parcel status sync' },
      { value: '3×', label: 'Faster buyer shortlisting' },
    ],
    image: '/images/Akshara.jpg',
    liveUrl: 'https://akshara-three.vercel.app/',
    githubUrl: 'https://github.com/rahulachari/Akshara',
    previewMode: 'image',
  },
  {
    id: 'rovera',
    index: '02',
    name: 'ROVERA',
    year: '2026',
    category: 'Fleet Telemetry & Mobility Web System',
    tags: ['Brand Website', 'Command UI', 'Design System'],
    clientType: 'Autonomous Mobility & Field Logistics',
    headline: 'A high-trust web presence and live fleet telemetry system built for clarity under pressure',
    summary:
      'Commercial brand website and real-time fleet command interface engineered to communicate operational reliability to enterprise buyers while giving dispatchers zero-clutter telemetry.',
    challenge:
      'Deep-tech mobility platforms often fail twice: marketing pages feel overly technical for decision-makers, while operational dashboards bury critical alerts inside dense tables.',
    approach:
      'Paired a crisp editorial web narrative with a modular, token-driven telemetry preview—surfacing route health, active fleet ratios, and SLA readiness at a glance.',
    deliverables: [
      'Commercial studio-grade landing architecture & narrative',
      'Interactive fleet status & route-health UI system',
      'Responsive grid calibrated for command monitors to mobile',
      'Motion choreography & enterprise demo booking flow',
    ],
    stack: ['React', 'TypeScript', 'Canvas Telemetry', 'Design Tokens', 'Motion System'],
    metrics: [
      { value: '99.94%', label: 'Telemetry uptime' },
      { value: '<60s', label: 'Executive product clarity' },
    ],
    previewMode: 'rovera-ui',
  },
  {
    id: 'gscms',
    index: '03',
    name: 'GSCMS',
    year: '2025',
    category: 'Multi-Warehouse ERP & Supply UI',
    tags: ['Enterprise UI', 'ERP Architecture', 'Real-Time Sync'],
    clientType: 'Multi-Warehouse Supply Chain Operators',
    headline: 'Enterprise multi-warehouse inventory & logistics clarity without the legacy ERP bloat',
    summary:
      'Unified multi-warehouse inventory, dispatch, and logistics management web application engineered for real-time stock accuracy and effortless daily operator workflows.',
    challenge:
      'Warehouse teams were juggling disconnected spreadsheets and rigid legacy screens, leading to stock discrepancies, delayed purchase approvals, and slow onboarding.',
    approach:
      'Rebuilt the information hierarchy around task frequency—clean tabular numerals, scannable stock thresholds, role-aware views, and instant search across warehouse locations.',
    deliverables: [
      'Full web application UI & design language',
      'Multi-warehouse stock transfer & audit modules',
      'High-contrast tabular data patterns & keyboard shortcuts',
      'Production deployment & responsive tablet/desktop layouts',
    ],
    stack: ['React', 'ERP State Engine', 'Real-Time Sync', 'Tabular UI', 'Vercel'],
    metrics: [
      { value: 'Multi-Hub', label: 'Unified stock sync' },
      { value: 'Zero', label: 'Spreadsheet handoff' },
    ],
    image: '/images/GSCMS.jpg',
    liveUrl: 'https://gscms.vercel.app/',
    githubUrl: 'https://github.com/rahulachari/GSCMS',
    previewMode: 'image',
  },
  {
    id: 'voiceos',
    index: '04',
    name: 'VOICEOS (MAXI)',
    year: '2026',
    category: 'Autonomous Voice AI Interface',
    tags: ['AI Product UI', 'Voice Agent', 'Tool Execution'],
    clientType: 'AI Automation & Conversational Ops',
    headline: 'Low-latency autonomous voice AI orchestration wrapped in a calm, legible web interface',
    summary:
      'Autonomous voice AI agent and web orchestration workspace combining real-time speech turn-taking, live tool execution logs, and human-in-the-loop control.',
    challenge:
      'Voice AI tools often feel like black boxes to business teams—making it hard to trust automated calls, inspect tool actions, or intervene cleanly.',
    approach:
      'Crafted a transparent conversational workspace showing real-time intent states, latency telemetry, and structured action cards so operators immediately see what MAXI heard and executed.',
    deliverables: [
      'Real-time voice state & waveform feedback system',
      'Structured tool-call audit cards & latency readouts',
      'Accessible controls & keyboard-first operator UX',
      'End-to-end agent integration & open-source architecture',
    ],
    stack: ['Voice AI', 'Streaming Audio', 'Autonomous Tool Calls', 'TypeScript', 'Web UI'],
    metrics: [
      { value: 'Low-Latency', label: 'Conversational loop' },
      { value: 'Tool-Ready', label: 'Auditable execution' },
    ],
    image: '/images/VoiceOS.jpg',
    githubUrl: 'https://github.com/rahulachari/MAXI_VOICE-AGENT',
    previewMode: 'image',
  },
];

export const RIGHT_RAIL_HIGHLIGHTS = [
  {
    id: 'tile-portfolio',
    title: 'Full Engineering Archive',
    kicker: '10+ Shipped Apps',
    href: SITE_INFO.portfolioUrl,
    subtitle: 'rahulachari-portfolio.vercel.app',
  },
  {
    id: 'tile-design',
    title: 'Design System Tokens',
    kicker: 'Zero Magic Values',
    href: '#services',
    subtitle: 'Typography, grids, motion & accessibility',
  },
  {
    id: 'tile-speed',
    title: '2–3 Week Launch Sprints',
    kicker: 'Production React',
    href: '#faq',
    subtitle: 'From positioning & UI to Vercel deploy',
  },
  {
    id: 'tile-ai',
    title: 'AI & Interactive Craft',
    kicker: 'Canvas · WebGL · Voice',
    href: '#approach',
    subtitle: 'Built to convert & delight',
  },
];

export const SERVICES_STAMPS: ServiceCardItem[] = [
  {
    number: '01',
    slug: 'business-websites',
    title: 'Business Websites',
    kicker: '2–3 Weeks · Fixed Sprint',
    timeline: '2–3 Weeks',
    summary:
      'Flagship company and studio websites engineered from scratch to explain your value clearly in seconds and turn visitors into booked discovery calls.',
    deliverables: [
      'Messaging hierarchy & conversion copywriting',
      'Editorial typography & responsive design across every viewport',
      'Interactive scroll choreography & tactile micro-states',
      'Technical SEO, OpenGraph, analytics & Vercel deployment',
    ],
    idealFor: 'Founders, agencies & B2B teams launching or repositioning',
    palette: 'blue',
  },
  {
    number: '02',
    slug: 'interactive-motion',
    title: 'Interactive & Motion',
    kicker: '2–4 Weeks · Craft System',
    timeline: '2–4 Weeks',
    summary:
      'Procedural canvas visuals, stepped dithering shaders, scroll-linked reveals, and reusable UI token systems that give brands unmistakable craft.',
    deliverables: [
      'Custom procedural canvas / WebGL hero & footer scenes',
      'Physics-tuned hover cards & kinetic word reveals',
      'Keyboard navigation, ARIA & reduced-motion parity',
      'Clean design token architecture & documentation',
    ],
    idealFor: 'Design-led startups standing out in crowded markets',
    palette: 'ink',
  },
  {
    number: '03',
    slug: 'saas-product-ui',
    title: 'SaaS & ERP Product UI',
    kicker: '4–6 Weeks · Milestone Scope',
    timeline: '4–6 Weeks',
    summary:
      'Complex platforms—proven on Akshara, ROVERA, and GSCMS—distilled into fast, scannable web apps operators actually enjoy using.',
    deliverables: [
      'Information architecture & multi-role user flows',
      'GIS maps, telemetry views & tabular data grids',
      'Production React + TypeScript component library',
      'Empty, loading, error & responsive edge-case states',
    ],
    idealFor: 'SaaS founders, logistics platforms & enterprise builders',
    palette: 'mint',
  },
  {
    number: '04',
    slug: 'ai-voice-interfaces',
    title: 'AI & Voice Interfaces',
    kicker: '3–5 Weeks · AI Product',
    timeline: '3–5 Weeks',
    summary:
      'Transparent, low-latency interfaces for AI agents, voice assistants, and automated customer workflows—like VOICEOS (MAXI).',
    deliverables: [
      'Conversational & voice agent web frontends',
      'Streaming responses & structured tool-call audit cards',
      'Lead qualification & smart assistant embeds',
      'End-to-end API integration & latency polish',
    ],
    idealFor: 'AI teams turning raw models into shippable products',
    palette: 'sand',
  },
];

export const PROCESS_AND_FAQ: FaqItem[] = [
  {
    question: 'What is included when hiring you to design and build a business website?',
    answer:
      'Every build covers positioning & page structure, custom visual design & typography, responsive engineering across mobile, tablet, and desktop, interactive motion, SEO metadata, performance tuning, and full source-code ownership on your domain.',
  },
  {
    question: 'How do Akshara, ROVERA, GSCMS, and VOICEOS (MAXI) translate to client work?',
    answer:
      'Together they cover the full spectrum of modern web design and engineering: high-trust commercial storytelling, geospatial data UI (Akshara), real-time telemetry systems (ROVERA), clean B2B dashboards (GSCMS), and low-latency AI interfaces (VOICEOS).',
  },
  {
    question: 'What is your typical timeline and engagement model?',
    answer:
      'A Brand & Website Sprint takes 2–3 weeks (fixed scope). Full Web App & SaaS Product UI builds run 4–6 weeks by milestone, and ongoing Studio Partner retainers work month-to-month for continuous launches.',
  },
  {
    question: 'Do you design in Figma or build directly in code?',
    answer:
      'Both—visual architecture happens rapidly in tokenized React & TypeScript so every scroll curve, hover state, and responsive breakpoint is verified live in the browser rather than guessing in static mockups.',
  },
  {
    question: 'Where can I view Rahul Achari’s broader portfolio?',
    answer:
      'Visit rahulachari-portfolio.vercel.app for the full archive of 10+ shipped AI, healthcare, real-estate, and developer-tool applications alongside GitHub repositories.',
  },
];

export const FOOTER_ZONES = [
  { city: 'Chittoor', country: 'IN', tz: 'Asia/Kolkata' },
  { city: 'Bangalore', country: 'IN', tz: 'Asia/Kolkata', here: true },
  { city: 'San Francisco', country: 'US', tz: 'America/Los_Angeles' },
];
