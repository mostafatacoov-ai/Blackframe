export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  bio: string;
  expertise: string[];
  avatarIcon: string;
  featuredWork: string;
  linkedin?: string;
}

export const teamData: TeamMember[] = [
  {
    id: "alexander-wright",
    name: "Alexander Wright",
    role: "Founder & Chief Executive Officer",
    department: "Executive Leadership",
    bio: "With over 18 years driving commercial transformation at the intersection of international advertising, theatrical VFX, and cloud engineering, Alexander founded Black Frame to abolish the chaos of fragmented creative agencies. He designs the overarching strategic direction and enterprise growth algorithms for global brand partners.",
    expertise: ["Enterprise Strategy", "Commercial Architecture", "Executive Brand Guidance", "M&A & Scale"],
    avatarIcon: "💼",
    featuredWork: "Aura Luxury Fintech Ecosystem & Apex GT Hypercar Launch"
  },
  {
    id: "elena-rostova-dir",
    name: "Elena Rostova",
    role: "Executive Creative Director",
    department: "Creative & Brand Design",
    bio: "An internationally acclaimed creative director with 14 Cannes Lions and numerous D&AD Yellow Pencils. Elena oversees the aesthetic integrity, narrative cadence, and visual branding across all Black Frame divisions, ensuring every production leaves an unforgettable cultural imprint.",
    expertise: ["Art Direction", "Omnichannel Narrative Design", "Cinematic Campaign Direction", "Brand Identity"],
    avatarIcon: "🎨",
    featuredWork: "Chroma Athletics International Campaign"
  },
  {
    id: "darian-vance",
    name: "Darian Vance",
    role: "Chief Technology Officer & VP Supervisor",
    department: "Real-Time & Unreal Engine",
    bio: "A pioneer in real-time raytracing and virtual production, Darian previously engineered real-time lighting architectures for top AAA game studios before applying his knowledge to in-camera VFX LED volumes. He commands Black Frame's interactive experiences and Unreal Engine integrations.",
    expertise: ["Unreal Engine 5", "ICVFX LED Volumes", "Shader Architecture", "Pixel Streaming"],
    avatarIcon: "🎬",
    featuredWork: "Apex GT Hypercar Real-Time Configurator"
  },
  {
    id: "marcus-thorne",
    name: "Marcus Thorne",
    role: "Head of VFX & CGI Simulation",
    department: "Post Production & VFX",
    bio: "A master Houdini simulation artist and veteran visual effects supervisor with credits on block-buster scientific fiction sagas. Marcus leads our VFX compositing, physics destruction, and AI neural cleanup pipelines with uncompromising precision.",
    expertise: ["SideFX Houdini", "Volumetric Fluid Dynamics", "Deep Nuke Compositing", "On-Set Supervision"],
    avatarIcon: "☄️",
    featuredWork: "Nebula Horizon Deep Space IMAX Film VFX"
  },
  {
    id: "soraya-kadi",
    name: "Soraya Kadi",
    role: "VP of Cloud Engineering & Systems",
    department: "Web & Software Engineering",
    bio: "An architect of mission-critical cloud software and modular monolithic backends. Soraya directs our full-stack engineering guild, crafting ultra-fast Next.js client experiences backed by highly secure, ACID-compliant NestJS and PostgreSQL operating infrastructures.",
    expertise: ["Next.js & React Server Components", "NestJS & TypeScript Architecture", "PostgreSQL Optimization", "Cybersecurity & RBAC"],
    avatarIcon: "⚡",
    featuredWork: "Black Frame Proprietary Operating System & Aura Portal"
  },
  {
    id: "kenji-takahashi",
    name: "Kenji Takahashi",
    role: "Global Head of Event Production & Spatial Design",
    department: "Events & Live Spectacle",
    bio: "Renowned for engineering monumental architectural activations and holographic stages in Tokyo, London, and Dubai. Kenji combines meticulous run-of-show logistics with breathtaking kinetic lighting and spatial audio projection.",
    expertise: ["Architectural Scenic Stage Design", "Run-of-Show Direction", "Holographic & LED Mapping", "Live Broadcast Logistics"],
    avatarIcon: "🏟️",
    featuredWork: "Solaris Clean Earth Twin-City Keynote Symposium"
  }
];
