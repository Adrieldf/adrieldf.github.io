/**
 * All copy and facts for the home page.
 * `todo` entries are notes for Adriel: they show as dashed boxes in `npm run dev`
 * and are never part of the exported site.
 */

export interface Link {
  label: string;
  href: string;
}

export interface Clip {
  /** Path without extension; .webm and .mp4 must both exist. */
  src: string;
  still: string;
  /** Seconds. The loop runs from start to end, skipping menus and results. */
  start?: number;
  end?: number;
}

export type DrawingId = "highway" | "sprites" | "arrows" | "packs";

export interface CaseStudy {
  id: string;
  title: string;
  summary: string;
  hardPart: string;
  stack: string[];
  links: Link[];
  clip: Clip;
  drawing: DrawingId;
}

export interface Game {
  title: string;
  line: string;
  context: string;
  image: string;
  links: Link[];
}

export const profile = {
  name: "Adriel Izoton de Faci",
  headline: "I build interactive 3D for the web.",
  /** The middle part links to the section that backs it up. */
  intro: {
    before: "I’m Adriel, a senior web engineer working with React, Three.js and ",
    link: { label: "AI coding agents", href: "#process" },
    after: ". This room is real-time, so go ahead and rearrange it.",
  },
  location: "Oshawa, Ontario",
  url: "https://adrieldf.github.io",
  email: "adriel.idf@gmail.com",
  linkedin: "https://www.linkedin.com/in/adrieldf/",
  github: "https://github.com/Adrieldf",
  itch: "https://adrieldf.itch.io",
  repo: "https://github.com/Adrieldf/adrieldf.github.io",
} as const;

export const seo = {
  title: "Adriel Izoton de Faci, senior web engineer for interactive 3D",
  description:
    "Senior web engineer specialising in interactive and 3D experiences with React, TypeScript and Three.js. Rearrange a real-time room, then see the work.",
} as const;

export const caseStudies: CaseStudy[] = [
  {
    id: "tubehero",
    title: "TubeHero",
    summary:
      "A tribute to Guitar Hero that runs in the browser. Pick a YouTube video and it becomes a playable song, with the notes flying toward you down a 3D highway.",
    hardPart:
      "Many systems have to work as one. YouTube playback sync, chart generation, note highway rendering, hit detection, combos and scoring all have to agree on the same moment in the song, and it still has to be fun first.",
    stack: ["Next.js", "React", "TypeScript", "Three.js"],
    links: [{ label: "Play TubeHero", href: "https://tubehero.vercel.app" }],
    clip: { src: "/projects/tubehero", still: "/projects/tubehero_still.webp", start: 6.7 },
    drawing: "highway",
  },
  {
    id: "cozy-farm",
    title: "Cozy Farm",
    summary:
      "A farming game made of flat pixel-art sprites standing in a real 3D world, on an engine I built with Three.js.",
    hardPart:
      "A sprite has no depth, so I had to give it some. Placing each one in 3D space lets it cast dynamic shadows and lets the camera move around the farm, while the pixel art keeps its look.",
    stack: ["Next.js", "React", "TypeScript", "Three.js"],
    links: [{ label: "Visit the farm", href: "https://cozy-farm-phi.vercel.app" }],
    clip: { src: "/projects/cozy_farm", still: "/projects/cozy_farm_still.webp" },
    drawing: "sprites",
  },
  {
    id: "tube-tube-revolution",
    title: "Tube Tube Revolution",
    summary:
      "TubeHero’s dancing sibling and a tribute to Dance Dance Revolution. Arrows scroll up in time with any YouTube song you pick, and you hit them on the beat.",
    hardPart:
      "It lives in the same project as TubeHero but plays completely differently, so rhythm judging, combos and scoring had to be rethought around the same music sync. The misses in the clip are mine. I’m really bad at this game.",
    stack: ["Next.js", "React", "TypeScript", "Three.js"],
    links: [{ label: "Dance to a song", href: "https://tubehero.vercel.app/revolution" }],
    clip: {
      src: "/projects/tubehero_revolution",
      still: "/projects/tubehero_revolution_still.webp",
      start: 3.9,
      end: 10.5,
    },
    drawing: "arrows",
  },
  {
    id: "movies-pack-opener",
    title: "Movies Pack Opener",
    summary:
      "Mystery card packs you open online. It started with movies and grew to games, music, anime, Pokémon and more. Streamers can bring the openings into their Twitch streams.",
    hardPart:
      "The cards don’t exist until you open a pack. They’re generated from data I fetch from free public APIs, then handed to an opening animation that has to feel worth repeating.",
    stack: ["Next.js", "React", "TypeScript", "Twitch"],
    links: [
      { label: "Open a pack", href: "https://adrieldf.github.io/movies-pack-opener-app/" },
      { label: "Source code", href: "https://github.com/Adrieldf/movies-pack-opener-app" },
    ],
    clip: {
      src: "/projects/movies_pack_opener",
      still: "/projects/movies_pack_opener_still.webp",
      start: 6.2,
    },
    drawing: "packs",
  },
];

export const practicalTool = {
  title: "Minecraft Resource Pack Merger",
  summary:
    "A small tool for people who run Minecraft servers. It merges several resource packs into one ZIP, hosts it through Dropbox, generates the SHA‑1 hash, and copies the values your server config needs.",
  stack: ["Next.js", "React", "TypeScript"],
  image: "/projects/mc_resource_pack_merger.png",
  links: [
    { label: "Merge some packs", href: "https://adrieldf.github.io/mc-resource-pack-merger/" },
    { label: "Source code", href: "https://github.com/Adrieldf/mc-resource-pack-merger" },
  ] satisfies Link[],
} as const;

export interface Role {
  title: string;
  company: string;
  dates: string;
  what: string;
}

export const experience = {
  lead: "I’ve been writing software for more than ten years. For nearly eight of them I worked on 3D interior-design software that runs in the browser.",
  company: "Cyncly",
  role: "Senior Web Developer",
  roleNote: "senior since June 2022",
  start: { label: "Sep 2018", iso: "2018-09" },
  end: { label: "Jul 2026", iso: "2026-07" },
  products: ["Spaces Flex", "Mooble"],
  body: {
    before: "Worked on Spaces Flex and ",
    link: { label: "Mooble", href: "https://planner.mooble.com/ca/design/Draft" },
    after:
      ", which let people design their dream home on the web, see it in 3D, and buy what they need from a retailer to make it real.",
  },
  highlightsTitle: "Highlights from Spaces Flex:",
  highlights: [
    "Built a new material tool that applies several materials to a single construction object.",
    "Broke up the largest legacy component of the 3D engine into a modular design.",
    "Brought unit testing to that legacy engine code to improve its quality.",
  ],
  mentoring: "Mentored more than 40 developers across international teams, through code reviews and technical workshops.",
  /** Newest first. */
  education: [
    { title: "Post-Graduate Diploma in Game Design", school: "Unyleya", dates: "2022" },
    {
      title: "Diploma in System Analysis and Development",
      school: "University of Caxias do Sul (UCS)",
      dates: "2015 to 2021",
    },
  ],
  /** Newest first. */
  earlier: [
    {
      title: "Web Developer",
      company: "Cyncly",
      dates: "Aug 2020 to Jun 2022",
      what: "Moved into the 3D engine, and helped build the new React interface.",
    },
    {
      title: "Junior Web Developer",
      company: "Cyncly",
      dates: "Sep 2018 to Aug 2020",
      what: "Full-stack features in C# and TypeScript, plus custom tools for the other developers.",
    },
    {
      title: "Junior ASP.NET Developer",
      company: "TCS Sistemas",
      dates: "Dec 2016 to Sep 2018",
      what: "CRM features and bank integrations for a union management platform.",
    },
    {
      title: "Programming Intern",
      company: "TCS Sistemas",
      dates: "Jun 2016 to Dec 2016",
      what: "Features, bug fixes and database work in C# and ASP.NET.",
    },
  ] satisfies Role[],
} as const;

export const aiWorkflow = {
  body: [
    "I use AI as part of how I engineer, much as I’d use any strong tool. It’s good at first drafts, repetitive changes and exploring options quickly.",
    "The parts that make software hold up stay with me: the architecture, the review and the quality bar. If it ships under my name, I own it.",
  ],
  made: {
    summary: "How this page was made",
    intro:
      "I wrote the brief: the concept, the content, the constraints and the quality bar. An AI coding agent, Claude, proposed the design for my approval, then wrote and tested the code.",
    stack: [
      { name: "Next.js, React and TypeScript", use: "exported as static files to GitHub Pages" },
      { name: "Three.js and React Three Fiber", use: "the living room, with models, materials and light all generated in code rather than downloaded" },
      { name: "Plain CSS and SVG", use: "layout, transitions and the line drawings, including the floor plan you see first" },
    ],
  },
} as const;

export interface Measurement {
  label: string;
  value: string;
}

/** Filled in from real runs against the exported build. */
export const measurements: { note: string; items: Measurement[] } = {
  note: "Measured on the finished build, served locally. All but the last are the median of seven first-visit Lighthouse runs, simulating a mid-range phone on slow 4G.",
  items: [
    { label: "Performance", value: "95 / 100" },
    { label: "Accessibility", value: "100 / 100" },
    { label: "Largest content painted", value: "1.0 s" },
    { label: "Layout shift", value: "0" },
    { label: "JavaScript before the 3D loads", value: "139 KB" },
  ],
};

const itch = (slug: string): Link => ({ label: "Play", href: `https://adrieldf.itch.io/${slug}` });
const source = (repo: string): Link => ({ label: "Source", href: `https://github.com/${repo}` });

export const gamesIntro =
  "I also make games in Unity, many of them in a few days for a game jam. That’s where my instincts for real-time 3D and interaction come from: frame budgets, input that feels right, and knowing when something is fun.";

export const games: Game[] = [
  {
    title: "Purrfect Pizza & Fish Delivery",
    line: "A cat times its deliveries and tries not to fall into holes. Made solo in 48 hours.",
    context: "Ludum Dare 53 Compo: 337th of 2308 overall, 188th for Humor",
    image: "/projects/purrfect_pizza_and_fish_delivery.png",
    links: [itch("purrfect-pizza-fish-delivery"), source("Adrieldf/ProjectDelivery")],
  },
  {
    title: "Grapple Against Time",
    line: "Swing through an asteroid field on a grappling hook to find oxygen.",
    context: "Three jams at once: 22nd in Mini Jam 130, 69th in Lv.99, 87th in Gamedev.js",
    image: "/projects/grapple_against_time.png",
    links: [itch("grapple-against-time"), source("Adrieldf/ProjectLunar")],
  },
  {
    title: "Dino Survival",
    line: "3D survival against dinosaurs, with levelling, power-ups and an online leaderboard.",
    context: "Mobile",
    image: "/projects/dino_survival.jpeg",
    links: [source("Adrieldf/ProjectDino")],
  },
  {
    title: "SkyRunner",
    line: "A 3D infinite runner: an astronaut, falling meteors and a global leaderboard.",
    context: "Mobile, formerly on Google Play",
    image: "/projects/skyrunner.png",
    links: [{ label: "Download", href: "https://apkpure.com/br/skyrunner/com.adrielgames.skyrunner" }],
  },
  {
    title: "Rock Paper Scissors Lies",
    line: "The computer gives you hints. Most of them are lies. Art and music by me.",
    context: "Community Game Jam, 7 days",
    image: "/projects/rock_paper_scissors_lies.png",
    links: [itch("rock-paper-scissors-lies"), source("Adrieldf/CommunityJam19")],
  },
  {
    title: "Game Invaders",
    line: "A shoot ’em up where you clear the bugs so a stable game can ship.",
    context: "Solo jam, 72 hours",
    image: "/projects/game_invaders.png",
    links: [itch("game-invaders"), source("Adrieldf/LudumDare49")],
  },
  {
    title: "Bob, The Robot",
    line: "A puzzle platformer where you rewind time to get through. Made with a friend.",
    context: "Game jam, theme: Rewind",
    image: "/projects/bob_the_robot.png",
    links: [itch("bob-the-robot"), source("Adrieldf/ProjectRewind")],
  },
  {
    title: "Sam the Slime Slayer",
    line: "Slay slimes in waves and pay for each upgrade with your own health.",
    context: "Ludum Dare 44, theme: Your life is currency",
    image: "/projects/sam_the_slime_slayer.png",
    links: [itch("sam-the-slime-slayer"), source("Adrieldf/LudumDare44")],
  },
  {
    title: "Run Cockroach Run",
    line: "An infinite runner played, menus included, with only two buttons.",
    context: "Two Button Game Jam",
    image: "/projects/run_cockroach_run.png",
    links: [itch("run-cockroach-run"), source("patrickprz/2btngamejam")],
  },
  {
    title: "Cactus Care",
    line: "A clicker about growing cacti, one tap at a time.",
    context: "Mobile, formerly on Google Play",
    image: "/projects/cactus_care.png",
    links: [{ label: "Download", href: "https://apkpure.com/br/cactus-care/com.adrielgames.cactuscare" }],
  },
];

export const contact = {
  heading: "Tell me what you’re building.",
  body: "I’m open to full-time and contract work: remote, hybrid or on-site. I’m in Oshawa, Ontario, and email is the quickest way to reach me.",
  links: [
    { label: "LinkedIn", href: profile.linkedin },
    { label: "GitHub", href: profile.github },
    { label: "Itch.io", href: profile.itch },
  ] satisfies Link[],
} as const;
