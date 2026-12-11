# Bumpora

Pregnancy, together. A responsive, local-first pregnancy PWA with a warm, quiet interface, made with React, TypeScript, Vite, Three.js / React Three Fiber, Zustand, Dexie and Workbox.

## Run

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. First launch is an explicitly labelled week-11 preview. Select **Set up my pregnancy** to enter real dating information. No sample medical data is inserted.

```sh
npm test                 # dating, calendar escaping and real encrypted-backup tests
npm run build            # type check and production PWA build
npm run preview          # test the production build, including service worker
npx playwright install chromium
npm run test:e2e         # desktop/mobile Chromium, including offline reload
```

For optional WebKit checks, install it with `npx playwright install webkit`, then run `npm run test:e2e:webkit`. In this workspace the downloaded WebKit runtime crashes before opening a page, so Safari remains unverified.

## Implemented

- Desktop sidebar and mobile bottom navigation: Today, Health, Journey, Planner, Together.
- Onboarding: due date, LMP, exact completed weeks/days anchored to entry date, and IVF transfer with embryo age; optional name and nickname, multiples and units. Due date can be edited later.
- Pregnancy dating based on **local calendar days**, recalculated on opening, visibility changes and every minute. Weeks 12 and 13 become current automatically; browsing other weeks never changes dating. Dates beyond the content range display the actual age and an honest content-availability message.
- Interactive Three.js stage illustrations for weeks 3–42. Ten models cover cell division, implantation, embryonic development and later pregnancy. Drag, pinch or tap to zoom, turn on automatic rotation, or expand the view. Nearby weeks share a model. The 3D selection carries across weeks.
- Development videos and a week picker for every week from 3 through 42. All 40 are original Bumpora stage animations with individual development highlights based on Mayo Clinic references. In the production PWA, the current and next available weekly clips can save automatically while online, and other available clips can be saved on demand. The video files are excluded from the initial offline app download.
- Weekly scripts, browser speech synthesis, paragraph captions and transcripts. Weeks 11–13 also include approximate crown-to-rump measurements and expanded developmental and maternal information. No diagnosis or treatment recommendations.
- Appointments, scans and lab schedules with notes; `.ics` calendar export with a one-hour alarm, preparation/hospital-bag/partner lists, questions for the doctor.
- Provider-entered medicines/vitamins with exact instructions and daily taken state; explicit provider confirmation. No suggested drug names or doses. In-app reminders only.
- Daily mood, hydration, symptoms and sleep logs; recent history; saved contacts with `tel:` links.
- Journal entries and local photos/PDFs, original-file downloads. Files are private and held in IndexedDB, never sent to a server.
- Per-item future-sharing marks on appointments, journal entries and questions. Partner tasks can be managed locally. Health logs and documents have no sharing controls and remain private.
- Encrypted backup export/import, including attachments: AES-256-GCM, PBKDF2-SHA256 with 310,000 iterations, random 128-bit salt and 96-bit IV. Validates decrypted data before asking to replace device records; restores records and files in an IndexedDB transaction. Minimum export password 10 characters; passwords are never stored. Restore limit 100 MB.
- Storage estimate, persistent-storage request, backup prompt, explicit deletion confirmation, locally bundled fonts and install icons.
- Production service worker caches the app, illustration, fonts and the weekly text. When online, the app checks for updates when opened or brought to the foreground and applies them automatically between edits. Cloudflare Pages routing and security headers included.

## Important release boundaries

This is a working initial build, **not the full production medical-content release**.

1. **Licensed GLB models are not included.** The original procedural illustrations are schematic, share geometry within each stage, and are not clinically reviewed. Add verified, licensed, mobile-optimized assets for each planned developmental stage before describing the experience as medically representative. See `docs/ASSETS_AND_CONTENT.md`.
2. Prenatal information and scripts are referenced but **not clinician reviewed**. Have a qualified prenatal professional review before clinical release.
3. Browser speech synthesis depends on an installed voice and is not guaranteed offline. Captions follow paragraph boundaries, not word-level timing. Recorded/Piper audio with timed captions and selective downloads is a next step.
4. Background push, scheduled medicine notifications, PIN locking, Filipino, secure partner pairing, remote synchronization and cloud recovery are not implemented. Settings and Together say so. Reminder preferences do not schedule background notifications. Use calendar export for appointments and verify the imported iPhone alerts.
5. Personal records are **not encrypted at rest** within IndexedDB. Protect the device with its passcode. Backup encryption protects exported files; losing the password means losing access. A PIN overlay alone would not encrypt records, so it is not presented as security.
6. Browser storage may be cleared, including on iPhone. Keep encrypted backups in Files; keep medical originals separately. A saved backup file is not uploaded anywhere by this app.
7. Automated browser tests do not replace manual Safari and physical iPhone installation, gesture, voice, storage-pressure and offline testing.

## Architecture

`src/lib/pregnancy.ts` owns dating. `content.ts` keeps stage-specific content separate from rendering. `store.ts` validates imported data and queues IndexedDB writes; binary files live in a separate Dexie table. `backup.ts` encrypts exports in the browser. `calendar.ts` owns calendar serialization. The app has no backend, accounts, analytics, environment secrets or network dependencies at runtime.

The desktop/sidebar design collapses to bottom navigation on phones. The main visual experience loads lazily. Fonts are bundled under their open licences, so the app does not request Google Fonts at runtime. The service worker caches public app code; personal records stay in IndexedDB.

For this scope, Vite and a client-side app are appropriate: no server rendering or NestJS is needed. Keep the next release focused on validating week 11 on the intended iPhone, sourcing the week 11–14 asset and adding recorded audio. Expand the more detailed weekly guides and visuals, then add optional encrypted pairing and a Cloudflare Worker/D1/R2 backend when sharing needs it. Avoid adding server infrastructure before there is a synchronization requirement.

## Deploy to Cloudflare Pages

Create a Pages project connected to this repository, use `npm run build` and publish `dist`. Node 22 or newer is recommended. HTTPS is required for service workers and Web Crypto outside localhost. No environment variables are needed. No deployment has been performed by this build.

## Validation

Automated checks cover pregnancy dating and week rollover, IVF variants, calendar-day boundaries, calendar escaping, authenticated encryption and attachment round trips, onboarding/persistence, calendar download, health and journal flows, local sharing controls, responsive overflow, 3D controls and offline reload. See test source and `docs/VALIDATION.md` for results and remaining physical-device checks.
