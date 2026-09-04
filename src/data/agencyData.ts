import { ServiceItem, ProjectItem, ProcessStep, PricingPlan, TestimonialItem, FAQItem } from '../types';

export const COMPANY_INFO = {
  name: "WEBCRAFT",
  legalName: "WEBCRAFT Digital Studio",
  tagline: "We Build Digital Experiences That Stand Out.",
  subheadline: "WEBCRAFT engineers bespoke high-converting websites and cinematic video content for modern businesses, ambitious creators, and venture-backed startups.",
  contact: {
    phone: "9176220883",
    displayPhone: "+91 91762 20883",
    email: "yashwanth77830715@gmail.com",
    whatsappLink: "https://wa.me/919176220883?text=Hi%20WEBCRAFT%2C%20I%20would%20like%20to%20discuss%20a%20new%20project.",
    location: "Bengaluru / Chennai, India (Serving Global Clients)",
    hours: "Mon - Sat: 9:00 AM - 8:00 PM IST",
    responseTime: "Guaranteed response within 2 hours"
  },
  stats: [
    { value: "50+", label: "Projects Delivered", detail: "Across web apps & video campaigns" },
    { value: "99.4%", label: "Client Satisfaction", detail: "5-star rating on deliverables" },
    { value: "48h", label: "Rapid Sprint Turnaround", detail: "For landing pages & video edits" },
    { value: "10M+", label: "Total Video Views", detail: "Generated for creator & brand clients" },
  ]
};

export const SERVICES: ServiceItem[] = [
  // Website Development
  {
    id: "web-dev",
    category: "web",
    title: "Website Development",
    shortDesc: "Custom-built, ultra-fast, and scalable modern web platforms tailored to your business goals.",
    fullDesc: "We build bespoke web experiences using Next.js, React, and modern full-stack architectures. Every line of code is optimized for extreme speed, search engine visibility, and seamless conversion.",
    iconName: "Code2",
    badge: "Core Expertise",
    deliverables: [
      "Custom React / Next.js Architecture",
      "Full API Integration & Database Setup",
      "100/100 Google Lighthouse Optimization",
      "Interactive 3D/Micro-animations",
      "Automated CI/CD & Cloud Deployment",
      "Admin CMS Integration"
    ],
    technologies: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Node.js", "Vercel"],
    turnaround: "2 - 4 Weeks"
  },
  {
    id: "landing-pages",
    category: "web",
    title: "High-Converting Landing Pages",
    shortDesc: "Laser-focused landing pages engineered to turn clicks into paying customers and qualified leads.",
    fullDesc: "Designed with psychological conversion frameworks, sticky call-to-actions, and magnetic storytelling that maximize your ad ROI and startup launch impact.",
    iconName: "Flame",
    badge: "High ROI",
    deliverables: [
      "Conversion Rate Optimization (CRO) Blueprint",
      "Mobile-First Responsive Layouts",
      "Interactive Lead Capture & Form Logic",
      "A/B Testing Ready Architecture",
      "Analytics, Pixel & Heatmap Setup",
      "Lightning Fast <1s Load Speeds"
    ],
    technologies: ["Tailwind CSS", "React", "Motion", "Google Analytics 4", "PostHog"],
    turnaround: "3 - 7 Days"
  },
  {
    id: "business-websites",
    category: "web",
    title: "Corporate & Business Websites",
    shortDesc: "Authoritative digital headquarters that position your company as an undisputed industry leader.",
    fullDesc: "Elevate your enterprise presence with clean corporate aesthetics, interactive service catalogs, team profiles, client case studies, and enterprise security.",
    iconName: "Briefcase",
    deliverables: [
      "Multi-Page Brand Experience",
      "Comprehensive Service Portals",
      "Dynamic Case Study & Blog Engine",
      "Security & SSL Hardening",
      "Multilingual / Regional Support Ready",
      "Full On-Page SEO Architecture"
    ],
    technologies: ["Next.js", "Headless CMS", "TypeScript", "Cloudflare"],
    turnaround: "2 - 3 Weeks"
  },
  {
    id: "ecommerce",
    category: "web",
    title: "E-commerce & Storefronts",
    shortDesc: "Frictionless shopping experiences engineered to drive higher average order value and repeat sales.",
    fullDesc: "From custom Shopify theme builds to headless storefronts, we build smooth checkout journeys, smart product filtering, and seamless payment gateway integrations.",
    iconName: "ShoppingBag",
    badge: "Revenue Driver",
    deliverables: [
      "Custom Storefront UI & UX",
      "Razorpay, Stripe & UPI Payment Gateways",
      "Inventory & Order Tracking Hooks",
      "One-Click Checkout Workflows",
      "Product Reviews & Upsell Modules",
      "Mobile Cart Experience Optimization"
    ],
    technologies: ["Shopify", "WooCommerce", "Stripe", "Razorpay", "Tailwind"],
    turnaround: "3 - 5 Weeks"
  },
  {
    id: "uiux-design",
    category: "web",
    title: "UI/UX Product Design",
    shortDesc: "Human-centric interface systems that feel intuitive, elegant, and frictionless to navigate.",
    fullDesc: "We craft design systems, wireframes, and high-fidelity interactive prototypes in Figma before writing a single line of code, ensuring product-market resonance.",
    iconName: "Palette",
    deliverables: [
      "User Journey & Information Architecture",
      "Interactive High-Fidelity Figma Prototypes",
      "Complete Scalable Design System & Tokens",
      "Dark & Light Mode Guidelines",
      "Micro-interaction & Animation Specs",
      "Developer Hand-off Documentation"
    ],
    technologies: ["Figma", "Design Tokens", "Wireframing", "Usability Testing"],
    turnaround: "1 - 2 Weeks"
  },
  // Video Editing Services
  {
    id: "video-editing",
    category: "video",
    title: "Professional Video Editing",
    shortDesc: "Cinematic post-production that transforms raw footage into compelling brand narratives.",
    fullDesc: "World-class video editing featuring seamless narrative pacing, industry-standard color grading, immersive sound design, and custom graphic transitions that captivate audiences.",
    iconName: "Film",
    badge: "Studio Quality",
    deliverables: [
      "Multi-Cam Footage Assembly & Sync",
      "Commercial-Grade Color Grading (LUTs & Log)",
      "Pro Sound Design, Foley & SFX Mixing",
      "Custom Lower-Thirds & Motion Graphics",
      "High-Res 4K Pro Res & Web Master Exports",
      "Unlimited Narrative Refinements"
    ],
    technologies: ["DaVinci Resolve", "Adobe Premiere Pro", "After Effects", "Izotope RX"],
    turnaround: "3 - 5 Days"
  },
  {
    id: "reels-shorts",
    category: "video",
    title: "Reels & Short-Form Content",
    shortDesc: "Viral-ready vertical video edits designed to hook attention in the first 3 seconds.",
    fullDesc: "Engineered specifically for Instagram Reels, YouTube Shorts, and TikTok. Dynamic captions, sound effects, trending visual hooks, and rapid pacing that drive algorithmic distribution.",
    iconName: "Smartphone",
    badge: "Trending / Viral",
    deliverables: [
      "High-Retention 9:16 Vertical Framing",
      "Dynamic Synchronized Animated Captions (Hormozi / Ali Abdaal Style)",
      "B-Roll Sourcing & Visual Metaphors",
      "Auditory Punch (Sound FX & Trending Beats)",
      "Thumbnail & Cover Frame Design",
      "Batch Turnaround for Creator Calendars"
    ],
    technologies: ["Premiere Pro", "After Effects", "CapCut Pro", "Subtitles Engine"],
    turnaround: "24 - 48 Hours"
  },
  {
    id: "promo-videos",
    category: "video",
    title: "Promotional & Brand Commercials",
    shortDesc: "High-impact video ads that communicate value propositions and drive direct conversions.",
    fullDesc: "Whether launching a new SaaS product, funding round, or flagship service, we produce razor-sharp brand commercials that establish instant credibility.",
    iconName: "Sparkles",
    badge: "High Impact",
    deliverables: [
      "Script & Storyboard Structuring",
      "Product UI Motion Mockups & 3D Flythroughs",
      "Kinetic Typography & Brand Guidelines Sync",
      "Voiceover Mastering & Royalty-Free Soundtrack",
      "Multi-Aspect Ratio Deliverables (16:9, 1:1, 9:16)",
      "Ad Creative Variations for A/B Testing"
    ],
    technologies: ["After Effects", "Blender", "DaVinci Resolve", "Audition"],
    turnaround: "5 - 10 Days"
  },
  {
    id: "social-content",
    category: "video",
    title: "Social Media Content Suites",
    shortDesc: "Comprehensive monthly content packages that maintain consistent brand presence.",
    fullDesc: "Take the stress out of your content calendar. We partner on ongoing retainers to turn your podcasts, interviews, and raw footage into continuous streams of polished media.",
    iconName: "Share2",
    deliverables: [
      "Long-Form to Micro-Content Repurposing",
      "Platform-Specific Aspect Ratios",
      "Curated Quote Cards & Carousel Snippets",
      "Consistent Brand Templates & Watermarking",
      "Organized Cloud Asset Delivery",
      "Monthly Content Strategy Sync"
    ],
    technologies: ["Premiere Pro", "Photoshop", "Illustrator", "Frame.io"],
    turnaround: "Weekly Retainer"
  }
];

export const WHY_WEBCRAFT = [
  {
    icon: "Layout",
    title: "Modern Minimalist Design",
    description: "No generic templates or cookie-cutter builders. We architect clean, bespoke digital aesthetics with refined typography and glassmorphism that look world-class."
  },
  {
    icon: "Zap",
    title: "Blazing Fast Performance",
    description: "Zero bloat. Built on clean modern codebases ensuring sub-second page loads, 95+ Google Lighthouse scores, and effortless SEO rankings."
  },
  {
    icon: "MonitorPlay",
    title: "High-Impact Video Storytelling",
    description: "We don’t just cut clips — we engineer psychology-backed video edits with dynamic kinetic typography, sound design, and retention hooks."
  },
  {
    icon: "Clock",
    title: "Rapid 48h Startup Sprints",
    description: "Startups move fast and so do we. Get landing pages live or batch reels delivered within 48 to 72 hours without compromising precision."
  },
  {
    icon: "DollarSign",
    title: "Affordable & Transparent",
    description: "Startup-friendly pricing models without hidden agency markups or bloated management fees. Maximum ROI for your growth capital."
  },
  {
    icon: "Users",
    title: "Direct Founder-Level Collaboration",
    description: "No junior account managers or endless email chains. You work directly with senior creative technologists who obsess over your brand."
  }
];

export const COMPARISON_DATA = [
  {
    feature: "Design & Aesthetic Quality",
    webcraft: "Bespoke, futuristic, sleek minimal UI",
    others: "Recycled WordPress templates & outdated layouts"
  },
  {
    feature: "Video Editing & Retention",
    webcraft: "Kinetic typography, sound design & custom pacing",
    others: "Basic jump cuts with generic robotic subtitles"
  },
  {
    feature: "Page Load Speeds",
    webcraft: "< 1.2s average load, 95+ Core Web Vitals",
    others: "3.5s+ heavy loads with unoptimized plugins"
  },
  {
    feature: "Turnaround Speed",
    webcraft: "Agile sprints (48 hrs - 2 weeks)",
    others: "Drawn-out 2 - 3 month bureaucratic cycles"
  },
  {
    feature: "Communication & Support",
    webcraft: "Direct Slack/WhatsApp/Call access with core creators",
    others: "Tiered ticketing systems & slow email responses"
  },
  {
    feature: "Pricing Transparency",
    webcraft: "Clear flat packages tailored for startups",
    others: "Unclear hourly billings and surprise retainer fees"
  }
];

export const PORTFOLIO_PROJECTS: ProjectItem[] = [
  {
    id: "project-1",
    title: "Apex AI — Autonomous Intelligence Platform",
    client: "Apex Labs Inc.",
    category: "web",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Interactive 3D"],
    summary: "A high-conversion futuristic SaaS landing page with dark-mode glassmorphism and real-time interactive product sandbox.",
    impactMetric: "+240% Demo Signups",
    imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    liveUrl: "https://apex-ai-demo.webcraft.io",
    featured: true,
    deliverables: ["Landing Page Architecture", "Interactive 3D Shader Hero", "Stripe Checkout Setup", "Custom Micro-interactions"]
  },
  {
    id: "project-2",
    title: "HyperDrive — High-Retention SaaS Launch Video",
    client: "HyperDrive Mobility",
    category: "video",
    tags: ["Commercial Video", "Motion Graphics", "Sound Design", "4K"],
    summary: "Cinematic 60-second promotional product video highlighting real-time fleet analytics with kinetic 3D typography and aggressive sound design.",
    impactMetric: "1.8M Organic Views",
    videoAspect: "horizontal",
    videoPreviewUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    imageUrl: "https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=1200&q=80",
    featured: true,
    deliverables: ["Product UI Animation", "Foley & Sound Design", "DaVinci Color Grading", "Voiceover Master"]
  },
  {
    id: "project-3",
    title: "Velox Pay — Fintech Global Checkout Suite",
    client: "Velox Payments",
    category: "web",
    tags: ["React 19", "Framer Motion", "API Integration", "Mobile First"],
    summary: "Ultra-responsive payment platform web portal featuring interactive currency converters, card visualizer, and instant fee calculator.",
    impactMetric: "0.8s Page Load Time",
    imageUrl: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80",
    liveUrl: "https://velox-pay.webcraft.io",
    featured: true,
    deliverables: ["Full Stack Web App", "Interactive Payment Calculator", "Light/Dark Theme Engine", "SEO Optimization"]
  },
  {
    id: "project-4",
    title: "Creator Viral Sprint — 30 Short-Form Reels",
    client: "Kunal Shah & Founders Talk",
    category: "video",
    tags: ["Instagram Reels", "YouTube Shorts", "Dynamic Captions", "Vertical 9:16"],
    summary: "Viral podcast short-form series engineered with synchronized word-by-word highlighted captions, visual b-roll popups, and punchy auditory cues.",
    impactMetric: "6.4M Total Impressions",
    videoAspect: "vertical",
    videoPreviewUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4",
    imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80",
    featured: true,
    deliverables: ["Batch 30 Vertical Reels", "Custom Colored Caption Engine", "B-Roll Sourcing", "Sound Mastering"]
  },
  {
    id: "project-5",
    title: "Komorebi Living — Minimalist D2C E-commerce",
    client: "Komorebi Home Studio",
    category: "web",
    tags: ["Shopify Headless", "Tailwind CSS", "Custom Cart", "UI/UX Design"],
    summary: "An aesthetic editorial e-commerce experience celebrating craftsmanship with smooth image transitions and instant slide-out cart.",
    impactMetric: "+185% Average Order Value",
    imageUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
    liveUrl: "https://komorebi-store.webcraft.io",
    featured: false,
    deliverables: ["UI/UX System in Figma", "Shopify Storefront Build", "Custom Filter Architecture", "Speed Optimization"]
  },
  {
    id: "project-6",
    title: "ZeroToScale — YouTube Tech Masterclass Series",
    client: "ZeroToScale Media",
    category: "video",
    tags: ["YouTube Long-Form", "Color Grading", "Visual Storytelling", "Pacing"],
    summary: "Complete episodic editing for an 8-part startup documentary series featuring seamless multi-cam cuts, custom lower thirds, and chapter cards.",
    impactMetric: "78% Audience Retention",
    videoAspect: "horizontal",
    videoPreviewUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    imageUrl: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80",
    featured: false,
    deliverables: ["4K Multi-cam Post Production", "Kinetic Graph Overlays", "Sound Cleaning", "High CTR Thumbnails"]
  }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    stepNumber: "01",
    title: "Discover & Strategy",
    subtitle: "Understanding your vision & audience",
    duration: "Day 1 - 2",
    description: "We dive deep into your brand identity, competitors, target users, and key performance metrics to define an infallible roadmap.",
    activities: [
      "Creative discovery call & objective alignment",
      "Audience persona & competitor aesthetic benchmark",
      "Project scope, timeline & deliverable charter"
    ],
    deliverable: "Creative Brief & Project Architecture Document"
  },
  {
    stepNumber: "02",
    title: "Design & Storyboard",
    subtitle: "Crafting the visual language",
    duration: "Day 3 - 6",
    description: "For websites: high-fidelity Figma prototypes and UI design systems. For video: script pacing, visual storyboards, and mood boards.",
    activities: [
      "Wireframing & UI layout exploration",
      "Video pacing roadmap & style selection",
      "Interactive prototype review & feedback round"
    ],
    deliverable: "Figma UI Prototype or Video Storyboard & Assets"
  },
  {
    stepNumber: "03",
    title: "Develop & Edit",
    subtitle: "Precision engineering & post-production",
    duration: "Day 7 - 14",
    description: "Where vision transforms into reality. Clean modular TypeScript/React codebases or meticulous multi-track timeline assembly.",
    activities: [
      "Component-driven responsive development",
      "Timeline editing, dynamic kinetic typography & VFX",
      "Pro audio engineering, sound effects & color grading"
    ],
    deliverable: "Live Staging Website or Private 4K Video Preview Link"
  },
  {
    stepNumber: "04",
    title: "Review & Refine",
    subtitle: "Fine-tuning every pixel & frame",
    duration: "Day 15 - 17",
    description: "We invite your collaborative feedback and perform multi-device testing, cross-browser audits, and frame-by-frame polish.",
    activities: [
      "Collaborative feedback integration",
      "Mobile, tablet & multi-screen QA testing",
      "Lighthouse speed audit & audio level calibration"
    ],
    deliverable: "Polished Release Candidate with All Revisions Applied"
  },
  {
    stepNumber: "05",
    title: "Launch & Deliver",
    subtitle: "Going live & post-launch support",
    duration: "Day 18+",
    description: "Flawless deployment to production CDN or final delivery of high-res master exports, source files, and launch documentation.",
    activities: [
      "Domain connection, SSL & CDN deployment",
      "Master 4K video exports in all social aspect ratios",
      "Handover of full source code, assets & documentation"
    ],
    deliverable: "Live Production Deployment + Full Source Files Package"
  }
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "starter-web",
    name: "Startup Launchpad",
    category: "web",
    tagline: "Essential high-speed web presence for early-stage startups and creators launching fast.",
    priceINR: "₹14,999",
    priceUSD: "$249",
    billingType: "one-time investment",
    popular: false,
    idealFor: "Startups, Freelancers & Product MVPs",
    turnaround: "3 - 5 Days",
    features: [
      "Custom 1 to 3 Page Responsive Website",
      "Mobile-First, Ultra-Clean Aesthetic",
      "High-Conversion Lead Capture Form",
      "Basic SEO Setup & Meta Tags",
      "95+ Google Lighthouse Speed Score",
      "Domain & Cloudflare Hosting Setup",
      "2 Rounds of Revisions Included",
      "14 Days Post-Launch Support"
    ]
  },
  {
    id: "pro-combo",
    name: "Complete Growth Suite",
    category: "combo",
    tagline: "The all-in-one digital arsenal: high-converting website plus professional video content.",
    priceINR: "₹34,999",
    priceUSD: "$499",
    billingType: "most popular package",
    popular: true,
    idealFor: "Funded Startups, D2C Brands & Established Businesses",
    turnaround: "10 - 14 Days",
    features: [
      "Up to 6-Page Bespoke Web Application",
      "Interactive Glassmorphism & Micro-animations",
      "Full CMS or Admin Panel Integration",
      "1x Cinematic Brand Video (60-90s) in 4K",
      "5x High-Retention Viral Reels / Shorts with Captions",
      "Advanced On-Page Technical SEO & OpenGraph",
      "Payment Gateway (Razorpay/Stripe) Integration",
      "Priority WhatsApp / Slack Creative Support",
      "Unlimited Revisions During Staging",
      "30 Days Dedicated Maintenance & Warranty"
    ]
  },
  {
    id: "video-retainer",
    name: "Creator & Brand Video Retainer",
    category: "video",
    tagline: "Consistent, high-impact video editing to scale your social reach and inbound pipeline.",
    priceINR: "₹19,999",
    priceUSD: "$299",
    billingType: "per month / flexible",
    popular: false,
    idealFor: "Podcasters, Coaches, YouTubers & Social Brands",
    turnaround: "24 - 48 Hours Per Video",
    features: [
      "15x High-Retention Vertical Reels / Shorts",
      "Dynamic Kinetic Subtitles (Custom Fonts & Emojis)",
      "B-Roll Sourcing, Motion Graphics & Visual Hooks",
      "Sound Design, Foley & Trending Audio Mixing",
      "2x YouTube / Long-Form Video Edits (Up to 15 mins)",
      "High CTR Thumbnail Designs Included",
      "Cloud Shared Drive & Batch Delivery",
      "Dedicated Video Editor & Fast Revisions"
    ]
  }
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "test-1",
    name: "Arjun Mehta",
    role: "Co-Founder & CEO",
    company: "NovaFlow AI (Y Combinator W24)",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectType: "Website Development & UI Design",
    feedback: "WEBCRAFT built our SaaS website in record time. The dark-mode aesthetics, micro-interactions, and 98 Lighthouse score blew our investors away. Our demo booking conversion doubled within the first 14 days of launch.",
    metric: "+120% Inbound Demo Requests"
  },
  {
    id: "test-2",
    name: "Priya Sundaram",
    role: "Creative Director & YouTuber",
    company: "The Indian Tech Journal (650k Subs)",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectType: "Reels & YouTube Video Editing Retainer",
    feedback: "Finding video editors who actually understand internet retention and pacing is almost impossible — until I met WEBCRAFT. Their kinetic typography and sound design took our short-form content from 20k to over 500k average views per reel.",
    metric: "3.2M Organic Impressions in 30 Days"
  },
  {
    id: "test-3",
    name: "Vikram Rathore",
    role: "Founder & Managing Director",
    company: "Aura Essentials (D2C Brand)",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectType: "E-commerce Redesign & Product Ad Film",
    feedback: "Working with Yashwanth and the WEBCRAFT team felt like having an internal silicon-valley grade creative department. The blend of sleek web design with a punchy commercial video gave our direct-to-consumer brand instant trust.",
    metric: "+85% Checkout Completion Rate"
  },
  {
    id: "test-4",
    name: "Sneha Kapoor",
    role: "Head of Marketing",
    company: "FinScale Technologies",
    avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
    rating: 5,
    projectType: "High-Converting Landing Page",
    feedback: "They delivered the landing page in just 4 days. Smooth animations, pristine mobile responsiveness, and zero bugs. The easiest agency collaboration we’ve had in 3 years.",
    metric: "4-Day Delivery & 99/100 Mobile Score"
  }
];

export const FAQS: FAQItem[] = [
  {
    question: "How fast can WEBCRAFT deliver our project?",
    answer: "For landing pages and urgent video editing batches, we offer 48-hour to 5-day rapid sprints. Comprehensive custom web applications and full multi-page business websites typically take 2 to 3 weeks depending on technical specifications.",
    category: "general"
  },
  {
    question: "What technologies do you use for website development?",
    answer: "We specialize in modern, high-performance stacks including React 19, Next.js, TypeScript, Tailwind CSS, Vite, Node.js, and Cloudflare/Vercel. We do not use bloated legacy page builders unless explicitly required.",
    category: "web"
  },
  {
    question: "What software and tools do you use for video editing?",
    answer: "We edit in Adobe Premiere Pro and DaVinci Resolve Studio for commercial color grading, paired with After Effects for custom motion graphics, kinetic typography, and Blender for 3D elements.",
    category: "video"
  },
  {
    question: "How do revisions and project feedback work?",
    answer: "We use collaborative visual tools like Figma and Frame.io so you can leave pinpoint feedback on exact pixels or video timestamps. All our packages include dedicated revision rounds to ensure you are 100% satisfied.",
    category: "general"
  },
  {
    question: "Do I get full ownership of code and video master files?",
    answer: "Yes, absolutely. Once final delivery is complete, you own 100% of the intellectual property, git repositories, design assets, and high-resolution video masters.",
    category: "pricing"
  },
  {
    question: "How can I get in touch with WEBCRAFT directly?",
    answer: "You can call us directly at 9176220883, email us at yashwanth77830715@gmail.com, or fill out the project enquiry form below. We respond to all inquiries within 2 hours.",
    category: "general"
  }
];
