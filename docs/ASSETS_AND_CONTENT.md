# Content and asset register

## Clinical review status

All in-app weekly text is an original paraphrase. No content has yet been reviewed by a qualified healthcare professional. Approximate weekly figures are educational estimates, not a prediction of individual growth. Measurements are crown to rump at weeks 11–13. Multiples require individual clinical assessment.

References checked 11 December 2026:

- [NHS week 11](https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/1st-trimester/week-11/): approximate length, external development, movement and maternal changes.
- [NHS week 12](https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/1st-trimester/week-12/): length, muscle/organ development, skeleton and maternal changes.
- [NHS week 13](https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/2nd-trimester/week-13/): second-trimester context, growth and maternal changes.
- [Pregnancy to Parenting Australia, 9–12 weeks](https://www.pregnancyparenting.org.au/node/47): approximate week 11/12 lengths of 4.1/5.4 cm and weights of 7/14 g.
- [Pregnancy to Parenting Australia, 13–16 weeks](https://www.pregnancyparenting.org.au/node/48): approximate week 13 length of 7.4 cm and weight of 23 g.
- [Mayo Clinic first-trimester development](https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/prenatal-care/art-20045302): gestational dating convention and growth context.

No medical dosing, diagnostic decision logic or treatment recommendations have been implemented.

## Current visualization

The interactive Three.js viewer covers gestational weeks 3–42. The rotation, touch zoom and expanded view work for both the specimen reconstruction and the schematic illustrations. The viewer fits each model to the screen independently of physical size.

| Weeks | Interactive artwork                                                  |
| ----- | -------------------------------------------------------------------- |
| 3     | Early cell division                                                  |
| 4     | Blastocyst                                                           |
| 5     | Early cell layers                                                    |
| 6–7   | Curved embryo                                                        |
| 8–9   | Schematic embryo with developing limbs and face                      |
| 10–13 | Carnegie stage 23 reference specimen from about 10 gestational weeks |
| 14–17 | Schematic early second-trimester pose                                |
| 18–27 | Schematic mid-pregnancy form                                         |
| 28–35 | Schematic third-trimester form                                       |
| 36–42 | Schematic near-term position                                         |

The weekly text and the specimen age are displayed separately. Close-up controls move the camera to the face, hands or feet without altering the specimen geometry.

### Carnegie stage 23 GLB

[Carnegie Human Embryo Stage 23](https://3d.nih.gov/entries/3DPX-016950) by kbrowne, via NIH 3D (3DPX-016950, version 3), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). This surface was segmented from Carnegie specimen 9226 of the Virtual Human Embryo Project, estimated at 56 days after fertilization (approximately 10 weeks by gestational dating).

The original repaired GLB was welded and quantized for web delivery. Bumpora changed the display material and orients and scales the single specimen for viewing. The mesh was not morphed to depict other weeks. The modified [GLB](../public/media/anatomy/carnegie-stage-23.glb) carries the credit, source, license, and modifications in its asset metadata and is precached for offline use.

- Source GLB SHA-256: `4cfd61c44465f45fdff3c19f74b0471b43148304d2c77a58e275d8204545a8e2`
- App GLB SHA-256: `9ae5529c37564b40a42f5ef36dcd3f83727820909c130c8ec0214512dd27af3d`

## Weekly video assets

All 40 videos for weeks 3–42 are original Bumpora stage animations based on linked Mayo Clinic references. The same renderer produces silent H.264 MP4s and posters with shared colors, typography and motion. Nearby weeks share schematic artwork. Each week has a separate development highlight. The illustrations have not been clinically reviewed.

`src/lib/weekly-animations.json` stores the highlights and `src/lib/development-video.ts` maps gestational weeks to the clips and references. To regenerate the media on macOS, run `node scripts/render-week-videos.mjs` or append specific week numbers. The committed files let production builds run without Swift. Increment a clip’s `revision` when replacing it so an old offline version cannot be used. Workbox saves full downloads and serves byte ranges for playback and seeking. The app download contains still images and credits, and the media cache fills selectively.

## Other researched sources

The [11-week ultrasound surface on NIH 3D](https://3d.nih.gov/entries/3dpx-003412) by nevitdilmen is licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). The published mesh is a shallow relief, which makes it unsuitable for Bumpora’s all-angle viewer.

The [HDBR Atlas](https://hdbratlas.org/fetal-stages/9pcw.html) shows a whole-volume reconstruction from nine weeks after conception. The atlas uses a noncommercial ShareAlike license and [asks readers to contact the team to obtain model files](https://hdbratlas.org/digital-downloads.html).

## Gate for adding a model

For each asset, record: source URL, creator, exact licence and version, permission for modification and redistribution, required attribution, original files and checksums, gestational age vs post-conception age, anatomical provenance, clinical reviewer and review date. Keep attribution in the app and distribution. Do not use Pregnancy+ assets or content. Do not claim AI-generated or unreviewed geometry is medically accurate.

Use approximately eight stage assets: 4–6, 7–10, 11–14, 15–20, 21–27, 28–32, 33–36 and 37–40 weeks. Nearby weeks may share the verified stage mesh with individual content, highlights, camera and size information. Do not stretch the early illustration through the whole pregnancy.

Load approved GLBs via `useGLTF`, compress with Meshopt/Draco as appropriate, and validate on the target iPhone. Keep licence metadata alongside each asset. Cache only current and next stage by default; a stage download must check response status, quota and cache completion before showing an offline-ready badge. Selective model downloads can be introduced when the app has several independently downloadable stages.

## Other assets

App icons and fruit graphics are original SVG/CSS. Lucide icons use the ISC licence. DM Sans and Fraunces are locally bundled via Fontsource under the SIL Open Font License; see package licences in node_modules/@fontsource-variable/. Dependency licences remain with their packages.

## Sprout artwork

Bumpora’s sprout mascot and meadow were created with the built-in ImageGen tool and exported as lightweight WebP files. The app shell caches both for offline use.

- [Sprout mascot](../public/art/sprout.webp). A softly rounded yellow-green sprout with broad leaves, peach cheeks and a waving pose, rendered in softly lit 3D clay. The cutout was refined to remove the translucent halo.
- [Meadow](../public/art/meadow.webp). A miniature spring meadow with daisies, soft hills and open peach sky at sunrise.

Welcome and Today use the single sprout. Together pairs two instances of the same illustration. The mascot represents the app across weeks. The adjacent comparison text carries the weekly size information.
