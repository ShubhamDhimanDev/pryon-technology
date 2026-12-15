export const SITE = {
  name: "Pryon Technologies",
  shortName: "Pryon",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://pryon.in",
  email: "info@pryontechnologies.com",
  tagline: "Technology That Moves Business Forward.",
  support: "Build smarter. Market better. Scale faster.",
  description:
    "Pryon Technologies builds websites, Shopify stores, custom software and AI automation for growing businesses, with SEO and AEO built in so your brand is found on Google and in AI answers.",
};

/*
 * PLACEHOLDERS: replace with real links before launch.
 * Shown in the footer only, never in structured data or llms.txt.
 * A social link stays plain text until its url is filled in.
 */
export const CONTACT = {
  socials: [
    { label: "LinkedIn", url: "" },
    { label: "Instagram", url: "" },
    { label: "X", url: "" },
  ],
};

/** Where we serve. `code` picks the flag, `location` is [latitude, longitude] on the globe. */
export const LOCATIONS: { code: "in" | "de" | "au" | "us" | "gb" | "ae"; label: string; name: string; type: "Country" | "City"; location: [number, number] }[] = [
  { code: "in", label: "India", name: "India", type: "Country", location: [21.1, 78.9] },
  { code: "de", label: "Germany", name: "Germany", type: "Country", location: [51.1, 10.4] },
  { code: "au", label: "Australia", name: "Australia", type: "Country", location: [-25.3, 133.8] },
  { code: "us", label: "US", name: "United States", type: "Country", location: [39.5, -98.4] },
  { code: "gb", label: "UK", name: "United Kingdom", type: "Country", location: [53.5, -2.2] },
  { code: "ae", label: "Dubai", name: "Dubai", type: "City", location: [25.2, 55.3] },
];

export const NAV = [
  { href: "/#solutions", label: "Solutions" },
  { href: "/#work", label: "Work" },
  { href: "/#why", label: "Why Pryon" },
  { href: "/#process", label: "Process" },
  { href: "/blog", label: "Blog" },
  { href: "/#faq", label: "FAQ" },
];

export type IconName = "globe" | "shopping-bag" | "search" | "code" | "bot" | "plug";

export const SERVICES: {
  icon: IconName;
  tag: string;
  title: string;
  desc: string;
  points: string[];
}[] = [
  {
    icon: "globe",
    tag: "Technology",
    title: "Website Development",
    desc: "Fast, secure, mobile-first websites that explain what you do and turn visitors into enquiries.",
    points: ["Business & brand websites", "Landing pages & microsites", "Core Web Vitals–tuned builds"],
  },
  {
    icon: "shopping-bag",
    tag: "Commerce",
    title: "Shopify Development",
    desc: "Shopify stores built to sell: clean themes, smooth checkout, and the right apps wired in.",
    points: ["Store setup & theme customisation", "Migrations to Shopify", "Apps, payments & WhatsApp flows"],
  },
  {
    icon: "search",
    tag: "Growth",
    title: "SEO & AEO",
    desc: "Technical SEO, content and structured data so you rank on Google and get cited in AI answers.",
    points: ["Technical & on-page SEO", "Answer-engine (AEO) optimisation", "Schema, content & reporting"],
  },
  {
    icon: "code",
    tag: "Business solutions",
    title: "Custom Software & Web Apps",
    desc: "Software shaped around how your business actually runs: platforms, portals and internal tools.",
    points: ["SaaS products & MVPs", "Booking, ordering & management systems", "Dashboards & admin panels"],
  },
  {
    icon: "bot",
    tag: "Automation",
    title: "AI & Automation",
    desc: "Automate the work that slows your business down: follow-ups, reporting, support and data entry.",
    points: ["Workflow automation", "WhatsApp & CRM automation", "AI assistants for everyday operations"],
  },
  {
    icon: "plug",
    tag: "Technology",
    title: "Integrations & Payments",
    desc: "Connect the tools you already use so data flows without copy-pasting between systems.",
    points: ["Payment gateways (Razorpay, Cashfree)", "WhatsApp, CRM & marketing tools", "Custom APIs & webhooks"],
  },
];

/**
 * The customer journey shown in the services section, one step per service (matched by `icon`).
 * The order matches SCREENS in components/JourneyScreens.tsx.
 */
export const JOURNEY: { icon: IconName; short: string; headline: string; screen: string }[] = [
  {
    icon: "search",
    short: "Search",
    headline: "Get found.",
    screen: "Example search for ceramic mugs, where an AI answer and the top result both point to the store",
  },
  {
    icon: "globe",
    short: "Website",
    headline: "Make the first visit count.",
    screen: "Example store home page shown on a laptop and a phone",
  },
  {
    icon: "shopping-bag",
    short: "Store",
    headline: "Sell without friction.",
    screen: "Example product page with a mug added to the cart",
  },
  {
    icon: "plug",
    short: "Payment",
    headline: "Get paid, cleanly.",
    screen: "Example checkout with UPI, card and net banking, then a payment received notice",
  },
  {
    icon: "bot",
    short: "Follow-up",
    headline: "Follow up on its own.",
    screen: "Example automatic order messages, ending with the customer ordering again",
  },
  {
    icon: "code",
    short: "Dashboard",
    headline: "Run it all from one place.",
    screen: "Example dashboard listing the day's orders and their status",
  },
];

/** `shot` is the photo in the Work section; `screen` is the flat screenshot in the carousel under the hero. */
export const PROJECTS = [
  {
    name: "Sessionora",
    url: "https://sessionora.com",
    kind: "Booking platform",
    shot: "/images/work-sessionora.jpg",
    shotAlt: "Sessionora shown on a laptop and a phone",
    screen: "/images/screen-sessionora.jpg",
    screenAlt: "Screenshot of sessionora.com",
    type: "Booking platform · SaaS",
    summary:
      "An all-in-one booking platform for organisations, teams and professionals: they publish slots, take bookings and meet over Google Meet.",
    tags: ["Slot management", "Google Meet links", "Razorpay subscriptions", "White-label"],
  },
  {
    name: "Ecommify",
    url: "https://ecommify.store",
    kind: "Online store platform",
    shot: "/images/work-ecommify.jpg",
    shotAlt: "Ecommify's website shown on a laptop beside a parcel and a mug",
    screen: "/images/screen-ecommify.jpg",
    screenAlt: "Screenshot of ecommify.store",
    type: "Online store platform · SaaS",
    summary:
      "A Shopify-style platform that lets merchants launch and run their own online store: catalogue, orders and payments in one place.",
    tags: ["Multi-store", "Catalogue & orders", "Online payments", "Merchant dashboard"],
  },
  {
    name: "Il Mondo",
    url: "https://il-mondo-leipzig.de",
    kind: "Restaurant website",
    shot: "/images/work-restaurant.jpg",
    shotAlt: "The Il Mondo restaurant website shown on a tablet on a dining table",
    screen: "/images/screen-il-mondo.jpg",
    screenAlt: "Screenshot of the Il Mondo restaurant website",
    type: "Restaurant website · Online ordering",
    summary:
      "The website for Il Mondo, an Italian and Indian restaurant in Leipzig: guests browse the menu, order online and request a table.",
    tags: ["Online menu", "Online ordering", "Table reservations", "Customer sign-in"],
  },
  {
    name: "Tiro Mobile Tyres",
    url: "https://www.tiromobiletyres.com",
    kind: "Mobile tyre fitting",
    shot: "/images/screen-tiro.jpg",
    shotAlt: "Screenshot of the Tiro Mobile Tyres website",
    shotTop: true,
    screen: "/images/screen-tiro.jpg",
    screenAlt: "Screenshot of tiromobiletyres.com",
    type: "Online tyre store · Booking",
    summary:
      "An online tyre shop for a Melbourne mobile fitting service: customers search by size or vehicle, compare brands at a fitted price and book a time at their home or work.",
    tags: ["Search by tyre size", "Fitted pricing", "Online booking", "Stock by location"],
  },
  {
    name: "Smart Move Education Group",
    url: "https://smartmove-eg.com",
    kind: "Education consultancy",
    shot: "/images/screen-smartmove.jpg",
    shotAlt: "Screenshot of the Smart Move Education Group website",
    shotTop: true,
    screen: "/images/screen-smartmove.jpg",
    screenAlt: "Screenshot of smartmove-eg.com",
    type: "Education consultancy website",
    summary:
      "The website for a consultancy that helps students get into UK universities: visitors explore courses, read the blog and events, and start an application.",
    tags: ["Course listings", "Application enquiries", "Blog & events", "Partner enquiries"],
  },
  {
    name: "Mattress Fitness",
    url: "https://mattressfitness.com",
    kind: "Mattress store",
    shot: "/images/screen-mattress-fitness.jpg",
    shotAlt: "Screenshot of the Mattress Fitness online store",
    shotTop: true,
    screen: "/images/screen-mattress-fitness.jpg",
    screenAlt: "Screenshot of mattressfitness.com",
    type: "Online store · Shopify",
    summary:
      "A Shopify store for a mattress retailer in Cypress, Texas: shoppers browse leading brands, take a sleep quiz and check delivery for their ZIP code.",
    tags: ["Shopify store", "Sleep quiz", "Brand collections", "Delivery by ZIP"],
  },
];

export const PARTNERS = [
  { name: "Shopify Partners", src: "/partners/shopify.png", h: 26, href: "https://www.shopify.com/partners" },
  { name: "Meta", src: "/partners/meta.png", h: 32, href: "https://www.facebook.com/business" },
  { name: "Google", src: "/partners/google.png", h: 48, href: "https://www.google.com/adsense/start/" },
  { name: "Razorpay", src: "/partners/razorpay.svg", h: 24, href: "https://razorpay.com/" },
  { name: "Cashfree Payments", src: "/partners/cashfree.png", h: 34, href: "https://www.cashfree.com/" },
  { name: "AiSensy", src: "/partners/aisensy.png", h: 24, href: "https://aisensy.com/" },
  { name: "AiTrillion", src: "/partners/aitrillion.png", h: 40, href: "https://www.aitrillion.com/" },
  { name: "XIRCLS", src: "/partners/xircls.png", h: 52, href: "https://www.xircls.com/" },
];

export const WHY = [
  {
    icon: "layers",
    title: "One team, idea to launch",
    desc: "Design, development, SEO and automation under one roof, so nothing gets lost between agencies.",
  },
  {
    icon: "search",
    title: "Built to be found",
    desc: "SEO and AEO are part of the build, not an add-on: clean markup, structured data and fast pages from day one.",
  },
  {
    icon: "message",
    title: "Plain-language communication",
    desc: "You get clear scopes, honest timelines and regular updates, with no jargon and no surprises.",
  },
  {
    icon: "key",
    title: "You own what we build",
    desc: "Your code, content, domains and accounts stay yours. No lock-in.",
  },
  {
    icon: "life-buoy",
    title: "Support after launch",
    desc: "We stay on for fixes, improvements and growth once the project is live.",
  },
] as const;

export const STEPS = [
  { title: "Discover", desc: "A free call to understand your business, goals and constraints. You leave with a clear next step, hire us or not." },
  { title: "Plan", desc: "We turn it into a written scope, timeline and fixed quote, so you know what you get and what it costs." },
  { title: "Build", desc: "We design and develop in short cycles, with previews you can review and feedback we act on." },
  { title: "Launch & grow", desc: "We launch, measure and keep improving: search visibility, conversion and automation." },
];

export const FAQS = [
  {
    q: "What does Pryon Technologies do?",
    a: "Pryon Technologies is a technology company that builds websites, Shopify stores, custom software and AI automation for growing businesses, and optimises them for SEO and AEO so they get found on Google and in AI-generated answers.",
  },
  {
    q: "What is AEO and how is it different from SEO?",
    a: "SEO helps your pages rank in search results. AEO (answer engine optimisation) helps AI tools such as ChatGPT, Gemini and Perplexity understand and cite your business in their answers. We do both: clear content structure, schema markup, fast pages and consistent business information.",
  },
  {
    q: "Can you build and set up my Shopify store?",
    a: "Yes. We set up Shopify stores, customise themes, migrate existing stores, and connect payment gateways, WhatsApp and marketing apps so your store is ready to sell.",
  },
  {
    q: "Do you build custom software, web apps and SaaS products?",
    a: "Yes. We have built booking platforms, online store platforms and restaurant management software. We can take a product from idea to MVP to a scalable platform, or build internal tools around your existing process.",
  },
  {
    q: "How much does a website or app cost?",
    a: "It depends on scope. After a free discovery call we send a written scope and a fixed quote, so you know the cost before any work begins.",
  },
  {
    q: "How long does a project take?",
    a: "A business website typically takes a few weeks and a Shopify store is similar. Custom software depends on scope. We confirm the timeline in writing before we start.",
  },
  {
    q: "What can be automated in my business?",
    a: "Common examples are lead capture and follow-ups, WhatsApp messages, order and booking notifications, CRM updates, invoices and reports. If a task is repetitive and rule-based, it can usually be automated.",
  },
  {
    q: "Do you offer support after launch?",
    a: "Yes. We offer ongoing support and improvement after launch, including fixes, performance and SEO work, and new features.",
  },
];
