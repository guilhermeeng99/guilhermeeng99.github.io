import bestOf2021Image from '~/assets/images/awards/google_play_best_of_2021.webp';
import acceleratorImage from '~/assets/images/awards/indie_games_accelerator.webp';
import fundImage from '~/assets/images/awards/indie_games_fund.webp';
import bluBiImage from '~/assets/images/projects/blu_bi_preview.webp';
import boozeImage from '~/assets/images/projects/booze_preview.webp';
import breathbarImage from '~/assets/images/projects/breathbar_preview.webp';
import capyImage from '~/assets/images/projects/capy_preview.webp';
import cupsImage from '~/assets/images/projects/cups_preview.webp';
import dropImage from '~/assets/images/projects/drop_preview.webp';
import farmImage from '~/assets/images/projects/farm_preview.webp';
import financoImage from '~/assets/images/projects/financo_preview.webp';
import harvestImage from '~/assets/images/projects/harvest_preview.webp';
import iNeverImage from '~/assets/images/projects/INever_preview.webp';
import investancoImage from '~/assets/images/projects/investanco_preview.webp';
import magicSortImage from '~/assets/images/projects/magic_sort_preview.webp';
import miaImage from '~/assets/images/projects/mia_preview.webp';
import movementChallengeImage from '~/assets/images/projects/movement_challenge_preview.webp';
import parrotImage from '~/assets/images/projects/parrot_preview.webp';
import rabitImage from '~/assets/images/projects/rabit_preview.webp';
import timebuddyImage from '~/assets/images/projects/timebuddy_preview.webp';
import toolzyImage from '~/assets/images/projects/toolzy_preview.webp';
import vdxImage from '~/assets/images/projects/vdx_preview.webp';
import { site } from './site';
import type { Award, Company, Project } from './types';

// Every project links to its company site, exactly like the Flutter ProjectCompany enum.
const bluStudios = { name: 'Blu Studios', url: 'https://blury.studio/' } as const satisfies Company;

const magicSort = {
  id: 'magic_sort',
  name: 'Magic Sort',
  description:
    "Hybrid casual puzzle game built in partnership with Wildlife Studios. Selected for Google Play's Indie Games Accelerator 2024 and reached 1M+ downloads, powered by live-ops-driven monetization and engagement systems.",
  details: [
    "Led the team's UI architecture and shipped a high-performance Flutter codebase tuned for low-end Android devices.",
    'Reduced frame build time, memory footprint, and frame jank via deep profiling, rendering optimizations, and targeted refactors.',
    'Built monetization and content-delivery pipelines using Firebase Remote Config and A/B testing, lifting engagement and revenue per session.',
    'Implemented event-driven state management with feature isolation, enabling fast, scalable Live Ops releases without regressions.',
  ],
  technologies: ['Flutter', 'Firebase', 'Riverpod', 'GetX', 'Remote Config'],
  image: magicSortImage,
  imageAlt: site.a11y.projectImageAlt('Magic Sort'),
  featured: true,
  metric: '1M+',
  award: {
    label: 'Indie Games Accelerator',
    title: 'Indie Games Accelerator',
    year: 2024,
    summary: 'Blu Studios was one of 60 studios worldwide in the 2024 class.',
    details: [
      "The Indie Games Accelerator is Google Play's 10-week program for small game studios that want to grow their business. It brings online masterclasses, mentorship on technical development, gameplay and team leadership, and access to gaming experts from Google and leading studios.",
      'Google received so many strong applications that it doubled the 2024 class from 30 to 60 studios. Blu Studios was selected as one of the studios from the Americas.',
    ],
    contribution:
      'I led the UI architecture of Magic Sort and tuned its Flutter codebase for low-end Android devices.',
    image: acceleratorImage,
    imageAlt: "Google Play's Indie Games Accelerator, meet the class of 2024",
    url: 'https://android-developers.googleblog.com/2024/03/meet-class-of-2024-for-google-play-indie-games-accelerator.html',
  },
  company: bluStudios,
  links: [
    { kind: 'googlePlay', url: 'https://play.google.com/store/apps/details?id=com.blu.wsp' },
    { kind: 'appStore', url: 'https://apps.apple.com/app/id6481261917' },
    { kind: 'appMagic', url: 'https://appmagic.rocks/google-play/magic-sort/com.blu.wsp' },
  ],
} as const satisfies Project;

const rabit = {
  id: 'rabit',
  name: 'Rabit',
  description:
    'Gamified habit tracker that reached 5M+ downloads worldwide and earned a Google Play Best of 2021 selection. Turns daily routines into streaks worth keeping through delightful UX and behavior-driven engagement loops.',
  details: [
    'Developed the core engagement systems: push notifications, streak logic, Firestore sync, and high-performance animated UI.',
    'Built data-driven retention features (cohort analysis, behavioral nudges, personalized reminder windows) that meaningfully lifted D1 and D7 retention.',
    'Tuned rendering and animation pipelines for smooth performance on low-end Android devices.',
  ],
  technologies: ['Flutter', 'Firebase', 'Firestore', 'FCM', 'GetX'],
  image: rabitImage,
  imageAlt: site.a11y.projectImageAlt('Rabit'),
  featured: true,
  metric: '5M+',
  award: {
    label: 'Google Play Best',
    title: "Google Play's Best of 2021",
    year: 2021,
    summary: 'A winner in the Best Everyday Essentials category.',
    details: [
      "Google Play's Best of awards highlight the apps and games that stood out on the store each year.",
      'In 2021, Rabit was named one of the U.S. winners in Best Everyday Essentials, next to Blossom and PhotoRoom.',
    ],
    contribution:
      'I built the core engagement systems of Rabit: push notifications, streaks, Firestore sync and the animated interface.',
    image: bestOf2021Image,
    imageAlt: "Google Play's Best of 2021 trophy",
    url: 'https://blog.google/products-and-platforms/platforms/google-play/google-plays-best-of-2021/',
  },
  company: bluStudios,
  links: [
    { kind: 'googlePlay', url: 'https://play.google.com/store/apps/details?id=com.blu.rabito' },
    { kind: 'appStore', url: 'https://apps.apple.com/app/id1512605216' },
    { kind: 'appMagic', url: 'https://appmagic.rocks/google-play/rabit/com.blu.rabito' },
  ],
} as const satisfies Project;

const financo = {
  id: 'financo',
  name: 'Financo',
  description:
    'Cross-platform personal finance manager with AI-powered natural-language entry. Users describe expenses via text, receipt photos, or voice, and Vertex AI Gemini parses them into structured transactions for one-tap confirmation. Targets Android and Web.',
  details: [
    'Built on Clean Architecture with feature-first layering (domain/data/presentation).',
    'Implemented multi-account management (checking + credit cards with linking), hierarchical categorization, cross-account transfers, recurring bills with auto-generation, CSV bulk import, and a dashboard with month/year filters, income-vs-expense summaries, category breakdowns, and evolution charts.',
    'Backed by Cloud Functions (Node.js 22 + TypeScript) running Vertex AI Gemini for the multimodal chat pipeline (text, image, voice transcription).',
    'Stack: flutter_bloc (Cubits + Blocs) • go_router • get_it • Firebase Auth + Google Sign-In • Cloud Firestore (sync) • Drift/SQLite (offline) • FCM + flutter_local_notifications (overdue-bill alerts) • fl_chart • dartz (Either<Failure, T>) • slang i18n.',
    'Spec-driven workflow with markdown contracts per feature.',
    'Layered testing with mocktail + bloc_test + fake_cloud_firestore.',
    'CI/CD via GitHub Actions signs and deploys Android + Web on every push to main.',
  ],
  technologies: ['Flutter', 'BLoC', 'Vertex AI', 'Firestore', 'Cloud Functions'],
  image: financoImage,
  imageAlt: site.a11y.projectImageAlt('Financo'),
  featured: true,
  links: [{ kind: 'github', url: 'https://github.com/guilhermeeng99/financo' }],
} as const satisfies Project;

const capy = {
  id: 'capy',
  name: 'Capy',
  description:
    'AI-powered self-care companion built around a virtual pet that grows with the user. Combines habit tracking, mood journaling, and context-aware conversations powered by OpenAI APIs to make daily wellness feel personal.',
  details: [
    'Designed and built scalable daily engagement loops with push notifications, streak mechanics, and behavioral tracking, driving retention and reinforcing consistent user habits.',
    'Led high-performance UI architecture with smooth pet animations and responsive interactions across devices.',
    "Integrated OpenAI APIs for context-aware companion responses tied to the user's current mood and journal entries.",
  ],
  technologies: ['Flutter', 'Firebase', 'Riverpod', 'OpenAI'],
  image: capyImage,
  imageAlt: site.a11y.projectImageAlt('Capy'),
  featured: true,
  company: bluStudios,
  links: [{ kind: 'appMagic', url: 'https://appmagic.rocks/iphone/capy-self-care-pet/6739744609' }],
} as const satisfies Project;

const cups = {
  id: 'cups',
  name: 'Cups',
  description:
    'Water-sort puzzle game co-developed with Homa Games. Reached 4.5M+ downloads with strong traction in the US market through tight gameplay loops and broad-reach monetization.',
  details: [
    'Implemented the full UI layer and the monetization stack (rewarded ads, interstitials, eCPM-aware placements).',
    'Co-led performance optimization initiatives that reduced frame build time and improved smoothness on low-end Android devices, directly expanding the addressable audience.',
    'Co-owned the publishing and release pipeline alongside the Homa partnership team.',
  ],
  technologies: ['Flutter', 'Firebase', 'GetX', 'AdMob'],
  image: cupsImage,
  imageAlt: site.a11y.projectImageAlt('Cups'),
  featured: true,
  metric: '4.5M+',
  company: bluStudios,
  links: [
    { kind: 'webGame', url: 'https://www.crazygames.com/game/cups---water-sort-puzzle' },
    { kind: 'appStore', url: 'https://apps.apple.com/app/id1541421297' },
    { kind: 'appMagic', url: 'https://appmagic.rocks/ipad/cups/1541421297' },
  ],
} as const satisfies Project;

const movementChallenge = {
  id: 'movement_challenge',
  name: 'Movement Challenge App',
  description:
    'Production movement-challenge app for walking, running, cycling, teams, and charity impact. Rebuilt the participant app in Flutter and unified the web admin console in one codebase.',
  details: [
    "Rankings for teams, sub-teams, and participants use production activity data, while each event's Community feed keeps posts, photos, likes, comments, and moderation scoped to that event.",
    'Delivered health-data sync, onboarding, role-based access, testing, and release workflows.',
    'Added Miles, an in-app AI help assistant grounded in product guidance and event FAQs, with typed or transcribed voice questions and text answers.',
  ],
  technologies: ['Flutter', 'Dart', 'flutter_bloc', 'Supabase', 'go_router', 'Gemini'],
  image: movementChallengeImage,
  imageAlt: site.a11y.projectImageAlt('Movement Challenge App'),
  featured: true,
  links: [],
} as const satisfies Project;

// No links: the game is no longer on Google Play.
const farmVsAliens = {
  id: 'farm_vs_aliens',
  name: 'Farm vs Aliens',
  description:
    "Mobile game blending merge mechanics with tower-defense progression. Backed by Google Play's Indie Games Fund 2023, recognized for original gameplay and a strong vertical slice.",
  details: [
    'Led product direction and designed the core gameplay loop.',
    'Owned feature prioritization, scope, and implementation strategy across the team, work that directly contributed to the studio securing Google Play Indie Games Fund backing.',
    'Built in Unity to leverage its 2D animation tooling and performance characteristics suited for merge-grid simulations.',
  ],
  technologies: ['Unity', 'C#', 'Firebase'],
  image: farmImage,
  imageAlt: site.a11y.projectImageAlt('Farm vs Aliens'),
  featured: false,
  award: {
    label: 'Indie Games Fund',
    title: 'Indie Games Fund',
    year: 2023,
    summary: 'One of 10 Latin American studios sharing $2 million in equity-free funding.',
    details: [
      'The Indie Games Fund gives game studios in Latin America equity-free funding and hands-on support from Google Play, so they can keep growing without giving up a share of the company.',
      'In 2023, 10 studios from Brazil, Mexico, Uruguay and Argentina shared $2 million. Blu Studios was one of them, selected with Farm vs Aliens.',
    ],
    contribution: 'I led product direction for Farm vs Aliens and designed its core gameplay loop.',
    image: fundImage,
    imageAlt: "Google Play's Indie Games Fund, with its mascot holding a coin",
    url: 'https://blog.google/products-and-platforms/platforms/google-play/10-studios-selected-for-google-plays-2023-indie-games-fund/',
  },
  company: bluStudios,
  links: [],
} as const satisfies Project;

const mia = {
  id: 'mia',
  name: 'MIA',
  description:
    'Open-source, local, privacy-first voice dictation for Windows. Press a global hotkey, speak, and MIA types polished text at your cursor in whatever app is focused. Everything runs on your machine (no cloud, no account, no server) and your voice never leaves the device. A fully offline alternative to Wispr Flow.',
  details: [
    'Built as a Tauri 2 desktop app with a Rust core (the engine) and a thin Svelte 5 webview used only for settings, onboarding, and the floating mic HUD.',
    'The live loop runs entirely on-device: global push-to-talk capture (cpal, 16 kHz mono), server-side Silero-VAD-gated warm whisper.cpp transcription, deterministic text cleanup (filler removal, spoken punctuation, sentence casing), and system-wide injection at the cursor via Windows SendInput with a clipboard fallback.',
    'pt-BR and English are first-class.',
    'Anti-hallucination is always on (VAD plus greedy decoding plus stateless per-utterance requests).',
    'Ships an optional NVIDIA CUDA engine (roughly 7 to 10x faster), a custom dictionary, voice-triggered snippets, per-app writing styles, first-run onboarding, and signed in-app auto-update (minisign-verified).',
    'GitHub Actions auto-bumps, tags, and publishes a signed Windows installer plus latest.json on every push to main.',
  ],
  technologies: ['Tauri 2', 'Rust', 'Svelte', 'whisper.cpp', 'Silero VAD'],
  image: miaImage,
  imageAlt: site.a11y.projectImageAlt('MIA'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/mia/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/mia' },
  ],
} as const satisfies Project;

const parrot = {
  id: 'parrot',
  name: 'Parrot',
  description:
    'Local AI voice cloner for Windows. Parrot clones a voice from a few seconds of reference audio and speaks any text you type, entirely on your own machine. No accounts, no API keys, no cloud, and your reference audio never leaves your device. Free and open source (Apache-2.0).',
  details: [
    'Architected as three cooperating processes in one window: a Svelte UI, a Rust/Tauri shell that owns the window and supervises the engine, and a Python FastAPI sidecar running the PyTorch voice model over localhost.',
    'Clone-and-speak is built end to end: record or upload a reference sample, save it as a reusable voice profile, then type text and export natural speech as a .wav.',
    'Runs on CUDA or CPU (auto-detected) with a VRAM-budgeted GPU worker pool and flush-and-retry recovery.',
    'The first launch bootstraps a Python venv and downloads the voice model once, then works offline forever.',
    'Tested across all three layers (pytest for the sidecar, vitest plus svelte-check for the frontend, cargo test plus clippy for the shell) with a whole-app IPC smoke test.',
    'Signed-updater keypair and CI release pipeline wired.',
  ],
  technologies: ['Tauri 2', 'Rust', 'Svelte', 'Python', 'PyTorch'],
  image: parrotImage,
  imageAlt: site.a11y.projectImageAlt('Parrot'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/parrot/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/parrot' },
  ],
} as const satisfies Project;

const breathbar = {
  id: 'breathbar',
  name: 'Breathbar',
  description:
    'Open-source macOS menu bar app that tells you, in plain words, why your Mac is slow and when your disk is about to fill up. It reads memory pressure, processor, heat and storage, names the app to blame, and stays quiet until something matters. No account, no telemetry, and no fake "free up RAM" button.',
  details: [
    'Built with Tauri 2, where a Rust core owns everything that runs all the time (sampling, health engine, menu bar item, notifications) and a React 19 panel renders only while it is visible.',
    'The health engine is pure, unit-tested Rust that turns kernel memory pressure, swap, CPU, thermal state and free disk space into one of three verdicts: All good, Under strain or Critical.',
    'Helper processes are grouped under the app they belong to, so dozens of Chrome Helpers read as one name you know.',
    'A forecast estimates how many days are left before the disk is full, and a background scanner shows what takes up the space without deleting anything.',
    'Native macOS work goes through objc2 with no Swift: a non-activating NSPanel, launch at login, and quitting an app from the panel behind a deny-list.',
    'Available in English and Brazilian Portuguese, developed spec-first with recorded architecture decisions, and shipped through GitHub Actions with signed in-app updates.',
  ],
  technologies: ['Tauri 2', 'Rust', 'React', 'TypeScript', 'Tailwind CSS'],
  image: breathbarImage,
  imageAlt: site.a11y.projectImageAlt('Breathbar'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/breathbar/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/breathbar' },
  ],
} as const satisfies Project;

const timebuddy = {
  id: 'timebuddy',
  name: 'TimeBuddy',
  description:
    "World clock and time zone comparison for the web, made to answer one question: when can everyone talk? Each city's day is a row of bars. The better an hour is to call, the taller its bar, and green marks the hours that work for everyone. Free, with no ads and no account needed.",
  details: [
    'Built with React 19 and TypeScript as a static web app. Only the UI layer may import React: time, cities, board, sync and sharing are plain TypeScript modules, and the linter enforces the boundary.',
    "Time zone rules come from the app's own table, generated from the IANA files. A scheduled workflow checks for a new release every day and, when one is out, rebuilds, tests and publishes the table.",
    'Handles the cases that time zone tools often get wrong: offsets of 30 and 45 minutes, hours that repeat or never happen when the clocks change, and days that do not have 24 hours.',
    'Typing "3pm in Lisbon" shows that moment in every city, one button goes to the best hour of the day for everyone, and the result can be sent as a link, as text or as a calendar event.',
    'Signing in with Google is optional and keeps the cities in sync across devices through Firestore. Firebase is loaded on demand, so it stays out of the first load.',
    'Started as a Flutter app for Android and the web, then rewritten for the web only. Cities saved in the first version are imported.',
    'Tested with Vitest, and with Playwright and axe in a real browser, where one test holds the first load of the app to 160 KB.',
  ],
  technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Firebase'],
  image: timebuddyImage,
  imageAlt: site.a11y.projectImageAlt('TimeBuddy'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/timebuddy/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/timebuddy' },
  ],
} as const satisfies Project;

const toolzy = {
  id: 'toolzy',
  name: 'Toolzy',
  description:
    'Free, open-source native desktop toolbox for everyday file tasks: convert and resize images, work with PDFs (merge, compress, protect, images to and from PDF), convert and edit audio and video, transcribe speech, and download media from a link. Everything runs natively on your machine, so your files never leave your device.',
  details: [
    'Single Tauri 2 desktop app where Rust is the engine (conversion runs natively, not in a browser sandbox) and a thin React plus TypeScript webview calls Rust via invoke().',
    'Image convert and resize use the Rust image and webp crates; PDF read and write use pdfium-render and printpdf with a qpdf sidecar for merge and AES-256 password protection; audio and video editing run through an ffmpeg sidecar; local speech transcription uses whisper.cpp with optional NVIDIA CUDA; the media downloader wraps yt-dlp.',
    'Pure helpers (resize math, filename and argument building) are isolated in their own modules with cargo tests, and the React UI holds no conversion logic.',
    'Licensing kept clean by design: no AGPL libraries bundled, with each native binary running as a separate sidecar process.',
    'CI runs Biome plus cargo test plus app and site builds, gated into a signed, self-updating Windows installer.',
  ],
  technologies: ['Tauri 2', 'Rust', 'React', 'TypeScript', 'ffmpeg'],
  image: toolzyImage,
  imageAlt: site.a11y.projectImageAlt('Toolzy'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/Toolzy/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/Toolzy' },
  ],
} as const satisfies Project;

const investanco = {
  id: 'investanco',
  name: 'Investanco',
  description:
    'Personal investment portfolio tracker for Android and Web. You register what you own (ticker, quantity, average price) across institutions, and Investanco automatically tracks current value, profit/loss, and performance using public market-data APIs. No broker login and no scraping: the only manual data is your holdings, which change rarely.',
  details: [
    'Built on Clean Architecture with flutter_bloc, get_it, and go_router.',
    'Firestore is the source of truth and a local Drift (SQLite) cache is rebuilt at sign-in so reads render immediately, then refresh in the background (it runs on web via sqlite3 WASM).',
    'Automatic valuation computes per-holding market value, profit/loss, and return, with fixed-income accrual (CDI, Selic, prefixed, IPCA+) modeled as dated cash flows.',
    'Aggregates live and historical prices, FX, and rate series from six public sources (brapi.dev, CoinGecko, Finnhub, Tesouro Direto, BCB SGS, AwesomeAPI).',
    'Features user-defined allocation classes with target percentages and a rebalancing plan, bulk CSV import for assets and transactions with a review screen, daily snapshots for history, and Firebase Auth (Google) with a single-owner lock.',
    'Charts via fl_chart, functional error handling via dartz (Either), i18n via slang, and API tokens injected at build time through dart-define.',
  ],
  technologies: ['Flutter', 'BLoC', 'Drift', 'Firebase', 'fl_chart'],
  image: investancoImage,
  imageAlt: site.a11y.projectImageAlt('Investanco'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/Investanco/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/Investanco' },
  ],
} as const satisfies Project;

const vdx = {
  id: 'vdx',
  name: 'Truth or Dare X',
  description:
    "Party game app where friends challenge each other through classic 'Truth or Dare' prompts. Reached 1M+ downloads through tight session loops and share-driven distribution.",
  details: [
    'Implemented the UI, hundreds of curated prompts across multiple categories, multiplayer session management, and social sharing features.',
    'Integrated ad monetization (rewarded + interstitial) and analytics to optimize engagement and revenue per session.',
  ],
  technologies: ['Flutter', 'Firebase', 'GetX', 'AdMob'],
  image: vdxImage,
  imageAlt: site.a11y.projectImageAlt('Truth or Dare X'),
  featured: false,
  metric: '1M+',
  company: bluStudios,
  links: [
    {
      kind: 'apk',
      url: 'https://drive.google.com/file/d/11Dj0-tAeB0LPlH9yPZUon_XQVrOVAf-l/view?usp=drive_link',
    },
  ],
} as const satisfies Project;

const harvest = {
  id: 'harvest',
  name: 'Harvest',
  description:
    'Fresh food e-commerce app connecting local farmers directly with their communities. Perishable-first product catalog with a fast, reliable shopping experience, shipped end-to-end in a 24-hour AI-assisted build.',
  details: [
    'Architected with Clean Architecture and a feature-first structure across 13 features for long-term scalability and maintainability.',
    'Implemented Firebase Auth with email/password and Google Sign-In using platform-specific OAuth flows (popup on web, credential on mobile).',
    'Built a reusable UI component system with 8+ shared widgets and a complete Material 3 design system (Fresh Harvest palette, Poppins/Inter typography).',
    'Designed a centralized BLoC startup coordinator that pre-loads all data before navigation, eliminating per-page loading states.',
    'Structured a role-based admin system via a secure Firestore collection guarded by server-side security rules.',
    'Wrote 48+ unit tests covering domain entities, repository cache logic, and BLoC state machines with bloc_test and mocktail.',
  ],
  technologies: ['Flutter', 'BLoC', 'Firebase', 'Firestore', 'go_router'],
  image: harvestImage,
  imageAlt: site.a11y.projectImageAlt('Harvest'),
  featured: false,
  links: [
    { kind: 'website', url: 'https://guilhermeeng99.github.io/harvest/' },
    { kind: 'github', url: 'https://github.com/guilhermeeng99/harvest' },
  ],
} as const satisfies Project;

const dropMerge = {
  id: 'drop_merge',
  name: 'Drop & Merge',
  description:
    'Drop-and-merge puzzle game combining strategic placement with satisfying merge mechanics for a tight, engaging casual loop.',
  details: [
    'Implemented the complete UI layer with smooth merge animations, drop physics feedback, and responsive grid interactions.',
    'Tuned rendering for stable frame times on low-end Android devices.',
  ],
  technologies: ['Flutter', 'Firebase', 'GetX', 'AdMob'],
  image: dropImage,
  imageAlt: site.a11y.projectImageAlt('Drop & Merge'),
  featured: false,
  company: bluStudios,
  links: [
    { kind: 'webGame', url: 'https://www.crazygames.com/game/drop-merge-the-numbers' },
    { kind: 'appStore', url: 'https://apps.apple.com/app/id1559407907' },
    { kind: 'appMagic', url: 'https://appmagic.rocks/iphone/drop-and-merge/1559407907' },
  ],
} as const satisfies Project;

const bluBi = {
  id: 'blu_bi',
  name: 'Blu BI',
  description:
    'Business Intelligence app for tracking and visualizing financial data: revenue, expenses, and project-based results with charts, Income Statement (DRE) reports, and period analysis. Multiplatform (Android, iOS, Web, Windows, macOS, Linux).',
  details: [
    'Built on Clean Architecture with self-contained feature modules (auth, finance, projects, company, personal) registered via GetX bindings.',
    'Implemented Google Sign-In with biometric (local_auth) protection, offline-first persistence via Isar, REST integration via Dio, and Firebase Remote Config for feature flags.',
    'Built dashboards and analytics with fl_chart: revenue/expense bar and pie charts, project-level financial breakdowns, money goals per category, and period-based reporting.',
    'Used Freezed + json_serializable for immutable models and get_it for dependency injection.',
    'Responsive layouts adapt cleanly from mobile to desktop.',
    'Stack: Flutter • GetX (state + navigation) • Firebase Auth + Google Sign-In • Firebase Remote Config • Dio • Isar • fl_chart • Freezed + json_serializable • get_it • local_auth.',
  ],
  technologies: ['Flutter', 'GetX', 'Firebase', 'Isar', 'fl_chart'],
  image: bluBiImage,
  imageAlt: site.a11y.projectImageAlt('Blu BI'),
  featured: false,
  links: [],
} as const satisfies Project;

const booze = {
  id: 'booze',
  name: 'Booze',
  description:
    'Drinking party game with creative challenges, mini-games, and social mechanics designed for fun group gatherings. Reached 500K+ downloads through friend-driven discovery.',
  details: [
    'Implemented the UI, diverse challenge modes, customizable game rules, and group-play mechanics.',
    'Built smooth animations, ad monetization (rewarded + interstitial), and Firebase analytics to track engagement and session data.',
  ],
  technologies: ['Flutter', 'Firebase', 'GetX', 'AdMob'],
  image: boozeImage,
  imageAlt: site.a11y.projectImageAlt('Booze'),
  featured: false,
  metric: '500K+',
  company: bluStudios,
  links: [
    { kind: 'appStore', url: 'https://apps.apple.com/app/id1495727658' },
    {
      kind: 'appMagic',
      url: 'https://appmagic.rocks/iphone/booze-jogo-de-bebida/1495727658?hl=en',
    },
  ],
} as const satisfies Project;

const neverHaveIEverX = {
  id: 'never_have_i_ever_x',
  name: 'Never Have I Ever X',
  description:
    "Party game app where players uncover surprising facts about each other through classic 'Never Have I Ever' rounds. Reached 500K+ downloads on the back of share-driven viral loops.",
  details: [
    'Implemented the UI, hundreds of curated questions across multiple categories, and social sharing features.',
    'Integrated ad monetization (rewarded + interstitial) and analytics to optimize engagement and revenue per session.',
  ],
  technologies: ['Flutter', 'Firebase', 'GetX', 'AdMob'],
  image: iNeverImage,
  imageAlt: site.a11y.projectImageAlt('Never Have I Ever X'),
  featured: false,
  metric: '500K+',
  company: bluStudios,
  links: [
    // Listed in Brazil only, as "Eu Nunca X".
    { kind: 'appStore', url: 'https://apps.apple.com/br/app/id1467821712' },
    { kind: 'appMagic', url: 'https://appmagic.rocks/iphone/never-have-i-ever-x/1467821712' },
  ],
} as const satisfies Project;

/** Shown in the main grid, in the order the owner chose (kept by tests/unit/content.test.ts). */
export const featuredProjects = [
  magicSort,
  rabit,
  financo,
  capy,
  cups,
  movementChallenge,
] as const satisfies readonly Project[];

/** Revealed by the "Other Projects" toggle, also in the owner's order. */
export const otherProjects = [
  farmVsAliens,
  vdx,
  bluBi,
  booze,
  neverHaveIEverX,
  investanco,
  harvest,
  dropMerge,
  mia,
  breathbar,
  timebuddy,
  toolzy,
  parrot,
] as const satisfies readonly Project[];

/** All 19 projects: featured first, then the others. */
export const projects: readonly Project[] = [...featuredProjects, ...otherProjects];

type AwardedProject = Project & { readonly award: Award };

/** Projects with a real award, newest first: the Recognition section reads them from here. */
export const awardedProjects = projects
  .filter((project): project is AwardedProject => project.award !== undefined)
  .sort((a, b) => b.award.year - a.award.year);
