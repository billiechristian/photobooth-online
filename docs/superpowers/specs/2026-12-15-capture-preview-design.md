# Live Christmas photo strip

Guests can see which pose comes next and check each photo in the strip while they still have time to reposition.

## Approaches

The organizer chose template selection before capture so guests see their chosen frame fill up alongside the camera. Using a default frame until the editing screen would save a selection up front but delay that preview. Guests can still change templates and choose filters after capture.

## Capture

Show the camera on the left and a compact strip on the right, including on phones. Start with three or four numbered slots. Show “Photo 1 of 4” for the first of four shots and highlight the current slot. Keep the shot number separate from the three-second countdown.

At each successful capture, clear the countdown, flash the viewfinder briefly, play a shutter click, and fill the matching slot. Hold the completed shot number for 1.5 seconds before starting the next three-second countdown. After the last shot, show the completed strip briefly and open the editor.

Include a sound toggle. Respect reduced motion and let capture continue if audio is unavailable. Leaving capture, stopping the countdown, or interrupting the camera cancels pending shots and clears partial previews for the next attempt.

## Strip and export

Use the same framing for the camera, live strip, editor, and saved PNG. At 800 units wide, use 80-unit side margins, 86 units above the first photo, 640 × 512 photos, 25-unit gaps, and a 331-unit footer. Scale together for the preview. Keep each template’s decorative motif above the photos.

Read the event title and fixed date from `event-config.js`. Center these two lines beneath the last photo on all three templates, with a smaller date in the template’s accent color.

```text
GRII BSD GS Christmas 2026
        19-12-2026
```

The page header uses the same title. The date always comes from the event settings, regardless of the device date. Keep capture feedback and slot numbers out of the exported image.

Verify both counts and all templates on phone and desktop layouts. Check the delay, cancellation during the pause, silent capture, and footer alignment in previews and saved PNGs.
