# Validation and release checks

## Automated checks

The production build includes an install manifest, Apple touch icon, maskable icon, service worker, locally hosted fonts, Cloudflare routing and security headers.

- `npm test`: pregnancy dating, rollover into weeks 11, 12 and 13, LMP, due date, day-3/day-5/day-6 IVF dating, calendar-day boundaries, calendar escaping and UTF-8 line folding, real AES-GCM backup round trips including original attachment bytes, wrong-password and tamper rejection.
- `npm run build`: strict TypeScript and production bundling, followed by Workbox precache generation. The app and its posters are about 2.4 MiB uncompressed. Video files are fetched separately. Three.js is loaded separately.
- `npm run test:e2e`: desktop Chromium and mobile Chromium (iPhone dimensions). Optional `npm run test:e2e:webkit` adds mobile WebKit. Covers onboarding, reload persistence, accurate week display, a 40-week picker, distinct MP4s and playback checks at weeks 3 and 42, all ten interactive 3D stages, view selection across weeks, rotation, zoom and expansion, responsive overflow, appointment/calendar export, health records, provider confirmation, journal/privacy marks, offline 3D and video playback with byte-range responses, and encrypted export/delete/restore with a real file.
- `tests/e2e/accessibility.spec.ts`: axe checks WCAG 2 A/AA rules across the five main screens, including accessible names and text contrast. Automated checks do not establish complete accessibility conformance.
- `npm audit`: no known vulnerabilities at build time. Workbox's transitive glob is overridden to 15.0.3 to remove reported glob/minimatch advisories; verify precache generation and offline reload when updating it.

The save indicator changes while IndexedDB writes are pending. A before-unload guard protects pending writes. Tests wait for the visible saved status before reloading. Native OS termination or eviction can still lose browser data: keep external backups.

### Results in this workspace

- Production build and 10 unit tests pass.
- All 12 desktop/mobile Chromium checks pass, including two accessibility audits that each cover the five main screens.
- All 40 MP4s have distinct checksums and decoded successfully when a frame was extracted with AVFoundation.
- WebKit 27.2 launches but crashes with a native segmentation fault before a page opens. No application-level WebKit or Safari result can be claimed. It is isolated in an optional test command so the main suite remains runnable.

## Physical iPhone checks still needed

1. Deploy over HTTPS or use an HTTPS development tunnel. An iPhone cannot use desktop localhost; plain HTTP on a LAN IP does not enable the full PWA/Web Crypto flow.
2. In Safari, complete onboarding with the actual week/day or clinician-provided due date. Confirm Today displays it immediately, including dates earlier and later in the 3–42 range.
3. Add to Home Screen using Share. Reopen in standalone mode. Wait for the offline-ready message, enable Airplane Mode and reopen.
4. Play and seek in a saved development video in Airplane Mode. Switch to the 3D illustration and verify drag, pinch, auto-rotation, portrait and landscape layout, and expanded view. Check reduced-motion behavior and sustained performance on the actual phone.
5. Play, pause and restart narration; check paragraph captions, transcript and volume. Repeat offline. If the selected browser voice needs a connection, rely on the transcript until recorded audio is provided.
6. Save an appointment, export its calendar file and import to Apple Calendar. Verify local time and the one-hour alarm. Confirm notification permissions in iOS. Rescheduled appointments require re-export and verification.
7. Save private health logs, photos and PDFs. Test HEIC rendering or original download. Confirm no health/document sharing controls are present.
8. Export an encrypted backup to Files. Restore in a separate browser test profile and check a document's bytes. Keep the password outside Bumpora. Do not delete the only copy of meaningful records to test restore.
9. Check VoiceOver, large text, tap targets, keyboard focus and a variety of display/vision settings.
10. Have a prenatal healthcare professional review scripts, measurements, milestones and maternal information. Verify and record the exact licence and clinical provenance of each production GLB before replacing the clearly labelled illustration.

## Not yet validated

Physical iPhone Home Screen installation, actual iOS voice quality/offline availability, background calendar alerts, iOS storage eviction and clinician review. Partner connectivity and background push are not implemented.
