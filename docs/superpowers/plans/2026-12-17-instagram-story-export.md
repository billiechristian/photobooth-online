# Instagram Story Export Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two Story themes and keep the original strip available as a separate PNG.

**Architecture:** `story.js` composes both themes from the existing strip canvas. `strip.js` provides the footer renderer so Story can override a print caption while using the same filtered pixels. `app.js` manages preview selection, theme selection and the existing versioned PNG/share workflow.

**Tech Stack:** Browser ES modules, Canvas 2D, local fonts, Playwright tests.

**Spec:** [Story export design](../specs/2026-12-17-instagram-story-export-design.md)

## Global constraints

- Story is 1080 × 1920. Original PNG dimensions and artwork remain unchanged.
- Tartan Postcard and Burgundy & Bow share the requested copy, split captions and tilted layout.
- PNGs are prepared and saved individually in-browser.

## Review focus

- A delayed font load or PNG encode must not replace a newer selection.
- Three- and four-photo layouts must leave room for both print captions and the two centered footer lines.
- Theme and filter switches must update only their relevant artwork while preserving the captured photos.
- Native share must send the file corresponding to the visible preview.
- The 320 px editor must keep controls readable and tappable.

## Tasks

- [x] Extend `tests/booth.cjs` to exercise Story preview, both themes, copy, layout, PNG dimensions and download parity.
- [x] Implement Canvas composition and Story-only captions in `story.js` and `strip.js`.
- [x] Wire the preview, theme choices and selected-file export in `index.html`, `app.js` and the editor styles.
- [x] Run the browser suite and inspect the resulting Story images. Document the new export controls in `README.md`.
