import { sharedIdentity } from "./shared-identity";

export const site = {
  ...sharedIdentity,
  role: "Independent AI systems engineer",
  title: "AI Systems Engineer | Rust, WASM, WebGPU",
  region: "United States",
  url: "https://donaldfilimon.github.io/",
  domain: "https://donaldfilimon.com",
  x: "https://x.com/underswitch",
  orgDonaldCompany: "https://github.com/donald-company",
  orgXfoss: "https://github.com/XFOSS",
  quesar: "https://quesar.cloud",
  description:
    "Donald Filimon is an independent AI systems engineer in Florida building local-first AI runtimes, provenance-aware memory, and native interfaces in Rust.",
  lede: "I turn technically difficult ideas into systems people can inspect, operate, and trust. That means architecture and implementation together, with provenance attached and claims bounded by evidence.",
  stack: ["Rust", "Swift", "TypeScript", "Python", "LLVM / MLIR"],
  specialties: [
    "Rust",
    "Swift",
    "TypeScript",
    "Python",
    "LLVM / MLIR",
    "WebGPU",
    "WASM",
    "Local-first",
    "Provenance",
    "On-device",
  ],
  contactPrompt:
    "Tell me what you are building, what has to be true for it to ship, and where it is stuck.",
} as const;

export const nav = [
  { href: "/#work", label: "Work" },
  { href: "/#index", label: "Index" },
  { href: "/#services", label: "Services" },
  { href: "/#practice", label: "Practice" },
  { href: "/#contact", label: "Contact" },
] as const;

export type ProjectKind = "runtime" | "native" | "product" | "lab";

export type Project = {
  id: string;
  name: string;
  kind: ProjectKind;
  stack: string;
  summary: string;
  href?: string;
  docs?: string;
  public: boolean;
  featured: boolean;
};

export const projects: Project[] = [
  {
    id: "abi",
    name: "ABI",
    kind: "runtime",
    stack: "Rust nightly",
    summary:
      "Rust runtime for local AI orchestration: model access, scheduling, tools, memory, and plugins.",
    href: "https://github.com/donaldfilimon/abi",
    docs: "https://donaldfilimon.github.io/abi/",
    public: true,
    featured: true,
  },
  {
    id: "wdbx",
    name: "WDBX",
    kind: "runtime",
    stack: "Rust",
    summary:
      "Provenance-aware episodic storage and retrieval, the memory layer beneath ABI.",
    href: "https://github.com/donaldfilimon/wdbx",
    public: true,
    featured: true,
  },
  {
    id: "abbey",
    name: "Abbey",
    kind: "runtime",
    stack: "Rust · CLI / TUI",
    summary:
      "Operator-controlled CLI and TUI for coordinating personas, skills, plugins, and agent backends.",
    href: "https://github.com/donaldfilimon/abbey",
    public: true,
    featured: true,
  },
  {
    id: "gama",
    name: "Gama",
    kind: "native",
    stack: "Swift",
    summary:
      "Declarative UI framework that drives one render tree across many platforms.",
    href: "https://github.com/donaldfilimon/gama",
    docs: "https://donaldfilimon.github.io/gama/",
    public: true,
    featured: true,
  },
  {
    id: "coreai",
    name: "CoreAI Assistant",
    kind: "native",
    stack: "SwiftUI · Foundation Models",
    summary:
      "On-device macOS coding assistant. Canonical home of the Swift Abbey stack after absorbing AbbeyCompanion. Private repository.",
    public: false,
    featured: false,
  },
  {
    id: "string",
    name: "String",
    kind: "native",
    stack: "SwiftUI · TextKit 2",
    summary:
      "Native macOS code editor built around window-scoped workspaces. Private repository.",
    public: false,
    featured: true,
  },
  {
    id: "mixed",
    name: "Mixed",
    kind: "native",
    stack: "visionOS · RealityKit",
    summary:
      "Mixed-immersive visualization of a manufacturing facility, AURORA-6. Private repository.",
    public: false,
    featured: true,
  },
  {
    id: "mlai",
    name: "MLAI",
    kind: "product",
    stack: "Bun · Next.js · Expo",
    summary:
      "Privacy-first Apple Silicon product work spanning a Bun and Next.js web surface with an Expo mobile companion.",
    href: "https://github.com/donaldfilimon/MLAI-CORPORATION-WWW",
    public: true,
    featured: false,
  },
  {
    id: "custom-perfections",
    name: "Custom Perfections",
    kind: "product",
    stack: "TypeScript · Stripe",
    summary:
      "Commerce experience for configurable custom printing and personalized gifts, with launch state kept deliberately private. Private repository.",
    public: false,
    featured: false,
  },
  {
    id: "hydrocycle",
    name: "HydroCycle",
    kind: "lab",
    stack: "Bun · FastAPI · Cantera",
    summary:
      "Evidence-gated hydrogen-combustion environment that keeps proposals, model limits, and validated runs apart.",
    href: "https://github.com/donaldfilimon/HydroCycle",
    docs: "https://donaldfilimon.github.io/HydroCycle/",
    public: true,
    featured: true,
  },
  {
    id: "cell-state",
    name: "Cell-State Adaptive Problem Solver",
    kind: "lab",
    stack: "Bun · WebGPU",
    summary:
      "Closed-loop adaptive solver lab with WebGPU simulation and reproducible scenarios.",
    href: "https://github.com/donaldfilimon/cell-state-adaptive-bun-validated",
    public: true,
    featured: true,
  },
  {
    id: "nabu",
    name: "nabu",
    kind: "product",
    stack: "SvelteKit · D1",
    summary:
      "Marketing and advertising product architecture built on SvelteKit and Cloudflare D1, with its canonical public source maintained by AmmouraMe.",
    href: "https://github.com/AmmouraMe/nabu",
    public: true,
    featured: false,
  },
  {
    id: "minecraft",
    name: "minecraft-server-open",
    kind: "lab",
    stack: "Rust",
    summary:
      "Minecraft Java protocol server plus a protocol client for a game-playing agent. Private repository.",
    public: false,
    featured: false,
  },
];

export const services = [
  {
    id: "ai-systems-architecture",
    number: "01",
    title: "AI Systems Architecture",
    summary:
      "Map the system before it is built: what runs where, what each tool may do, and what counts as evidence.",
    outputs: [
      "System and capability map",
      "Runtime and tool contracts",
      "Memory and evidence design",
      "Evaluation and governance gates",
    ],
  },
  {
    id: "applied-product-engineering",
    number: "02",
    title: "Applied Product Engineering",
    summary:
      "A working slice of the product, built to be handed off and run, with the architecture to grow past it.",
    outputs: [
      "Working product slice",
      "Cross-platform architecture",
      "Interaction and state model",
      "Production-oriented handoff",
    ],
  },
  {
    id: "evidence-led-hardening",
    number: "03",
    title: "Evidence-Led Hardening",
    summary:
      "List what the system claims, test whether each claim holds, and leave a record that shows it.",
    outputs: [
      "Claims and risk inventory",
      "Reproducible validation gates",
      "Failure-mode hardening",
      "Evidence-backed delivery record",
    ],
  },
] as const;

export const credibility = [
  "AI runtimes",
  "Developer frameworks",
  "Apple platforms",
  "Scientific workflows",
] as const;

export const practice = [
  {
    title: "Systems",
    body: "Architecture and implementation stay in one loop. Ownership is explicit, and tests back every claim.",
  },
  {
    title: "Memory",
    body: "Retrieval keeps a record’s origin, what followed it, and why it is trusted.",
  },
  {
    title: "Native",
    body: "Interfaces fit their platform. Local execution keeps private work private.",
  },
] as const;

export const links = [
  { href: `mailto:${site.email}`, label: site.email },
  { href: site.github, label: "github.com/donaldfilimon" },
  { href: site.linkedIn, label: "linkedin.com/in/donaldfilimon" },
  { href: site.x, label: "x.com/underswitch" },
  { href: site.orgDonaldCompany, label: "github.com/donald-company" },
  { href: site.orgXfoss, label: "github.com/XFOSS" },
  { href: site.quesar, label: "quesar.cloud" },
] as const;
