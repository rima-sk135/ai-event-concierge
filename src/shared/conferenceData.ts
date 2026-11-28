export type Track =
  | 'Agentic AI'
  | 'Digital Public Infrastructure & UPI'
  | 'RegTech & DPDP'
  | 'Cybersecurity';

export const CONFERENCE_TRACKS: readonly Track[] = [
  'Agentic AI',
  'Digital Public Infrastructure & UPI',
  'RegTech & DPDP',
  'Cybersecurity',
] as const;

export interface ConferenceSession {
  id: string;
  title: string;
  track: string;
  day: 1 | 2;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM (24h IST)
  endTime: string; // HH:MM (24h IST)
  room: string;
  speaker: string;
  speakerRole: string;
  speakerBio: string;
  abstract: string;
}

export interface RetrievedSession extends ConferenceSession {
  rank: number;
  similarityScore: number; // 0 to 1 cosine similarity
  includedInItinerary: boolean;
  skipReason?: string;
}

export interface ItineraryItem {
  sessionId: string;
  day: 1 | 2;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  track: string;
  room: string;
  speaker: string;
  speakerRole: string;
  similarityScore: number;
  rationale: string;
}

export interface NetworkingMatch {
  speaker: string;
  speakerRole: string;
  sessionId: string;
  sessionTitle: string;
  meetingWindow: string;
  room: string;
  whyConnect: string;
  introMessage: string;
}

export interface ConciergeResponse {
  query: string;
  retrievedSessions: RetrievedSession[];
  itinerary: ItineraryItem[];
  networkingMatches: NetworkingMatch[];
  summary: string;
  pipelineStats: {
    embeddingModel: string;
    generatorModel: string;
    totalIndexedSessions: number;
    retrievedCount: number;
    scheduledCount: number;
    conflictsResolved: number;
    zeroConflictsVerified: boolean;
  };
}

export const DEFAULT_CONFERENCE_META = {
  name: 'FinStack India & Digital Summit 2026',
  venue: 'Jio World Convention Centre, Mumbai',
  day1Date: '2026-11-18',
  day2Date: '2026-11-19',
  timezone: 'Asia/Kolkata',
};

export const BUILT_IN_SESSIONS: ConferenceSession[] = [
  // DAY 1 — 2026-11-18
  {
    id: 'S01',
    title: 'UPI 3.0 & Conversational Autonomous Payments at National Scale',
    track: 'Digital Public Infrastructure & UPI',
    day: 1,
    date: '2026-11-18',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Jio Plenary Hall A',
    speaker: 'Arvind Subramanian',
    speakerRole: 'VP Architecture, NPCI Next-Gen Rails',
    speakerBio:
      'Leads protocol architecture for high-throughput UPI switches, UPI Lite X offline settlement, and delegated agentic mandates across 400M+ active monthly users.',
    abstract:
      'Architectural blueprint for handling 20 billion monthly UPI transactions with sub-120ms tail latency, delegated payment mandates for autonomous consumer assistants, and resilient active-active multi-region clearing.',
  },
  {
    id: 'S02',
    title: 'Multi-Agent Underwriting for MSME Cash-Flow Credit on OCEN',
    track: 'Agentic AI',
    day: 1,
    date: '2026-11-18',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Agentic Systems Lab',
    speaker: 'Meera Krishnamurthy',
    speakerRole: 'Chief AI Officer, Sahayata Capital',
    speakerBio:
      'Former applied research lead building explainable credit orchestration agents over GSTN, Account Aggregator feeds, and OCEN lender APIs for Tier-2 and Tier-3 merchants.',
    abstract:
      'How specialized planner, verification, and cash-flow reconciliation agents collaborate over Account Aggregator telemetry to underwrite sachet loans in under 90 seconds with full auditability.',
  },
  {
    id: 'S03',
    title: 'Operationalizing DPDP Rules: Consent Managers in High-Velocity Banking',
    track: 'RegTech & DPDP',
    day: 1,
    date: '2026-11-18',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Policy & DPDP Studio',
    speaker: 'Rohan Deshmukh',
    speakerRole: 'General Counsel & Chief Privacy Officer, FinVault India',
    speakerBio:
      'Advises scheduled commercial banks and payment aggregators on RBI digital lending guidelines, DPDP Act fiduciary obligations, and cross-border data localization.',
    abstract:
      'Practical engineering patterns for itemised consent artefacts, automated erasure propagation across data lakes, and 72-hour breach telemetry under India’s Digital Personal Data Protection framework.',
  },
  {
    id: 'S04',
    title: 'Real-Time Mule Account Detection Using Graph Neural Agents',
    track: 'Cybersecurity',
    day: 1,
    date: '2026-11-18',
    startTime: '10:30',
    endTime: '11:15',
    room: 'Cyber Defense Pavilion',
    speaker: 'Kavita Nair',
    speakerRole: 'Head of Fraud Intelligence, BharatPay',
    speakerBio:
      'Built real-time velocity graph pipelines blocking ₹1,400 Cr+ in unauthorized UPI and IMPS mule hops across 18 partner issuer banks.',
    abstract:
      'Combining streaming bipartite transaction graphs with autonomous triage agents to flag layered mule networks within 45 milliseconds before settlement finality.',
  },
  {
    id: 'S05',
    title: 'Deterministic Guardrails for Agentic Treasury & Lending Workflows',
    track: 'Agentic AI',
    day: 1,
    date: '2026-11-18',
    startTime: '10:30',
    endTime: '11:15',
    room: 'Agentic Systems Lab',
    speaker: 'Siddharth Menon',
    speakerRole: 'Principal Engineer, NitiFlow AI',
    speakerBio:
      'Designs policy-as-code sandboxes and formal tool-call verification layers for regulated financial institutions deploying LLM-driven agents in production.',
    abstract:
      'Preventing hallucinated tool invocations in production fintech agents using typed capability tokens, human-in-the-loop escalation thresholds, and immutable replay logs.',
  },
  {
    id: 'S06',
    title: 'Account Aggregator 2.0: Interoperable Wealth, Insurance & Pension Flows',
    track: 'Digital Public Infrastructure & UPI',
    day: 1,
    date: '2026-11-18',
    startTime: '10:30',
    endTime: '11:15',
    room: 'UPI & DPI Theatre',
    speaker: 'Ananya Chatterjee',
    speakerRole: 'Co-Founder, SetuBridge DPI',
    speakerBio:
      'Pioneered Sahamati ecosystem integrations connecting 110+ Financial Information Providers and fintech FIUs across banking, mutual funds, and GST.',
    abstract:
      'Expanding India’s consent-led data sharing layer beyond bank statements into real-time demat, EPFO, and insurance policy portfolios with standardized JSON schemas.',
  },
  {
    id: 'S07',
    title: 'RBI Master Directions on IT Governance & Third-Party Cloud Risk',
    track: 'RegTech & DPDP',
    day: 1,
    date: '2026-11-18',
    startTime: '11:30',
    endTime: '12:15',
    room: 'Policy & DPDP Studio',
    speaker: 'Vikramaditya Joshi',
    speakerRole: 'SVP Regulatory Engineering, IndusCore Bank',
    speakerBio:
      'Leads continuous compliance automation, CERT-In audit readiness, and sovereign cloud exit-strategy drills for a top-5 private sector Indian bank.',
    abstract:
      'Translating RBI IT Governance and Outsourcing Master Directions into automated Terraform policy checks, vendor concentration telemetry, and zero-downtime DR drills.',
  },
  {
    id: 'S08',
    title: 'ONDC Financial Services: Unbundling Credit & Micro-Insurance at Checkout',
    track: 'Digital Public Infrastructure & UPI',
    day: 1,
    date: '2026-11-18',
    startTime: '11:30',
    endTime: '12:15',
    room: 'UPI & DPI Theatre',
    speaker: 'Priya Venkatesh',
    speakerRole: 'Director of Network Protocol, OpenCommerce India',
    speakerBio:
      'Architects Beckn protocol extensions for sachet insurance, invoice discounting, and hyperlocal merchant credit on the ONDC network.',
    abstract:
      'Live walkthrough of Beckn-compliant discovery, KYC handshakes, and asynchronous settlement reconciliation between buyer apps, lender gateways, and underwriting engines.',
  },
  {
    id: 'S09',
    title: 'Voice-First Vernacular Banking Agents in 14 Indic Languages',
    track: 'Agentic AI',
    day: 1,
    date: '2026-11-18',
    startTime: '11:30',
    endTime: '12:15',
    room: 'Jio Plenary Hall A',
    speaker: 'Dr. Harish Kulkarni',
    speakerRole: 'Research Director, BhashaFin Labs',
    speakerBio:
      'Built low-latency code-mixed ASR and conversational banking agents serving 18M rural and semi-urban customers across Hinglish, Tamil, Marathi, and Bengali.',
    abstract:
      'Handling noisy acoustics, code-switching, and strict banking confirmation flows for vernacular voice agents without sacrificing latency or regulatory disclosures.',
  },
  {
    id: 'S10',
    title: 'Post-Quantum Cryptography Readiness for Core Banking & Card Switches',
    track: 'Cybersecurity',
    day: 1,
    date: '2026-11-18',
    startTime: '14:00',
    endTime: '14:45',
    room: 'Cyber Defense Pavilion',
    speaker: 'Lt. Col. (Retd.) Rajeshwar Rao',
    speakerRole: 'CISO, Sovereign Clearing Corp',
    speakerBio:
      '20 years securing national payment switches, HSM key ceremonies, and critical financial infrastructure against state-grade cryptographic threats.',
    abstract:
      'Cryptographic inventory discovery, hybrid ML-KEM key exchange migration paths, and HSM firmware lifecycle planning for Indian payment processors.',
  },
  {
    id: 'S11',
    title: 'Automated Data Discovery & PII Lineage for DPDP Compliance',
    track: 'RegTech & DPDP',
    day: 1,
    date: '2026-11-18',
    startTime: '14:00',
    endTime: '14:45',
    room: 'Policy & DPDP Studio',
    speaker: 'Neha Agarwal',
    speakerRole: 'VP Data Governance, CredencePay',
    speakerBio:
      'Scaled petabyte-level PII classification, tokenization vaults, and purpose-limitation enforcement across 200+ microservices in high-growth Indian fintech.',
    abstract:
      'How to continuously map Aadhaar tokens, PAN references, and bank account metadata across Kafka streams, Snowflake warehouses, and third-party SaaS webhooks.',
  },
  {
    id: 'S12',
    title: 'Agentic SOC: Autonomous Incident Response Under CERT-In 6-Hour Mandates',
    track: 'Cybersecurity',
    day: 1,
    date: '2026-11-18',
    startTime: '15:00',
    endTime: '15:45',
    room: 'Cyber Defense Pavilion',
    speaker: 'Tarun Malhotra',
    speakerRole: 'Founder & CTO, KavachOps',
    speakerBio:
      'Former red-team lead building AI-assisted threat hunting and automated CERT-In compliance dossier generation for regulated Indian fintechs.',
    abstract:
      'Deploying investigation agents that correlate SIEM alerts, Kubernetes audit logs, and cloud IAM anomalies to contain lateral movement and draft CERT-In filings in under 45 minutes.',
  },
  {
    id: 'S13',
    title: 'Cross-Border UPI Corridors: Singapore, UAE & Instant FX Settlement',
    track: 'Digital Public Infrastructure & UPI',
    day: 1,
    date: '2026-11-18',
    startTime: '15:00',
    endTime: '15:45',
    room: 'Jio Plenary Hall A',
    speaker: 'Devika Sen',
    speakerRole: 'Head of Global Corridors, RupeeLink International',
    speakerBio:
      'Led bilateral fast-payment linkage integrations connecting UPI with PayNow and Nexus-style multilateral liquidity pools across ASEAN and GCC.',
    abstract:
      'Deep dive into ISO 20022 message translation, real-time FX liquidity quoting, and sanctions screening for sub-5-second cross-border merchant and remittance payments.',
  },
  {
    id: 'S14',
    title: 'Evaluating RAG & Agentic Copilots for Wealth Advisory Accuracy',
    track: 'Agentic AI',
    day: 1,
    date: '2026-11-18',
    startTime: '16:00',
    endTime: '16:45',
    room: 'Agentic Systems Lab',
    speaker: 'Rituja Patwardhan',
    speakerRole: 'Head of AI Evaluation, DhanSetu Wealth',
    speakerBio:
      'Specializes in SEBI-compliant retrieval-augmented generation, citation grounding, and hallucination regression testing for retail advisory copilots.',
    abstract:
      'Building golden evaluation suites, retrieval precision benchmarks, and automated suitability checks before shipping SEBI-regulated financial research agents.',
  },

  // DAY 2 — 2026-11-19
  {
    id: 'S15',
    title: 'e-RUPI Programmable Purpose-Bound Money & CBDC Wholesale Pilots',
    track: 'Digital Public Infrastructure & UPI',
    day: 2,
    date: '2026-11-19',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Jio Plenary Hall A',
    speaker: 'Dr. Sanjay Bhatia',
    speakerRole: 'Distinguished Fellow, Bharat DPI Institute',
    speakerBio:
      'Advised central banking teams and state treasury platforms on offline CBDC wallets, programmable agri-subsidy vouchers, and tokenised interbank settlement.',
    abstract:
      'Architecting offline-capable Digital Rupee wallets, smart-contract expiry rules for DBT subsidies, and interoperability between CBDC rails and existing UPI QR infrastructure.',
  },
  {
    id: 'S16',
    title: 'Prompt Injection, Tool Poisoning & AI Red-Teaming in Banking Apps',
    track: 'Cybersecurity',
    day: 2,
    date: '2026-11-19',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Cyber Defense Pavilion',
    speaker: 'Zoya Khan',
    speakerRole: 'Principal AI Security Architect, RakshaAI',
    speakerBio:
      'Discovered critical indirect prompt injection vectors in enterprise RAG pipelines and leads adversarial red-team engagements for Tier-1 Indian banks.',
    abstract:
      'Live attack demonstrations against customer-support and loan-ops agents—covering indirect RAG poisoning, cross-tenant vector leakage, and layered runtime defenses.',
  },
  {
    id: 'S17',
    title: 'DPDP Act Meets Agentic Memory: Right to Erasure in Vector Databases',
    track: 'RegTech & DPDP',
    day: 2,
    date: '2026-11-19',
    startTime: '09:30',
    endTime: '10:15',
    room: 'Policy & DPDP Studio',
    speaker: 'Aditi Sharma',
    speakerRole: 'Staff Privacy Engineer, VaultGrid',
    speakerBio:
      'Architects cryptographic tenant isolation, PII-free embeddings, and verifiable deletion pipelines for enterprise RAG systems under DPDP and GDPR.',
    abstract:
      'How to structure vector indexes, metadata filters, and episodic agent memory so customer erasure requests purge derived embeddings deterministically without full re-indexing.',
  },
  {
    id: 'S18',
    title: 'Zero-Trust API Security for Open Banking & Payment Aggregator Gateways',
    track: 'Cybersecurity',
    day: 2,
    date: '2026-11-19',
    startTime: '10:30',
    endTime: '11:15',
    room: 'Cyber Defense Pavilion',
    speaker: 'Nikhil Bhardwaj',
    speakerRole: 'VP Platform Security, RazorScale',
    speakerBio:
      'Secures 50,000+ RPS payment gateway traffic with mTLS, FAPI 2.0 token binding, and automated BOLA/IDOR runtime protection.',
    abstract:
      'Hardening public fintech APIs against credential stuffing, broken object-level authorization, and replay attacks while keeping checkout p99 latency under 30ms.',
  },
  {
    id: 'S19',
    title: 'Autonomous Reconciliation & Dispute Resolution Agents for UPI Merchants',
    track: 'Agentic AI',
    day: 2,
    date: '2026-11-19',
    startTime: '10:30',
    endTime: '11:15',
    room: 'Agentic Systems Lab',
    speaker: 'Karthik Srinivasan',
    speakerRole: 'VP Engineering, FinOps Automate',
    speakerBio:
      'Previously scaled settlement engines at two unicorn payment gateways; now builds autonomous exception-handling agents for NPCI UDIR chargebacks.',
    abstract:
      'Automating T+1 settlement break investigation, NPCI UDIR dispute evidence assembly, and multi-PSP ledger matching with deterministic state machines and LLM reasoning.',
  },
  {
    id: 'S20',
    title: 'Continuous RegTech: Mapping RBI & SEBI Circulars to Live Code Policies',
    track: 'RegTech & DPDP',
    day: 2,
    date: '2026-11-19',
    startTime: '10:30',
    endTime: '11:15',
    room: 'Policy & DPDP Studio',
    speaker: 'Shruti Gokhale',
    speakerRole: 'CEO, VidhiTech Compliance',
    speakerBio:
      'Built regulatory change-intelligence pipelines used by 65+ NBFCs and payment aggregators to map RBI, SEBI, and NPCI circulars to engineering controls.',
    abstract:
      'Using structured regulatory knowledge graphs and automated obligation diffing to turn 80-page RBI circulars into testable Jira controls and OPA policies within 48 hours.',
  },
  {
    id: 'S21',
    title: 'Unified Lending Interface (ULI): Scaling Frictionless Agri & MSME Credit',
    track: 'Digital Public Infrastructure & UPI',
    day: 2,
    date: '2026-11-19',
    startTime: '11:30',
    endTime: '12:15',
    room: 'UPI & DPI Theatre',
    speaker: 'Prashant Verma',
    speakerRole: 'Head of Digital Credit Infrastructure, GrameenFin',
    speakerBio:
      'Leads integrations with state land-record registries, milk federation data, and ULI standardized APIs to disburse collateral-free rural enterprise loans.',
    abstract:
      'Connecting plug-and-play state land records, satellite crop telemetry, and e-KYC into ULI workflows that compress rural loan turnaround from 14 days to 18 minutes.',
  },
  {
    id: 'S22',
    title: 'Deepfake Voice & Biometric Spoofing Defense for Video KYC (V-CIP)',
    track: 'Cybersecurity',
    day: 2,
    date: '2026-11-19',
    startTime: '14:00',
    endTime: '14:45',
    room: 'Cyber Defense Pavilion',
    speaker: 'Dr. Ishaan Mukherjee',
    speakerRole: 'Chief Scientist, SatyaID Biometrics',
    speakerBio:
      'Pioneered liveness detection and real-time audio-visual injection defense deployed across 90M+ RBI-compliant Video KYC onboarding sessions.',
    abstract:
      'Detecting virtual camera injection, generative face-swap artifacts, and synthetic voice cloning during RBI V-CIP onboarding without degrading conversion on budget Android devices.',
  },
  {
    id: 'S23',
    title: 'DigiLocker & Verifiable Credentials for Instant Cross-Border Onboarding',
    track: 'Digital Public Infrastructure & UPI',
    day: 2,
    date: '2026-11-19',
    startTime: '14:00',
    endTime: '14:45',
    room: 'UPI & DPI Theatre',
    speaker: 'Pooja Nambiar',
    speakerRole: 'VP Identity Products, TrustStack India',
    speakerBio:
      'Specializes in W3C Verifiable Credentials, DigiLocker issuer ecosystems, and privacy-preserving zero-knowledge age and income proofs.',
    abstract:
      'Moving beyond PDF document uploads to cryptographically signed DigiLocker credentials and selective-disclosure proofs for NRI banking and global fintech KYC.',
  },
  {
    id: 'S24',
    title: 'DPDP Children’s Data & Verifiable Parental Consent in Consumer Fintech',
    track: 'RegTech & DPDP',
    day: 2,
    date: '2026-11-19',
    startTime: '15:00',
    endTime: '15:45',
    room: 'Policy & DPDP Studio',
    speaker: 'Anirudh Kapadia',
    speakerRole: 'Partner, FinPolicy Advisory',
    speakerBio:
      'Advises teen-banking apps, ed-fintech platforms, and consumer wallets on DPDP Section 9 age-gating, DigiLocker token verification, and zero-tracking analytics.',
    abstract:
      'Designing friction-minimal verifiable age tokens via DigiLocker without collecting raw government IDs, while disabling behavioral profiling for minor accounts.',
  },
  {
    id: 'S25',
    title: 'Building Sovereign Multi-Agent Financial Stacks on Open-Weight Models',
    track: 'Agentic AI',
    day: 2,
    date: '2026-11-19',
    startTime: '15:00',
    endTime: '15:45',
    room: 'Jio Plenary Hall A',
    speaker: 'Raghavendra Hegde',
    speakerRole: 'VP AI Infrastructure, SovereignCloud India',
    speakerBio:
      'Architects VPC-isolated inference clusters, speculative decoding pipelines, and quantized Indic-tuned financial agents running inside Indian data centers.',
    abstract:
      'Cost, latency, and data-residency trade-offs when hosting multi-agent orchestration inside Indian sovereign regions with strict RBI data-localization guarantees.',
  },
];

export function timeToMinutes(hhmm: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return -1;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h < 0 || h > 23 || m < 0 || m > 59) return -1;
  return h * 60 + m;
}

export function sessionsOverlap(a: { day: number; startTime: string; endTime: string }, b: { day: number; startTime: string; endTime: string }): boolean {
  if (a.day !== b.day) return false;
  const aStart = timeToMinutes(a.startTime);
  const aEnd = timeToMinutes(a.endTime);
  const bStart = timeToMinutes(b.startTime);
  const bEnd = timeToMinutes(b.endTime);
  if (aStart < 0 || aEnd < 0 || bStart < 0 || bEnd < 0) return false;
  return aStart < bEnd && bStart < aEnd;
}

function cleanString(value: unknown, maxLen: number, fallback = ''): string {
  if (typeof value !== 'string') return fallback;
  return value.trim().slice(0, maxLen);
}

export function normalizeAndValidateSessions(rawInput: unknown): {
  valid: boolean;
  sessions: ConferenceSession[];
  error?: string;
} {
  let candidateList: unknown[] | null = null;
  if (Array.isArray(rawInput)) {
    candidateList = rawInput;
  } else if (rawInput && typeof rawInput === 'object' && Array.isArray((rawInput as Record<string, unknown>).sessions)) {
    candidateList = (rawInput as Record<string, unknown>).sessions as unknown[];
  }

  if (!candidateList) {
    return {
      valid: false,
      sessions: [],
      error: 'JSON must be an array of session objects or an object containing a "sessions" array.',
    };
  }

  if (candidateList.length === 0) {
    return { valid: false, sessions: [], error: 'Schedule JSON cannot be empty.' };
  }

  if (candidateList.length > 200) {
    return { valid: false, sessions: [], error: 'Maximum 200 sessions supported per schedule upload.' };
  }

  const normalized: ConferenceSession[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < candidateList.length; i++) {
    const item = candidateList[i];
    if (!item || typeof item !== 'object') {
      return { valid: false, sessions: [], error: `Session at index ${i} is not a valid object.` };
    }
    const obj = item as Record<string, unknown>;

    const title = cleanString(obj.title, 200);
    if (!title) {
      return { valid: false, sessions: [], error: `Session at index ${i} is missing a valid "title".` };
    }

    const rawDay = Number(obj.day);
    const day: 1 | 2 = rawDay === 2 ? 2 : 1;

    const startTime = cleanString(obj.startTime, 10, '09:30');
    const endTime = cleanString(obj.endTime, 10, '10:15');
    const startMins = timeToMinutes(startTime);
    const endMins = timeToMinutes(endTime);
    if (startMins < 0 || endMins < 0 || endMins <= startMins) {
      return {
        valid: false,
        sessions: [],
        error: `Session "${title}" has invalid startTime/endTime (expected HH:MM 24-hour format with endTime after startTime).`,
      };
    }

    let id = cleanString(obj.id, 40) || `C${String(i + 1).padStart(2, '0')}`;
    if (seenIds.has(id)) {
      id = `${id}-${i + 1}`;
    }
    seenIds.add(id);

    const defaultDate = day === 1 ? DEFAULT_CONFERENCE_META.day1Date : DEFAULT_CONFERENCE_META.day2Date;
    const rawDate = cleanString(obj.date, 20);
    const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : defaultDate;

    normalized.push({
      id,
      title,
      track: cleanString(obj.track, 80, 'General Track'),
      day,
      date,
      startTime,
      endTime,
      room: cleanString(obj.room, 100, 'Main Hall'),
      speaker: cleanString(obj.speaker, 120, 'Featured Speaker'),
      speakerRole: cleanString(obj.speakerRole ?? obj.role ?? obj.organization, 140, 'Conference Speaker'),
      speakerBio: cleanString(obj.speakerBio ?? obj.bio, 600, 'Industry practitioner and conference speaker.'),
      abstract: cleanString(obj.abstract ?? obj.description, 1000, title),
    });
  }

  return { valid: true, sessions: normalized };
}
