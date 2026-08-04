export interface ServiceItem {
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  icon: string;
  category: string;
  features: string[];
  technologies: string[];
  deliverables: string[];
  workflowSteps: { step: string; desc: string }[];
}

export const servicesData: ServiceItem[] = [
  {
    slug: "social-media",
    title: "Social Media Strategy & Growth",
    shortDesc: "Data-driven social strategies that build community, engineer viral engagement, and drive measurable corporate growth.",
    fullDesc: "We do not just post content; we architect social ecosystems. Combining algorithmic intelligence with high-production storytelling, Black Frame dominates feeds across Instagram, TikTok, LinkedIn, and YouTube. Our real-time data ingestion pipelines track engagement velocity and conversion attribution to refine brand resonance continuously.",
    icon: "✦",
    category: "Marketing & Reach",
    features: [
      "Algorithmic Trend Prediction & Rapid Content Deployment",
      "High-Production Video Formatting & Vertical Reels",
      "Community Governance & Brand Sentiment Advocacy",
      "Executive Brand Positioning & B2B Thought Leadership",
      "Precision Performance Ad Buying & Retargeting Loops"
    ],
    technologies: ["Spiced Social Analytics", "Brandwatch Sentiment Engine", "Meta Graph API", "TikTok Creator Studio", "Looker Data Dashboards"],
    deliverables: ["Monthly Strategic Growth Roadmap", "Daily Short-Form Video Assets", "Interactive AR Social Filters", "Weekly Performance & Conversion Reports"],
    workflowSteps: [
      { step: "Audience Discovery & Sentiment Audit", desc: "Mapping your core customer personas and analyzing current digital footprints." },
      { step: "Editorial Matrix Design", desc: "Establishing weekly content cadences across engagement, educational, and promotional themes." },
      { step: "Studio Production & Editing", desc: "Rapid filming, motion graphics overlay, and sound engineering for maximum watch time." },
      { step: "Algorithmic Deployment & Scaling", desc: "Publishing at peak velocity windows and boosting winning creative with paid acquisition." }
    ]
  },
  {
    slug: "web-development",
    title: "Web Development & Cloud Applications",
    shortDesc: "Premium interactive web experiences and modular cloud platforms engineered for sub-second speed, conversion, and enterprise scalability.",
    fullDesc: "Your digital flagship must perform like a high-precision instrument. We specialize in custom Next.js architectures, serverless computing, animations driven by high-framerate shaders, and enterprise-grade backend systems built with TypeScript and NestJS. From award-winning promotional experiences to heavy operational portals, we eliminate bloat and engineer for peak reliability.",
    icon: "✧",
    category: "Engineering & Experience",
    features: [
      "Next.js App Router Architecture with React Server Components",
      "Custom WebGL & Three.js Shaders for Immersive 3D Visuals",
      "Zero-Latency Content CDN & Optimized Edge Functions",
      "Enterprise RBAC Security & Custom Authentication Integration",
      "Flawless Mobile Responsive Design & Accessibility (WCAG AAA)"
    ],
    technologies: ["Next.js 15", "TypeScript", "NestJS", "PostgreSQL & Prisma", "Redis", "Vercel Edge Network", "Three.js / WebGL", "Vanilla CSS / CSS Modules"],
    deliverables: ["Custom Full-Stack Web Application", "Design System & Figma Pattern Library", "Automated CI/CD Deployment Pipelines", "Comprehensive OpenAPI / Swagger Documentation"],
    workflowSteps: [
      { step: "Architecture & System Modeling", desc: "Designing database schemas, domain service boundaries, and interactive user journeys." },
      { step: "High-Fidelity UI/UX & Motion Prototyping", desc: "Crafting luxury dark-mode aesthetics with smooth transitions and glassmorphism styling." },
      { step: "Full-Stack Engineering", desc: "Building server-rendered pages, bulletproof REST/GraphQL APIs, and transactional databases." },
      { step: "Stress Testing & Global Edge Release", desc: "Subjecting code to rigorous E2E, performance, and security testing before launching via CDN." }
    ]
  },
  {
    slug: "post-production",
    title: "Post-Production, Color & Sound Engineering",
    shortDesc: "Cinema-grade editing, advanced color grading, theatrical sound design, and finishing for television commercials, film, and digital campaigns.",
    fullDesc: "Our cutting rooms are where footage turns into emotion. Equipped with calibrated Dolby mastering bays and petabyte-scale secure storage, Black Frame delivers immaculate finishes for broadcast television, feature films, and commercial advertising. Our unified asset management pipeline allows clients to review version-controlled deliverables with sample-accurate timestamp feedback.",
    icon: "❖",
    category: "Cinematic Production",
    features: [
      "HDR10 and Dolby Vision Calibrated Color Grading",
      "Spatial Dolby Atmos & 3D Binaural Sound Design",
      "High-Res Offline/Online Editorial Workflow up to 8K RAW",
      "Conformed Broadcast Legal Mastering & Delivery",
      "Real-time Cloud Collaboration & Versioned Client Review Portal"
    ],
    technologies: ["DaVinci Resolve Studio", "Avid Pro Tools Ultimate", "Adobe Premiere Pro", "Baselight Color Systems", "Izotope RX Spectral Audio Repair"],
    deliverables: ["Theatrical & Broadcast Master Files (ProRes 4444 / X-OCN)", "Separate Web-Optimized Digital Cuts", "Mastered Dolby Atmos Stems", "Archive Color Project Graded Stills"],
    workflowSteps: [
      { step: "Ingest & Checksum Verification", desc: "Importing camera camera RAW files into secure object storage and proxy generation." },
      { step: "Creative Offline Assembly & Pacing", desc: "Shaping narrative structure, musical pacing, and emotional rhythm with directors." },
      { step: "Color Science & Sound Immersion", desc: "Applying custom color luts, grading contrast, and mixing foley, score, and VO tracks." },
      { step: "Quality Control & Multi-Format Master Delivery", desc: "Executing automated broadcast QC checks and pushing deliverables to global broadcasters." }
    ]
  },
  {
    slug: "vfx",
    title: "High-End Visual Effects & CGI Simulation",
    shortDesc: "Photoreal compositing, fluid and pyro particle simulations, full CGI environment builds, and invisible cleanup for immersive visual storytelling.",
    fullDesc: "We push the boundaries of digital physics. Black Frame's VFX division creates impossible worlds, hyper-realistic creatures, dynamic vehicular destructions, and invisible cosmetic extensions that blend seamlessly into live action. With an optimized asset timeline, every CGI asset is tracked through concepts, modeling, simulation, and rendering to ensure on-budget delivery.",
    icon: "⟡",
    category: "Cinematic Production",
    features: [
      "Photorealistic Hard-Surface & Organic 3D Modeling",
      "Houdini Fluid, Smoke, Fire, and Rigid-Body Destruction Physics",
      "Deep Nuke Compositing & Rotoscopy / Paint Cleanup",
      "Digital Matte Painting (DMP) & Set Extensions",
      "On-Set VFX Supervision & HDRI Light Sphere Capture"
    ],
    technologies: ["SideFX Houdini", "Foundry NukeX", "Autodesk Maya", "Maxon Cinema 4D", "Arnold / Redshift / Pixar Renderman"],
    deliverables: ["Finished VFX Shots in Linear EXR Format", "Custom 3D Asset Libraries (.USD / . Alembic)", "Pre-Visualization & Techvis Animatics", "On-Set HDRI Chrome/Gray Ball Reference Packets"],
    workflowSteps: [
      { step: "On-Set Supervision & Data Wrangling", desc: "Recording lens geometry, light references, and camera tracking metadata during shoots." },
      { step: "3D Asset Generation & Look-Dev", desc: "Building wireframes, UV shading, texturing, and rigging physical models." },
      { step: "Simulation & Dynamic Effects", desc: "Generating complex volumetric explosions, atmospheric fog, or magical particle systems." },
      { step: "Multi-Channel Render & Comp", desc: "Combining CG render passes with clean live action to achieve absolute photorealism." }
    ]
  },
  {
    slug: "unreal-engine",
    title: "Unreal Engine 5 & Virtual Production",
    shortDesc: "Real-time rendering, interactive immersive virtual experiences, in-camera LED volume world building, and metaverse asset engineering.",
    fullDesc: "Real-time is the definitive successor to traditional production. Utilizing Epic's Unreal Engine 5 with Nanite virtualization and Lumen dynamic global illumination, Black Frame builds photorealistic real-time worlds. Whether designing virtual production LED volume backdrops for television shoots or high-fidelity interactive digital twins and game experiences, we deliver instantaneous visual feedback without offline render waits.",
    icon: "💠",
    category: "Next-Gen Tech",
    features: [
      "Real-Time Virtual Production for ICVFX LED Volumes",
      "Nanite Virtualized Geometry & Lumen Raytraced Lighting",
      "Interactive Real-Time Brand Worlds & Experiential Kiosks",
      "MetaHuman Photorealistic Digital Avatar Crafting",
      "Custom Blueprint Automation & C++ Gameplay Architecture"
    ],
    technologies: ["Unreal Engine 5.4", "MetaHuman Creator", "NVIDIA RTX Ada Systems", "OptiTrack Camera Tracking", "Pixar Universal Scene Description (OpenUSD)"],
    deliverables: ["Executable Windows/VR Real-Time Experiences", "Unreal Environment Project Packages (.UProject)", "Virtual Production Scene Profiles for LED Walls", "Interactive Real-Time Configurator Web Applications"],
    workflowSteps: [
      { step: "Concept Art & World Blocking", desc: "Designing scale, topography, architectural aesthetics, and atmosphere palettes." },
      { step: "Nanite Asset Assembly & Shader Logic", desc: "Populating environments with millions of micro-polygons with zero performance loss." },
      { step: "Lumen Lighting & Weather Dynamic Systems", desc: "Configuring real-time raytraced sun paths, rain reflections, and cinematic volumetric fog." },
      { step: "LED Volume Integration & Live Playout", desc: "Syncing unreal outputs via Genlock to cinema cameras for seamless real-time shooting." }
    ]
  },
  {
    slug: "events",
    title: "Event Management & Production",
    shortDesc: "Flawless execution of global product reveals, high-tech architectural activations, executive symposiums, and unforgettable brand spectacles.",
    fullDesc: "An event is a theatrical live broadcast where failure is impossible. Black Frame combines strict operational scheduling with astounding physical design. From venue acoustics and custom LED scenic staging to run-of-show synchronization and real-time vendor cost tracking through our proprietary accounting backend, we orchestrate unforgettable live experiences on the world stage.",
    icon: "❋",
    category: "Live Experiences",
    features: [
      "Complete Technical Production & Scenic Stage Design",
      "Run-of-Show Minute-by-Minute Stage Management",
      "Custom Immersive Audio, Kinetic Lighting, and Holographics",
      "Vendor Negotiation, Contracting, and Permitting Governance",
      "VIP Hospitality, Guest Flow Security, and Digitized Check-In"
    ],
    technologies: ["Vectorworks Entertainment", "Disguise (d3) Media Servers", "L-Acoustics Sound Projection", "grandMA3 Lighting Control", "Black Frame Live Event Dashboard"],
    deliverables: ["Comprehensive 3D Venue Architectural Renderings", "Detailed Technical Production Schedules & Call Sheets", "Full Stage Scenic Build & Custom AV Infrastructure", "Post-Event Performance & Financial Reconciliation Report"],
    workflowSteps: [
      { step: "Concept & Spatial Masterplan", desc: "Selecting iconic venues and rendering 3D spatial stage layouts with immersive lighting." },
      { step: "Production Contracting & Logistics", desc: "Locking down technical equipment rentals, safety permits, staging fabricators, and talent." },
      { step: "Technical Rehearsals & AV Programming", desc: "Timecode-syncing video screens, pyrotechnics, lighting trusses, and speaker prompts." },
      { step: "Live Day Execution & Breakdown", desc: "Directing the show in real-time from the production deck and executing rapid tear-down." }
    ]
  },
  {
    slug: "media-production",
    title: "Commercial & Feature Media Production",
    shortDesc: "Full-scale physical film production, from narrative script writing and celebrity casting to turnkey global location shoots and crew execution.",
    fullDesc: "We bring grand creative visions to life before the camera lens. Our Media Production division operates globally, managing complex physical shoots for Tier-1 luxury brands, automotive manufacturers, and entertainment networks. With strict budgeting controls integrated directly into our platform's accounting module, clients enjoy absolute transparency over day rates, equipment rentals, location logistics, and talent rights.",
    icon: "❊",
    category: "Cinematic Production",
    features: [
      "Narrative Development, Scriptwriting & Precision Storyboarding",
      "Global Scouting & Exclusive Landmark Location Permitting",
      "A-List Celebrity Casting & Union/Non-Union Guild Negotiation",
      "Turnkey Shoot Execution with Master Directors of Photography",
      "Full Insurance, Safety Governance, & Equipment Logistics"
    ],
    technologies: ["ARRI Alexa 35 / RED V-Raptor XL Systems", "Cooke & Zeiss Anamorphic Glass", "Technocrane / DJI Ronin Aerial Systems", "Black Frame Production Planning Engine"],
    deliverables: ["Broadcast-Grade Raw Footage Vault", "Complete Legal Talent & Location Release Binders", "Behind-The-Scenes (BTS) Social Video Documentaries", "Final Budget vs. Actual Expenditure Ledger"],
    workflowSteps: [
      { step: "Pre-Production & Production Book", desc: "Finalizing shot lists, casting reels, location permits, and precise production schedules." },
      { step: "Technical Prep & Crew Assembly", desc: "Booking elite camera operators, grips, gaffers, make-up artists, and aerial stunt specialists." },
      { step: "Principal Photography", desc: "Executing intense shoot days with absolute on-set efficiency and direct client video village playback." },
      { step: "Wrap & Digital Vault Transfer", desc: "Safely transporting encrypted drives to our post-production bays for immediate editing." }
    ]
  }
];
