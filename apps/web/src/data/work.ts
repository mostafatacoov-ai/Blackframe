export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  year: string;
  category: "VFX" | "Web" | "Unreal Engine" | "Events" | "Media";
  heroSummary: string;
  challenge: string;
  solution: string;
  results: { metric: string; label: string }[];
  mainImage: string;
  deliverables: string[];
  quote?: { text: string; author: string; role: string };
}

export const workData: CaseStudy[] = [
  {
    slug: "nebula-horizon-film-vfx",
    title: "Nebula Horizon: Deep Space Atmospheric CGI & VFX",
    client: "Paramount Odyssey / Intergalactic Studios",
    year: "2026",
    category: "VFX",
    heroSummary: "Over 450 photorealistic visual effects shots featuring procedural cosmic dust storms, zero-gravity vehicular combat, and deep-space illumination models.",
    challenge: "The director required an unprecedented level of cosmological realism for deep space dust nebulae without resorting to classic flat optical overlays. Rendering billions of interactive gas particles across 4K stereoscopic IMAX sequences threatened to overwhelm computational budgets and release schedules.",
    solution: "Black Frame developed a custom volumetric volumetric lighting shader within SideFX Houdini integrated with Unreal Engine 5 real-time raytraced pre-visualizations. This allowed the VFX sequence supervisors to iterate with the director in real time before sending final scenes to our automated Redshift cloud computing cluster.",
    results: [
      { metric: "450+", label: "Completed Photoreal VFX Shots" },
      { metric: "4.2x", label: "Faster Render Iteration Speed" },
      { metric: "100%", label: "On-Schedule Theater Delivery" }
    ],
    mainImage: "🌌",
    deliverables: ["450 Final Composed Linear EXR IMAX Sequences", "Procedural Asteroid Field Asset Vault (.USD)", "On-Set Lighting HDRI Spherical References"],
    quote: {
      text: "Black Frame didn't just deliver our VFX; they invented a new visual language for deep-space science fiction that took our audience's breath away.",
      author: "Marcus Vance",
      role: "Executive VFX Supervisor, Nebula Horizon"
    }
  },
  {
    slug: "apex-hypercar-virtual-launch",
    title: "Apex GT Hypercar: Real-Time Unreal Engine 5 Configurator & Live Reveal",
    client: "Apex Automotive AG (Stained Glass Tech)",
    year: "2026",
    category: "Unreal Engine",
    heroSummary: "An integrated dual-experience release: a live architectural LED volume stage spectacle synced simultaneously with a real-time raytraced WebGL 3D vehicle configurator.",
    challenge: "Apex Automotive needed to launch their revolutionary electric GT hypercar to global media while simultaneously letting millions of online viewers customize paint finishes, aero trim packages, and lighting sequences in sub-second real-time.",
    solution: "We harnessed Unreal Engine 5's Pixel Streaming technology tied into a custom Next.js edge-rendered client web application. Simultaneously, our Events and Production crews engineered a 360-degree curved LED volume stage in Geneva where the vehicle was revealed emerging from a virtualized rainstorm.",
    results: [
      { metric: "2.4M", label: "Concurrent Launch Night Streams" },
      { metric: "48,000", label: "Custom Vehicle Configs Built in 24 Hrs" },
      { metric: "$38M", label: "In Direct Pre-Order Allocations Secured" }
    ],
    mainImage: "🏎️",
    deliverables: ["Unreal Engine 5 Live Wall Interactive Scene", "Next.js & WebGL Online Vehicle Configurator", "Global Live Broadcast & Architectural Event Production"],
    quote: {
      text: "The synergy between Black Frame's physical event producers and their Unreal Engine Software developers created the most profitable launch in our brand history.",
      author: "Helena Rostova",
      role: "Global Head of Marketing, Apex Automotive"
    }
  },
  {
    slug: "aura-luxury-fintech-ecosystem",
    title: "Aura Private Wealth: Next.js Flagship & High-Frequency Trading UI",
    client: "Aura Financial Management London",
    year: "2025",
    category: "Web",
    heroSummary: "Re-engineering a multi-billion dollar private wealth consultancy's digital presence with ultra-secure authentication, glassmorphism design tokens, and instant API response.",
    challenge: "Aura's legacy institutional website suffered from clunky page loads, fragmented mobile responsive layouts, and zero connection to their internal client onboarding pipelines.",
    solution: "Black Frame built an elite modular monolith web platform powered by Next.js App Router and vanilla CSS customized styling. We integrated automated CRM qualification pipelines so high-net-worth inquiries trigger instant financial compliance checks and encrypted document vault creation.",
    results: [
      { metric: "0.4s", label: "Average Page Load Time (Lighthouse 100)" },
      { metric: "+310%", label: "Increase in High-Net-Worth Lead Conversion" },
      { metric: "Zero", label: "Security Vulnerabilities in Pen-Test Audit" }
    ],
    mainImage: "💎",
    deliverables: ["Full-Stack Next.js Corporate Platform", "Encrypted Client Portal & Document Vault Integration", "Automated Lead Qualification Pipeline & Analytics"],
    quote: {
      text: "The speed, luxury visual precision, and backend CRM integration Black Frame built transformed how ultra-high-net-worth clients engage with our firm.",
      author: "Arthur Sterling",
      role: "Chief Digital Officer, Aura Private Wealth"
    }
  },
  {
    slug: "solaris-energy-global-symposium",
    title: "Solaris Clean Earth: Architectural Holographic Stage & Production",
    client: "Solaris Clean Energy Initiative (Tokyo & Dubai)",
    year: "2025",
    category: "Events",
    heroSummary: "A twin-city keynote conference featuring 50-meter kinetic projection arrays, real-time climate simulation displays, and zero-waste architectural staging.",
    challenge: "Solaris wanted to unite world policy leaders in Dubai and Tokyo simultaneously without traditional high-carbon staging waste, requiring synchronized interactive presentations across a 5-hour timezone deficit.",
    solution: "We designed a modular reusable aluminum scenic truss structure paired with holographic LED projection meshes. Using our proprietary event timing protocols and automated vendor cost tracking, we executed two flawless live theatrical keynotes connected via dedicated satellite latency fiber.",
    results: [
      { metric: "12,500", label: "In-Person Global Delegates Hosted" },
      { metric: "85%", label: "Reduction in Physical Staging Carbon Waste" },
      { metric: "99.99%", label: "Uptime Across Dual-Continent Broadcast" }
    ],
    mainImage: "🌐",
    deliverables: ["Twin-City Turnkey Scenic Architectural Builds", "Holographic Projection & Interactive Content Programming", "Full Event Budget Reconciliation & Vendor Controls"],
    quote: {
      text: "Black Frame executes live theatrical spectacles with the precision of aerospace engineers. Their budget controls and creative design are unmatched.",
      author: "Dr. Kenji Sato",
      role: "Director of Programs, Solaris Clean Earth"
    }
  },
  {
    slug: "chroma-sport-campaign",
    title: "Chroma Precision: Global Athlete Cinema Shoot & Social Takeover",
    client: "Chroma Athletics International",
    year: "2026",
    category: "Media",
    heroSummary: "A multi-continent commercial filming campaign shot on 8K RED arrays in extreme mountain weather, coupled with an algorithmic social TikTok & Instagram dominance strategy.",
    challenge: "Chroma needed a campaign that captured extreme winter athletics with authentic physical rigor while translating immediately to high-engagement vertical mobile video formats for Generation Z consumers.",
    solution: "Black Frame deployed dual filming units to the Swiss Alps and Patagonian glaciers. While our cinema DOPs captured breathtaking high-framerate commercial action, our on-set social editing teams chopped daily vertical cuts that were ingested directly into our viral social analytics pipeline.",
    results: [
      { metric: "142M+", label: "Combined Organic Campaign Impressions" },
      { metric: "#1", label: "Trending Sport Brand hashtag on TikTok UK & DE" },
      { metric: "280%", label: "ROI on Ad Spend within 14 Days" }
    ],
    mainImage: "🏂",
    deliverables: ["60-Second Feature Broadcast TV Commercial (4K HDR)", "45 Vertical Reels & TikTok Interactive Asset Splits", "Algorithmic Ad Spending Matrix & ROI Dashboards"],
    quote: {
      text: "Having the cinematic media shooters and digital social strategists under one roof at Black Frame made our campaign move faster than any agency we've hired before.",
      author: "Elena Vasquez",
      role: "VP of Brand Strategy, Chroma Athletics"
    }
  }
];

export const impactMetrics = [
  { value: "$185M+", label: "Client Commercial Value Generated" },
  { value: "99.4%", label: "On-Time Milestone & Event Delivery" },
  { value: "42", label: "Global Creative & Technology Awards" },
  { value: "7", label: "Unified Production Disciplines in 1 Platform" }
];
