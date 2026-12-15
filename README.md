# SaherIslam

A Quran and Islamic learning app that runs in the browser and installs as a PWA. It combines a Quran reader with tajweed colouring, a spaced-repetition memorisation planner, an on-device recitation checker, Arabic and tajweed courses, prayer times and a collection of duas and hadith.

Built with React 19, Vite, TypeScript, Tailwind CSS, zustand, TanStack Query, Firebase (Auth and Firestore) and transformers.js. A Capacitor config is included for wrapping it as an Android or iOS app.

![Home screen](docs/home.png)

## Features

- **Quran reader**: tajweed colour coding, translations and tafsir from the Quran.com API, word-by-word meanings and audio, 13 reciter options, repeat and loop ranges, a Madani page view, search and bookmarks with notes.
- **Memorisation (hifz)**: set a goal (whole Quran, a juz, a surah or a custom range), get a daily plan, practise with listening, progressive hiding and a word-order exercise, then review with FSRS spaced repetition (`ts-fsrs`). A strength map shows how well each surah is held.
- **Recitation tutor**: a Quran-tuned Whisper model (ONNX, about 80 MB, cached after the first download) runs in a Web Worker on the device. Your recitation is aligned word by word against the ayah (Needleman-Wunsch over normalised Arabic) and the app reports missed, wrong and extra words, common letter confusions with makhraj tips, and a few harakah and madd checks. There are four strictness levels.
- **Learning**: beginner to advanced courses on reading Arabic and tajweed, letter and makharij pages with reciter audio, Quranic vocabulary flashcards and a timed quiz.
- **Worship tools**: prayer times calculated on the device with `adhan` (12 calculation methods, Hanafi or Shafi Asr), notifications, a Qibla compass, a Hijri calendar, a Ramadan page, Hisn al-Muslim duas with audio, guided morning and evening adhkar, and a tasbih counter.
- **Hadith**: 10 collections in Arabic and English from the fawazahmed0 hadith API, plus a daily sunnah checklist.
- **Accounts and family**: email, phone, Google and Apple sign-in through Firebase Auth. Child profiles live under a parent account, with optional PINs and a parent dashboard with printable reports. Signed-out use works and keeps progress in `localStorage`.
- **Progress**: XP and levels, streaks, 48 badges, charts and an activity heatmap.

No Quran, hadith or dua text is written into the app by hand. It is all fetched from the sources listed below.

| Quran reader | Memorisation |
| --- | --- |
| ![Quran reader](docs/quran-reader.png) | ![Hifz goal setup](docs/hifz.png) |

| Recitation tutor | Prayer times |
| --- | --- |
| ![Recitation tutor](docs/recite.png) | ![Prayer times](docs/prayer-times.png) |

| Courses | Letters and makharij |
| --- | --- |
| ![Learn](docs/learn.png) | ![Letters](docs/letters.png) |

| Duas and adhkar | Mobile |
| --- | --- |
| ![Duas](docs/duas.png) | <img src="docs/home-mobile.png" width="240" alt="Home on a phone"> <img src="docs/quran-reader-mobile.png" width="240" alt="Reader on a phone"> |

## Getting started

Requires Node.js 22 (Vite 8 needs 20.19 or newer).

```bash
npm ci --legacy-peer-deps
npm run dev
```

`--legacy-peer-deps` is needed because `@capacitor-firebase/authentication` declares a peer range that does not include the installed Firebase version.

Accounts use the Firebase web config from `.env.production`. These are public client values; access to data is controlled by `firestore.rules`, which only lets a signed-in user read and write `users/{uid}/**`. To point the app at your own Firebase project, copy `.env.example` to `.env.local` and fill in your values. Without any config the app still runs, with sign-in disabled.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type check (`tsc -b`) and production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the Vitest suite |
| `npm run lint` | Run oxlint |
| `npm run cap:sync` | Build and copy the web assets into the native projects |

The service worker and the install prompt only work in the production build (`npm run build && npm run preview`), not in `vite dev`.

## Tests

`npm test` runs 42 tests covering:

- FSRS card scheduling, due ordering, strength and due-time formatting (`src/lib/srs`)
- goal scopes, chunking and daily new-ayah planning for hifz (`src/features/hifz`)
- badge statistics such as prayer streaks and memorisation counts (`src/features/progress`)
- the XP level curve (`src/lib/xp.ts`)
- Arabic normalisation, edit distance, word alignment and the recitation analysis (`src/lib/speech`)

CI runs lint, tests and the production build on every push.

## Project structure

```
src/
  app/            layout and routes
  components/     shared UI, audio mini player, install banner
  data/           course content and metadata (no religious text)
  features/       one folder per area: quran, hifz, recite, learn, prayer, duas, hadith, progress, ...
  lib/
    audio/        audio playback
    firebase/     auth, Firestore data access
    prayer/       prayer time calculation and notifications
    quran/        Quran.com API client and tajweed parsing
    speech/       speech worker, normalisation, alignment and analysis
    srs/          FSRS wrapper
  stores/         zustand stores for settings and auth
firestore.rules   security rules
capacitor.config.ts
```

## Deployment

The app is a static site. `vercel.json` sets the install command, SPA rewrites and cache headers for Vercel; `firebase.json` does the same for Firebase Hosting (`npm run deploy`). Remember to add the hosting domain to the authorised domains in Firebase Authentication, otherwise Google, Apple and phone sign-in fail.

## Content sources

- Quran text, translations, tafsir, audio and word timings: [Quran.com API](https://api-docs.quran.com/)
- Hadith: [fawazahmed0/hadith-api](https://github.com/fawazahmed0/hadith-api)
- Duas: Hisn al-Muslim from hisnmuslim.com
- 99 Names: Aladhan API
- Speech model: community ONNX exports of `tarteel-ai/whisper-base-ar-quran` from Hugging Face

## Limitations

- The recitation feedback is heuristic. Word recognition works well on clear recitation, but Whisper word timestamps are too coarse to judge madd or ghunnah length reliably, so those checks are deliberately conservative and will miss some mistakes. It is a practice aid, not a replacement for a teacher.
- The speech model runs on WebAssembly. Each ayah takes a few seconds to check on a typical laptop, and the first use needs the model download.
- On the web, prayer notifications only fire while the app or tab is open. Closed-app push would need FCM and a server, which is not implemented.
- Prayer times are shown in the device's time zone, so a city picked far from where you are will show times in your local clock.
- The UI is English only.
- The Capacitor projects are not committed. You need to run `npx cap add android` or `npx cap add ios` and add the Firebase native config files yourself. The native builds have not been tested.

## License

MIT, see [LICENSE](LICENSE).
