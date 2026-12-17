# Christmas Postcard and Mobile Filters Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Christmas Postcard from port 8101 the default on port 8000 and give phone guests four filters that carry through to the saved photo strip.

**Architecture:** Resolve the default in the shared HTML entry point so a static host and localhost behave alike. Reuse the canvas renderer for every filter and keep the original photo canvases intact. Use a two-column filter grid within the existing mobile editor.

**Tech Stack:** Static HTML, CSS, browser JavaScript modules, Canvas 2D, Python's static server and Playwright Core with Chrome for local tests.

**Spec:** [Selected Postcard design](../../christmas-previews.md), [capture and export](../specs/2026-12-15-capture-preview-design.md), and [guest flow](../specs/2026-12-15-christmas-photo-booth-design.md). The new filter list below supersedes the earlier presets.

## Global Constraints

- Preserve the 8101 artwork, fonts, colors, event title `GRII BSD GS Christmas 2026` and date `19-12-2026`. Energy 2, rhythm 2, motion 1.
- Keep Nordic Noel as the starting strip, retain all three strip templates and both counts, and preserve the explicit preview URLs.
- Keep the camera left and live strip right on phones. Keep the three-second countdown, 1.5-second pause, sound toggle, retry and retake.
- Keep photos on the device. Preserve the 640 × 512 crop, the 800-pixel strip width, PNG download and feature-detected sharing.
- Use 44 × 44 CSS pixel minimum tap targets, visible focus and touch feedback, and no horizontal scrolling. Keep static deployment without a build step.

## Review Focus

1. A clean visit or invalid design parameter must load Postcard with local assets.
2. The longest filter name must fit narrow phones without crowding the save controls.
3. Rotation during capture must preserve the current count, strip and camera crop.
4. Rapid filter switches must export the last selection without compounding effects.
5. Denied camera access and absent file sharing must leave retry and download usable.

---

## File map and test setup

`index.html` chooses the edition. `strip.js` owns the presets. `christmas/themes.css` owns editor layout. `app.js` already derives the buttons from filter keys and guards PNG callbacks with an export version. Reuse it unchanged. Update `README.md` for local use and static publishing. Create `tests/booth.cjs` with Node's test runner, strict assertions and Playwright Core.

Run from the project root. Start `python3 -m http.server 8000 --bind 127.0.0.1` if idle. Use the running preview server or start `python3 preview.py` if needed. For the test commands below, set `export NODE_PATH=/private/tmp/booth-check/node_modules`. If missing, run `npm install --prefix /private/tmp/booth-check playwright-core axe-core`. Launch Chrome with a fake media device and automatic test permission in a disposable context. This folder has no Git metadata, so record the passing checks per task without initializing a repository.

### Task 1: Default to the approved postcard

**Files:** Modify `index.html` and `README.md`. Create `tests/booth.cjs`.

**Interfaces:** Read `URLSearchParams.get('design'): string | null`. Set `document.documentElement.dataset.design` to a known edition before the artwork template and `app.js` run.

- [ ] Add the `edition` test. Visit each path on port 8000 and compare the loaded document with the expected edition.

  ```js
  for (const [path, expected] of [['/', 'postcard'], ['/?design=', 'postcard'], ['/?design=unknown', 'postcard'], ['/?design=midnight', 'midnight'], ['/?design=candy', 'candy']]) {
    await page.goto('http://localhost:8000' + path)
    assert.equal(await page.locator('html').getAttribute('data-design'), expected)
    assert.ok(await page.locator('#welcome .art').first().evaluate(img => img.naturalWidth > 0))
  }
  ```
- [ ] Run `node --test --test-name-pattern=edition tests/booth.cjs`. Expect a missing design on the bare URL.
- [ ] Resolve the requested key against `editions` using `Object.hasOwn`. Fall back to `postcard` and run the existing edition setup unconditionally. Keep port 8000 free of redirects or hardcoded host checks.
- [ ] Update both default behavior and deployment instructions in `README.md`. Include the local theme stylesheet, WebP files and fonts in every deployment.
- [ ] Repeat the edition command. Expect a pass. Compare 8000 and 8101 at 390 × 844 and 1440 × 900 after fonts load. Check the same invitation, title, date and initial Nordic Noel selection.

### Task 2: Replace the three presets and verify the image data

**Files:** Modify `strip.js`, `tests/booth.cjs` and `README.md`.

**Interfaces:** Keep `filters: Record<string, {saturation: number, gain: number[], lift: number[]}>` and `renderStrip(canvas, photos, filter, template, count = photos.length, activeSlot = -1): void`.

- [ ] Add the `filters` test. In the page import `./strip.js`, fill a 640 × 512 canvas with RGB (120, 80, 40), render three copies through each filter, and sample the first photo at (100, 100). Return ordinary RGB arrays as `samples` along with the keys and original pixel.

  ```js
  assert.deepEqual(keys, ['Candlelight', 'Retro Film', 'Black & White', 'Contrast'])
  assert.deepEqual(samples, [[141,90,41], [124,90,60], [86,86,86], [118,68,18]])
  assert.deepEqual(original, [120,80,40])
  ```
- [ ] Run `node --test --test-name-pattern=filters tests/booth.cjs`. Expect the old preset keys.
- [ ] Keep Candlelight first and unchanged. Use the existing luminance and clamped pixel calculation with these settings.

  | Filter | Saturation | RGB gain | RGB lift | Intent |
  | --- | --- | --- | --- | --- |
  | Candlelight | 0.87 | 1.12, 1.04, 0.87 | 12, 6, 1 | Existing warmth |
  | Retro Film | 0.84 | 0.98, 1, 0.90 | 12, 9, 17 | Fujifilm-inspired soft shadows, muted colors and warm highlights |
  | Black & White | 0 | 1, 1, 1 | 0, 0, 0 | Equal channels at perceptual luminance |
  | Contrast | 1 | 1.25, 1.25, 1.25 | -32, -32, -32 | Increase separation around 128 |

- [ ] Document the labels in `README.md` and repeat the filters command. Expect exact samples and untouched originals.

### Task 3: Fit phone screens and verify the full flow

**Files:** Modify `christmas/themes.css` and `tests/booth.cjs`. Record the results in `docs/christmas-previews.md` as a dated follow-up.

**Interfaces:** Use `#filters button`, `#strip`, `#download[href]`, `#share` and the current pressed states. Measure controls with `getBoundingClientRect()` in CSS pixels.

- [ ] Add the `mobile` test using touch. At 320 × 568 and 390 × 844, capture both counts, collect filter button rectangles in DOM order, and check all visible controls on each screen.

  ```js
  assert.equal(rects[0].top, rects[1].top)
  assert.ok(rects[2].top > rects[0].bottom)
  assert.equal(rects[2].top, rects[3].top)
  assert.ok(controls.every(r => r.width >= 44 && r.height >= 44))
  assert.ok(scrollWidth <= innerWidth)
  ```
- [ ] Run `node --test --test-name-pattern=mobile tests/booth.cjs`. Expect the current wrapping flex row to violate the two-by-two layout.
- [ ] Set `#filters` to two equal `minmax(0, 1fr)` columns with an 8px gap and 46px minimum button height. Keep the preview above controls below 650px and beside them when wider. Keep templates and save actions wrapping independently. Allow vertical scrolling to Retake photos. Preserve the camera and live strip pairing.
- [ ] Extend the browser checks to 568 × 320, 844 × 390, 768 × 1024, 1024 × 768 and 1440 × 900. Rotate during countdown and compare the selected count and 5:4 viewfinder before and after. Check for clipped labels, overlaps, keyboard focus, reduced motion, tap feedback and reachable actions.
- [ ] Exercise all filters and templates. Tap Retro Film, Contrast and Black & White in quick succession. Wait for a fresh download URL and decode the PNG. Assert `assert.deepEqual(downloadedPixels, previewPixels)` and `assert.deepEqual(size, [800, count === 3 ? 2003 : 2540])`. Check monochrome photos and colored frame separately.
- [ ] Simulate permission denial, then restore camera access and tap Try again. Verify `assert.equal(await page.locator('#shoot').isEnabled(), true)`. With sharing unavailable assert `assert.equal(await page.locator('#share').isVisible(), false)` and save the PNG. Check the file payload with a share stub separately.
- [ ] Run `node --test tests/booth.cjs`. Expect zero failures and no page errors. Check axe results and record the Antislop mobile and core checks, including Back, sound, start, stop, retake and all save actions. Separate simulated checks from any available physical Safari and Android testing. Leave port 8000 serving the default.
