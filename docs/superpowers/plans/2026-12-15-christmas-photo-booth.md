# Christmas Photo Booth Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Ship a phone-friendly Christmas photo booth that captures, styles, and saves a printable photo strip.

**Architecture:** Serve a static page over HTTPS. Use the browser camera for capture, Canvas for previews and PNG exports, and file sharing for the native save flow.

**Tech Stack:** HTML, CSS, JavaScript modules, MediaDevices, Canvas, and Web Share.

**Spec:** [Christmas Photo Booth design](../specs/2026-12-15-christmas-photo-booth-design.md)

## Global Constraints

- Capture exactly 3 or 4 photos. Keep images on the device.
- Offer Candlelight, Frost, Cranberry, and Evergreen.
- Offer Nordic Noel, Candy Cane, and Midnight Snow for both photo counts.
- Use **GRII GS BSD Christmas 2026** from the event config on every template.
- Keep PNG download available regardless of file-sharing support.

## Review Focus

- Capture requests that resolve after leaving the camera must stop the late stream.
- Camera denial must leave a retry action.
- Portrait and landscape camera sources must preserve aspect ratio.
- Filter or template changes must export the latest preview.
- Unavailable or canceled file sharing must leave download usable.

## Task 1 — Build the camera flow

**Files:** `index.html`, `styles.css`, `app.js`

- [ ] Define a browser smoke check that selects each photo count, grants a simulated camera stream, advances the countdown, and expects the chosen number of captures. Before implementation the page is absent.
- [ ] Build the original mobile interface and wire the count controls, camera permission request, and timed captures. Keep captured frames as canvases in session state.
- [ ] Stop tracks when leaving capture or completing the sequence. Discard late streams after navigation. Add retry after denial and restart from preview.
- [ ] Run the browser smoke check for both counts. Deny permission and verify retry. Leave during a pending request and verify the resulting stream stops.

## Task 2 — Render and save the strip

**Files:** `event-config.js`, `strip.js`, `app.js`, `index.html`, `styles.css`, `README.md`

- [ ] Define browser checks that expect four filters, three templates, a nonempty PNG for each photo count, and a visible download when file sharing is unsupported. Confirm the checks fail before this task.
- [ ] Export `eventTitle` from `event-config.js`. Export `renderStrip(canvas, photos, filter, template, title)` from `strip.js`. Draw the title, theme, and aspect-preserving photo crops into the same canvas used for preview and export.
- [ ] Cache the current PNG for sharing so the share button can call the native sheet directly from a tap. Check file-sharing capability for that PNG. Use a download link for the PNG and keep it available if sharing is canceled.
- [ ] Exercise all template and filter combinations. Change styling immediately before export and verify the latest selection. Test portrait and landscape inputs. Test file-sharing capability and cancellation with browser mocks, and record any physical iPhone verification still pending.
- [ ] Document local preview, the title config, and HTTPS static deployment in `README.md`.
