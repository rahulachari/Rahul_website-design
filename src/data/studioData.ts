export interface CaseStudyMetric {
  value: string;
  label: string;
}

export interface ProjectItem {
  id: 'rovera' | 'akshara' | 'gscms' | 'voiceos';
  index: string;
  name: string;
  year: string;
  category: string;
  tags: string[];
  headline: string;
  summary: string;
  metrics: CaseStudyMetric[];
  image: string;
  video?: string;
  liveUrl?: string;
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
  location: 'India',
  availability: 'Booking Q1/Q2 web & product sprints',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'rovera',
    index: '01',
    name: 'ROVERA',
    year: '2026',
    category: 'STTHIRA Developments · Luxury Plotted Sanctuary',
    tags: ['Brand Website', 'Real Estate', 'Editorial UI'],
    headline: 'Where luxury finds its address — premier plotted sanctuary in North Bangalore',
    summary:
      'Editorial real estate website for STTHIRA Developments built around institutional permanence, architectural restraint, and high-trust buyer enquiries.',
    metrics: [
      { value: 'North Bangalore', label: 'Premier plotted sanctuary' },
      { value: '2026', label: 'STTHIRA Developments' },
    ],
    image: '/images/Rovera.png',
    video: '/videos/rovera.mp4',
    liveUrl: 'https://stthira.vercel.app/developments/rovera',
  },
  {
    id: 'akshara',
    index: '02',
    name: 'Akshara',
    year: '2025–2026',
    category: 'Architectural Plotted Developments',
    tags: ['Web Platform', 'GIS Mapping', 'Conversion UX'],
    headline: 'Architectural plotted developments with interactive parcel discovery',
    summary:
      'GIS-powered plotted land intelligence platform combining interactive parcel boundary mapping, real-time availability, and structured buyer inquiry flows.',
    metrics: [
      { value: 'Live', label: 'Parcel status sync' },
      { value: '3×', label: 'Faster buyer shortlisting' },
    ],
    image: '/images/Akshara.jpg',
    video: '/videos/akshara.mp4',
    liveUrl: 'https://akshara-three.vercel.app/',
  },
  {
    id: 'gscms',
    index: '03',
    name: 'GSCMS',
    year: '2025',
    category: 'Multi-Warehouse ERP & Supply UI',
    tags: ['Enterprise UI', 'ERP Architecture', 'Real-Time Sync'],
    headline: 'Enterprise multi-warehouse inventory & logistics clarity without the legacy ERP bloat',
    summary:
      'Unified multi-warehouse inventory, dispatch, and logistics management web application engineered for real-time stock accuracy and effortless daily operator workflows.',
    metrics: [
      { value: 'Multi-Hub', label: 'Unified stock sync' },
      { value: 'Zero', label: 'Spreadsheet handoff' },
    ],
    image: '/images/GSCMS.jpg',
    liveUrl: 'https://gscms.vercel.app/',
  },
  {
    id: 'voiceos',
    index: '04',
    name: 'VOICEOS (MAXI)',
    year: '2026',
    category: 'Autonomous Voice AI Interface',
    tags: ['AI Product UI', 'Voice Agent', 'Tool Execution'],
    headline: 'Low-latency autonomous voice AI orchestration wrapped in a calm, legible web interface',
    summary:
      'Autonomous voice AI agent and web orchestration workspace combining real-time speech turn-taking, live tool execution logs, and human-in-the-loop control.',
    metrics: [
      { value: 'Low-Latency', label: 'Conversational loop' },
      { value: 'Tool-Ready', label: 'Auditable execution' },
    ],
    image: '/images/VoiceOS.jpg',
    // No links and no case study per request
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
    question: 'How do ROVERA, Akshara, GSCMS, and VOICEOS (MAXI) translate to client work?',
    answer:
      'Together they cover the full spectrum of modern web design and engineering: high-trust commercial storytelling (ROVERA), geospatial real-estate UI (Akshara), clean enterprise ERP dashboards (GSCMS), and low-latency AI interfaces (VOICEOS).',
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

export const FOOTER_ZONES: Array<{ city: string; country?: string; tz: string; here?: boolean }> = [
  { city: 'India', tz: 'Asia/Kolkata', here: true },
];
