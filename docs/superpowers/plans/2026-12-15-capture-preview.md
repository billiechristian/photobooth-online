# Live Christmas photo strip implementation plan

> **For agentic workers:** Use superpowers:executing-plans for inline execution.

**Goal:** Let guests choose a frame, see each pose land in the strip, and save a dated PNG.

**Architecture:** Reuse the strip renderer for the live preview and editor. Keep the existing camera request guard and extend cancellation across countdowns, pauses and final handoff.

**Tech Stack:** Static HTML, CSS, JavaScript modules, Canvas, Web Audio, Chrome with a simulated camera.

**Spec:** [Capture preview design](../specs/2026-12-15-capture-preview-design.md)

## Global constraints

Keep photos on the device. Use 3 or 4 mirrored 5:4 photos, all three templates, and the existing post-capture filters and save options. Read the title and date from event-config.js.

## Review focus

- Preserve framing for portrait and landscape streams.
- Exclude placeholders and capture feedback from exports.
- Cancel pending shots if guests leave, interrupt the stream, or stop during the pause.
- Continue capture with unavailable sound or reduced motion.
- Keep the chosen template in sync between capture, editing, and retakes.

## Task 1 — Render the dated strip

- [x] Check the current output against 800 × 2003 and 800 × 2540 PNGs with 640 × 512 slots and the two footer lines.
- [x] In event-config.js set eventTitle to GRII BSD GS Christmas 2026 and eventDate to 19-12-2026. In strip.js extend renderStrip to accept optional slot count and highlighted slot, with complete strips as the default.
- [x] Use 80-unit margins, 86-unit top, 25-unit gaps and 331-unit footer. Match the mirrored crop in app.js and styles.css.
- [x] Verify both counts, all themes, centered text, and the first empty slot in Chrome.

## Task 2 — Camera controls and timing

- [x] Check template selection, live slots and the counter at each transition with a simulated camera and controlled clock.
- [x] In index.html, styles.css and app.js implement the side-by-side layout, template and count selection, sound switch, stop action and numbered progress.
- [x] Flash and play a shutter click on successful captures. Pause 1.5 seconds before each new three-second countdown. Show the final strip briefly, then enter the editor.
- [x] Verify interruption, cancellation, silent mode, reduced motion, desktop and phone layouts, PNG downloads and native share fallback. Update README.md for the event settings and flow.
