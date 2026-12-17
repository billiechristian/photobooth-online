# Christmas booth preview checks

Tested 15 December 2026 in local headless Chrome with a simulated camera. The browser produced actual PNG files. A test double accepted the share payload. Physical cameras, audible playback and iPhone share sheets remain unverified. Field performance was not measured.

## Design decisions

| Booth | Energy / rhythm / motion | Direction for GRII BSD GS guests | Starting strip |
| --- | --- | --- | --- |
| Christmas Postcard | 2 / 2 / 1 | Great Vibes and Fraunces recall handwritten greetings and printed cards. The village frames a centered invitation with space below for snow. | Nordic Noel |
| Midnight Snow | 1 / 2 / 1 | Cormorant Garamond and warm gold evoke a storybook. Left-aligned controls balance the globe, which moves above them on phones. | Midnight Snow |
| Candy Cane | 3 / 3 / 1 | Lilita One, the tilted camera sticker and candy stripes turn the screen into a holiday poster. The yellow shutter action stands out against red. | Candy Cane |

DM Sans keeps control labels readable across all three. The count buttons sit together to signal a choice. Extra space separates that choice from the camera action. A single column on phones keeps the shutter within thumb reach. The capture view preserves the side-by-side viewfinder and strip.

## Interaction checks

| Control | Observed result across the three designs |
| --- | --- |
| Comparison links | Each opened its matching booth on 8101, 8102 or 8103 in a new tab. |
| Embedded Open camera and Back | Each frame opened the simulated stream, then released it and returned to the invitation. |
| 3 photos and 4 photos | Tab and Space selected four. Selecting three restored three. Capture buttons also updated the slot count. |
| Open camera | The viewfinder started, with the matching template selected. |
| Nordic Noel, Candy Cane, Midnight Snow | Each could be selected before capture. In the editor all three produced distinct canvas output. |
| Sound | Toggling changed the label and pressed state. Sessions finished with sound enabled and disabled. |
| Start countdown and Stop countdown | Starting showed the running control. Stopping allowed a new session. A full run moved the strip to the editor. |
| Candlelight, Frost, Cranberry, Evergreen | Each selection produced distinct canvas output. |
| Download PNG | Verified downloaded PNG headers at 800 × 2003 for three photos and 800 × 2540 for four, on all three ports. |
| Save to Photos | With file sharing simulated, the handler delivered a nonempty PNG. Native saving requires device testing. |
| Retake photos | Returned to the invitation. |
| Try again | Simulated access denial showed recovery instructions. Retrying with denial still active returned to the recovery screen. |

## Antislop delivery gate

### Hard gates

- PASS R-02. No em dash in the interface copy.
- PASS R-03. Chrome layout checks covered widths of 320, 390, 768, 1024 and 1440 pixels. No horizontal overflow or controls below 44 pixels in the checked states.
- PASS R-17. Counts reflect available slots and the event date comes from event-config.js.
- PASS R-18. No testimonials appear.
- PASS R-23. The organizer authorized original artwork and layouts for all three options.
- PASS R-24. Each comparison link opened the correct local port. The booth uses in-page controls.
- PASS R-25. After correcting template ink colors, axe reported no contrast violations at 390 or 1440 pixels. The star mask keeps the title and controls clear.
- PASS R-26. See the interaction results above.
- PASS R-27. Numbered empty slots, camera opening, PNG preparation, access failure and retry each have visible states.
- PASS R-28. The booth contains no FAQ.
- PASS R-32. Native buttons and links support keyboard operation. Chrome keyboard checks selected the count using Tab and Space. Focus has an offset outline.
- PASS R-33. HTML, CSS and JavaScript hold the design changes directly. The preview server only redirects and serves files.
- PASS R-34. All three fixed designs ran through capture, editing, download and retry.
- PASS R-35. Chrome completed the flows above without page or console errors.
- PASS R-36. The privacy note reflects local canvas processing. No invented security or speed claims.
- PASS R-37. The Christmas brief and event specification guide the three directions recorded above.
- PASS R-38. The illustrations depict holiday scenes. The live strip contains only the camera frames from that session.
- PASS R-39. Named native controls, pressed states, focus outlines, descriptive or empty image alternatives and reduced-motion handling are present. The single-screen booth needs no navigation menu.
- PASS R-40. Artwork, video and comparison frames have dimensions. The selected HTML image has high fetch priority. Fonts and images are local.

### Visual purpose

- PASS R-01. Pine and cranberry match the painted village. Navy and gold match the night scene. Red and cream match the camera sticker.
- PASS R-04. Strip icons show shot counts. Camera and sound icons identify their actions. The star repeats the Christmas artwork.
- PASS R-06. The typeface choices are recorded in the design table.
- PASS R-07. Candy stripes echo the cane. A static star field extends the globe's sky at the edges.
- PASS R-08. Arrows indicate a return or the comparison links opening a new tab.
- PASS R-09. The event name appears once in the header without a badge.
- PASS R-10. No glass effects.
- PASS R-12. The strip shadow separates paper from the tray. The candy controls use short ink shadows to echo the sticker outline.
- PASS R-13. No interface glow effects.
- PASS R-14. Only the comparison page repeats panes, giving each alternative equal space.
- PASS R-19. Hover and press feedback mark interaction. The brief shutter flash signals a capture and respects reduced motion. No looping animation.
- PASS R-22. The commissioned holiday direction connects the church village, snowy globe and camera mascot to the Christmas event.

### Liveliness

- PASS. Each design has explicit energy, rhythm and motion values in the design table.
- PASS. The centered postcard, quiet split scene and asymmetric poster use distinct compositions.
- PASS. Guests choose a photo count and open the camera, then focus on the live view and finally the finished strip.
- PASS. Spacing separates the event identity, count choice and primary action.
- PASS. Cranberry, gold or yellow identifies the main action in its respective theme.
- PASS. Painted branches, the night sky or the candy stripe repeats through the flow.
- PASS. The three directions were named before building the designs.

### Craftsmanship and UI checklist

- PASS C-1. The table and visual-purpose checks record each major decision.
- PASS C-2. The interaction table covers each action and names the simulated share boundary.
- PASS C-3. Each screen serves one step in taking and saving the strip.
- PASS C-4. Phone and desktop checks cover both shot counts, permission failure and reduced-motion settings.
- PASS C-5. The event metadata is shared with the export.
- PASS R-05. The guest flow replaces marketing sections. No nested feature boxes, decorative status indicators, dashboard shell or filler data.
- PASS R-11. The count controls and camera frame use different radii. The camera frame follows the 5 to 4 crop.
- PASS R-15. Open camera, Start countdown, Download PNG and Retake photos describe their actions.
- PASS R-16. No promotional slogans or decorative emoji.
- PASS R-20. The theme illustrations and type choices distinguish the options independently of the event name.
- PASS R-21. Each fixed palette preserves the lighting and printed colors of its corresponding artwork.
- PASS R-29. Each interface uses its named core colors and one action accent. Template swatches represent the actual strip colors.
- PASS R-30. All three illustrations were created for this project.
- PASS R-31. Reasons for palette, composition, typography, spacing, control shapes and artwork are recorded above.

## 15 December 2026 follow-up | Default postcard and mobile filters

The Postcard is now the default. This section supersedes the earlier filter list and records the checks for the changes. The original artwork, palette and type choices above still apply.

### Antislop checks for the updated screens

- PASS R-01, R-06, R-20, R-23, R-37. After local fonts loaded, the default invitation and port 8101 produced identical screenshots at 390 × 844 and 1440 × 900. The approved illustrations are reused.
- PASS R-02, R-15, R-16, R-36, R-38. Candlelight, Retro Film, Black & White and Contrast name the effects. Retro Film uses a custom color treatment inspired by Fujifilm. No additional marketing claims appear.
- PASS R-03, R-05, R-31. Four equal filter targets in two rows keep Black & White legible. The preview stacks above controls below 650 pixels and moves beside them at tablet and desktop widths. The landscape shutter moves beside the camera to keep both in view.
- PASS R-24, R-26, R-27. Open camera, permission denial, Try again and Back exercised the real controls with simulated video. Sound changed state. Start and Stop toggled the countdown. Retake returned to the invitation. There is no fixed navigation covering controls.
- PASS R-25, R-32, R-39. Axe returned no violations on the checked welcome, denial, camera and editor states. Tab exposed focus, Space selected four photos and touch activated the controls. Pressed states use borders or underlines. The privacy note clears the painted rooftops in short landscape views.
- PASS R-19, R-34, R-40. Reduced-motion mode was enabled for capture. Explicit editions loaded their own artwork. Images retain their dimensions and high loading priority. Field performance was not measured.
- PASS R-35. Six Chrome tests passed with no page or console errors. RGB samples matched the expected output for each preset. Switching quickly between filters produced a final Black & White download with a colored frame. Every decoded pixel matched the editor for both 800 × 2003 and 800 × 2540 downloads. A simulated share received the same PNG bytes. Download worked without sharing.
- PASS mobile layout checks. Tested 320 × 568, 390 × 844, 568 × 320, 844 × 390, 768 × 1024, 1024 × 768 and 1440 × 900. The checked controls measured at least 44 × 44 CSS pixels, had space between them and showed no clipping or horizontal overflow. The viewfinder kept its 5:4 crop and selected template when the viewport rotated during capture. Vertical scrolling keeps the last action reachable on short screens.

The tests simulate touch, camera input and native sharing in desktop Chrome. Physical iPhone Safari and Android camera access, sensor rotation and native photo saving still need device verification over HTTPS.
