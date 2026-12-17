# GRII GS BSD Christmas Photo Booth

Guests at the Christmas event can take a set of photos on their phones, style them, and keep a finished image. The booth will use an original Christmas design and follow the reference site's capture, preview, and customization flow.

## Guest flow

1. Choose three or four photos. Start the camera with a tap and take the photos with a visible countdown. Show a retry action if the camera fails and let guests retake the session from the preview.
2. Preview the set. Pick one of four filters (Candlelight, Frost, Cranberry, or Evergreen) and one of three templates (Nordic Noel, Candy Cane, or Midnight Snow). Every template supports both photo counts. Changes appear in the preview before export.
3. Download the finished PNG with one tap. On browsers that support sharing the PNG file, offer a Save to Photos button that opens the native share sheet. On iPhone, guests choose Save Image there. Keep the download action available on every device.

## Approaches

A static website can open the camera and render the finished image in the browser. The event organizer edits a config file and redeploys when the title changes. A hosted settings page would support live edits and would require authentication and server-side storage. The organizer chose the config file.

## Implementation and deployment

Use browser camera APIs and Canvas for capture, preview, and PNG export. Stop the camera when guests finish capture or leave the camera screen. Keep the photos on the device. Show recovery instructions if the camera is unavailable or permission is denied.

Set the config title to **GRII GS BSD Christmas 2026** and render it on all three templates. Keep deployment compatible with HTTPS static hosting. The static hosting provider can be selected when publishing.

Verify both photo counts, every filter and template, retake, PNG export, camera failure recovery, and the share flow on a supported iPhone. The browser and operating system control the final save location.
