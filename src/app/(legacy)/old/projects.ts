// Frozen project data for the /old page. The new site has its own data file.
export enum RetroColor {
  Blue = "#3b82f6",
  White = "#ffffff",
  Green = "#22c55e",
  Purple = "#a855f7",
  Pink = "#ec4899",
  Orange = "#f97316",
  Indigo = "#6366f1",
  Cyan = "#06b6d4",
  Red = "#fa5c5c",
}

export interface Project {
  id: number;
  title: string;
  desc: string;
  tags: string[];
  image?: string;
  // Base path (no extension) of a looping preview clip; .webm and .mp4 must both exist. `image` is used as its poster.
  video?: string;
  color: RetroColor;
  gameLink?: string;
  sourceLink?: string;
}

export const projects: Project[] = [
  {
    id: 16, title: "Tube Tube Revolution",
    desc: "A tribute to the Dance Dance Revolution games, living in the same project as TubeHero but with a completely different approach: arrows scroll up the screen in sync with any YouTube song you pick, and you hit them on the beat. Built with Next.js, React, TypeScript and Three.js, with rhythm judging, combos and scoring working alongside the music sync. Note: yes, I know I am really bad at DDR games lol.",
    tags: ["React", "Next.js", "TS", "Three.js", "Web", "Game", "AI"], color: RetroColor.Pink,
    image: "/projects/tubehero_revolution_poster.jpg",
    video: "/projects/tubehero_revolution",
    gameLink: "https://tubehero.vercel.app/revolution"
  },
  {
    id: 15, title: "TubeHero",
    desc: "A tribute to Guitar Hero that runs in the browser and turns YouTube videos into playable songs, with the notes flying toward you in a 3D scene. Built with Next.js, React, TypeScript and Three.js, it combines many systems working together - YouTube playback sync, chart generation, note highway rendering, hit detection, combos and scoring - all tuned to keep the fun in first place.",
    tags: ["React", "Next.js", "TS", "Three.js", "Web", "3D", "Game", "AI"], color: RetroColor.Cyan,
    image: "/projects/tubehero_poster.jpg",
    video: "/projects/tubehero",
    gameLink: "https://tubehero.vercel.app"
  },
  {
    id: 1, title: "Minecraft Resource Pack Merger",
    desc: "A sophisticated web application designed to merge multiple Minecraft resource packs into a single, optimized ZIP file. It features a modern Minecraft-styled UI, integration with Dropbox for reliable hosting, automatic SHA-1 hash generation, and one-click clipboard copying for easy server configuration setup.",
    tags: ["React", "Next.js", "TS", "Web", "Minecraft", "Tool", "AI"], color: RetroColor.Green,
    image: "/projects/mc_resource_pack_merger.png",
    gameLink: "https://adrieldf.github.io/mc-resource-pack-merger/",
    sourceLink: "https://github.com/Adrieldf/mc-resource-pack-merger"
  },
  {
    id: 0, title: "Cozy Farm",
    desc: "A charming farming game built with a custom-developed Three.js engine. Taking an existing pixel art spritesheet, I used Three.js to create a 2.5D rendering style: the flat 2D sprites are placed in a real 3D world, giving them simulated depth, dynamic shadows and a camera that can move around the farm, while keeping the cozy pixel art look intact.",
    tags: ["React", "Next.js", "TS", "Three.js", "2D", "3D", "AI"], color: RetroColor.Orange,
    image: "/projects/cozy_farm_poster.jpg",
    video: "/projects/cozy_farm",
    gameLink: "https://cozy-farm-phi.vercel.app"
  },
  {
    id: 3, title: "Movies Pack Opener",
    desc: "A fun web application built with Next.js and React that simulates opening mystery card packs online. It started with movies, but now has lots of packs from other categories like games, music, anime, Pokémon and more, using free public APIs to fetch the data and generate the cards. It also integrates with Twitch, so streamers can bring pack openings into their live streams. Features dynamic animations and a satisfying pack opening experience.",
    tags: ["React", "Next.js", "TS", "Web", "AI"], color: RetroColor.Pink,
    image: "/projects/movies_pack_opener_poster.jpg",
    video: "/projects/movies_pack_opener",
    gameLink: "https://adrieldf.github.io/movies-pack-opener-app/",
    sourceLink: "https://github.com/Adrieldf/movies-pack-opener-app"
  },
  {
    id: 4, title: "Dino Survival",
    desc: "3D survival game with dinosaurs. The player can collect xp gems to level up and become stronger, battle other dinosaurs and gather power ups to get temporary boosts. Also features an online leaderboard for players to compete for the best score.",
    tags: ["Unity", "C#", "3D", "Mobile"], color: RetroColor.Blue,
    image: "/projects/dino_survival.jpeg",
    sourceLink: "https://github.com/Adrieldf/ProjectDino"
  },
  {
    id: 5, title: "Web Portfolio",
    desc: "A fully responsive and interactive personal portfolio website showcasing my game development and programming journey. Built with Next.js, React, and TypeScript, featuring a dynamic 3D environment powered by Three.js and smooth, retro-inspired UI animations.",
    tags: ["React", "Next.js", "TS", "Web", "Three.js"], color: RetroColor.White,
    image: "/projects/web_portfolio.png",
    sourceLink: "https://github.com/Adrieldf/adrieldf.github.io"
  },
  {
    id: 6, title: "Purrfect Pizza & Fish Delivery",
    desc: "Game made for Ludum Dare 53 Compo (48 hours and from scratch) about a cat that needs to time the deliveries correctly and not fall into holes to score. With 2308 submissions my game got the 337th position overall and the best results were on Humor and Theme with 188th and 203rd respectively.",
    tags: ["Unity", "C#", "2D", "Web", "Game Jam"], color: RetroColor.Green,
    image: "/projects/purrfect_pizza_and_fish_delivery.png",
    gameLink: "https://adrieldf.itch.io/purrfect-pizza-fish-delivery",
    sourceLink: "https://github.com/Adrieldf/ProjectDelivery"
  },
  {
    id: 7, title: "Grapple Against Time",
    desc: "A 2D physics game where the player needs to use a grappling hook to swing through an asteroid field to find oxygen cans that are scattered from the spaceship explosion. This game was made for 3 game jams at the same time, taking into consideration the theme and restrictions of all of them. The overall results were: Mini Jam 130: 22nd position, Gamedev.js Jam: 87th position and Lv.99 Game Jam: 69th position.",
    tags: ["Unity", "C#", "2D", "Web", "Game Jam"], color: RetroColor.Purple,
    image: "/projects/grapple_against_time.png",
    gameLink: "https://adrieldf.itch.io/grapple-against-time",
    sourceLink: "https://github.com/Adrieldf/ProjectLunar"
  },
  {
    id: 8, title: "Game Invaders",
    desc: "A 2D shoot‘em up where the player needs to kill all the “bugs” helping to “publish” a stable game. Inspired by games like Space Invaders and Chicken Invaders. The jam theme was Unstable and the game was made by myself in 72 hours from scratch.",
    tags: ["Unity", "C#", "2D", "Windows", "Game Jam"], color: RetroColor.Pink,
    image: "/projects/game_invaders.png",
    gameLink: "https://adrieldf.itch.io/game-invaders",
    sourceLink: "https://github.com/Adrieldf/LudumDare49"
  },
  {
    id: 9, title: "Bob, The Robot",
    desc: "A 2D platform game created together with a friend where we did all the assets, design and code. The jam theme was Rewind and the main mechanic of the game is to rewind time to solve the puzzles and progress through the game.",
    tags: ["Unity", "C#", "2D", "Windows", "Game Jam"], color: RetroColor.Orange,
    image: "/projects/bob_the_robot.png",
    gameLink: "https://adrieldf.itch.io/bob-the-robot",
    sourceLink: "https://github.com/Adrieldf/ProjectRewind"
  },
  {
    id: 10, title: "Cactus Care",
    desc: "A 2D clicker game where the player can grow cacti plants to progress through the game and farm points. I’ve released this game a while ago on Google Play Store but with the recent policy changes it has become obsolete and it’s not available to download anymore through the store.",
    tags: ["Unity", "C#", "2D", "Mobile"], color: RetroColor.Cyan,
    image: "/projects/cactus_care.png",
    gameLink: "https://apkpure.com/br/cactus-care/com.adrielgames.cactuscare",
  },
  {
    id: 11, title: "Rock Paper Scissors Lies",
    desc: "Game created for the international Community Game Jam with the theme The game is a liar in a 7-day duration. Available in web and Windows versions, the game is about rock-paper-scissors battles where the computer gives you hints that are mostly lies, and your goal is to win as many times as possible against your enemy. It features retro graphics and music, both created entirely by me during the jam.",
    tags: ["Unity", "C#", "2D", "Web", "Game Jam"], color: RetroColor.Red,
    image: "/projects/rock_paper_scissors_lies.png",
    gameLink: "https://adrieldf.itch.io/rock-paper-scissors-lies",
    sourceLink: "https://github.com/Adrieldf/CommunityJam19"
  },
  {
    id: 12, title: "SkyRunner",
    desc: "A 3D infinite runner game where the player is an astronaut that runs on platforms from falling meteors and can collect coins to unlock new cosmetic items. The objective is to get as far as possible to become the number one rank on the global leaderboard. I’ve released this game a while ago on Google Play Store but with the recent policy changes it has become obsolete and it’s not available to download anymore through the store.",
    tags: ["Unity", "C#", "3D", "Mobile"], color: RetroColor.Blue,
    image: "/projects/skyrunner.png",
    gameLink: "https://apkpure.com/br/skyrunner/com.adrielgames.skyrunner",

  },
  {
    id: 13, title: "Sam the Slime Slayer",
    desc: " A 2D action survival game where the player slays slimes to survive and choose upgrades that cost health to get stronger after defeating each wave. This game was made for the Ludum Dare 44 with the theme 'Your life is currency'. ",
    tags: ["Unity", "C#", "2D", "Web", "Game Jam"], color: RetroColor.White,
    image: "/projects/sam_the_slime_slayer.png",
    gameLink: "https://adrieldf.itch.io/sam-the-slime-slayer",
    sourceLink: "https://github.com/Adrieldf/LudumDare44"

  },
  {
    id: 14, title: "Run Cockroach Run",
    desc: "A 2D infinite runner game made for the Two Button Game Jam where the whole game (and menus) needed to be playable using only two buttons. ",
    tags: ["Unity", "C#", "2D", "Web", "Game Jam"], color: RetroColor.Green,
    image: "/projects/run_cockroach_run.png",
    gameLink: "https://adrieldf.itch.io/run-cockroach-run",
    sourceLink: "https://github.com/patrickprz/2btngamejam"
  }
];
