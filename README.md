# Christmas Photo Booth

Guests choose three or four photos and a template before starting the countdown. Each shot fills the strip beside the camera. A shutter click and brief flash mark each capture, with a 1.5-second pause before the next countdown. Guests can switch sound off and change the template after capture.

The editor starts with **Candlelight**. Choose **Retro Film** for muted colors and warm highlights inspired by Fujifilm, **Black & White** for monochrome photos, or **Contrast** for deeper shadows and brighter highlights. Filters leave the frame and event text in color. The browser builds the finished PNG on the device.

## Preview locally

Run `python3 -m http.server 8000 --bind 127.0.0.1` from this folder and open <http://localhost:8000>. Christmas Postcard opens by default with the Nordic Noel strip. Allow camera access when prompted.

### Compare the three Christmas designs

Run `python3 preview.py` in this folder, then open [the comparison page](http://localhost:8101/christmas/compare.html). Stop the three local servers together with Ctrl+C. Each title opens its booth in a new tab. Allow camera access on each port and use one camera session at a time.

| Preview | On any static host | Initial strip |
| --- | --- | --- |
| [Christmas Postcard](http://localhost:8101/) | `?design=postcard` | Nordic Noel |
| [Midnight Snow](http://localhost:8102/) | `?design=midnight` | Midnight Snow |
| [Candy Cane](http://localhost:8103/) | `?design=candy` | Candy Cane |

The previews share the same camera, editor and download code. Missing or unknown design parameters also open Christmas Postcard on a static host. The comparison page points to localhost and is for local review only.

## Set the event title and date

Edit `eventTitle` and `eventDate` in [event-config.js](event-config.js) before publishing. The title **GRII BSD GS Christmas 2026** appears in the site header. The original strip prints the title and fixed date **19-12-2026**. The Story places the title on the left strip and the date on the right strip.

## Deploy

Publish `index.html`, `styles.css`, `app.js`, `strip.js`, `story.js`, `event-config.js` and the `christmas/` directory on a static host with HTTPS. Keep `christmas/themes.css`, the WebP illustrations and `christmas/fonts/` (including licenses) at their existing paths. On a phone, open the published HTTPS URL for camera access. There is no build step.

## Save your photos

Choose **Photo strip** to save the original PNG. Choose **Instagram Story** to save a 1080 × 1920 Tartan Postcard PNG. Both use the photos, filter, and template shown in the editor.

When the browser supports sharing PNG files, **Save to Photos** opens the phone's share sheet for the selected format. On iPhone, choose **Save Image** in that sheet. Check camera permission and both save actions on an iPhone using the published HTTPS URL.

## Browser tests

With the booth running on port 8000, run these commands in another terminal from this folder. The tests use Node.js, local Chrome and a simulated camera. The packages are for testing only.

```sh
npm install --prefix /private/tmp/booth-check playwright-core axe-core
NODE_PATH=/private/tmp/booth-check/node_modules node --test tests/booth.cjs
```
