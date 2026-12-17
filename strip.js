import { eventDate, eventTitle } from './event-config.js';

export const photoWidth = 640;
export const photoHeight = 512;
const margin = 80;
const gap = 25;
const header = 86;
const footer = 331;

export const filters = {
  Candlelight: { saturation: .87, gain: [1.12, 1.04, .87], lift: [12, 6, 1] },
  'Retro Film': { saturation: .84, gain: [.98, 1, .90], lift: [12, 9, 17] },
  'Black & White': { saturation: 0, gain: [1, 1, 1], lift: [0, 0, 0] },
  Contrast: { saturation: 1, gain: [1.25, 1.25, 1.25], lift: [-32, -32, -32] }
};

export const templates = {
  'Nordic Noel': { background: '#f5ead6', ink: '#214737', accent: '#a75047', motif: '✦' },
  'Candy Cane': { background: '#963443', ink: '#fff5e5', accent: '#f2aeaa', motif: '◇' },
  'Midnight Snow': { background: '#172f49', ink: '#eff5ff', accent: '#b5ccec', motif: '✧' }
};

export function drawStoryCaption(context, width, height, template, lines) {
  const theme = templates[template];
  context.fillStyle = theme.background;
  context.fillRect(20, height - footer, width - 40, footer - 20);
  context.fillStyle = theme.ink;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '600 54px Georgia, serif';
  const lineHeight = 62;
  const firstLine = height - footer / 2 - (lines.length - 1) * lineHeight / 2;
  lines.forEach((line, index) => {
    context.fillText(line, width / 2, firstLine + index * lineHeight, width - 96);
  });
}

function drawPlaceholder(context, theme, y, number, active) {
  context.fillStyle = theme.ink;
  context.globalAlpha = .1;
  context.fillRect(margin, y, photoWidth, photoHeight);
  context.globalAlpha = 1;
  context.font = 'italic 128px Georgia, serif';
  context.fillText(String(number), margin + photoWidth / 2, y + photoHeight / 2);
  if (active) {
    context.lineWidth = 16;
    context.strokeRect(margin + 8, y + 8, photoWidth - 16, photoHeight - 16);
  }
}

function tonePhoto(context, x, y, width, height, filter) {
  const { saturation, gain, lift } = filter;
  const image = context.getImageData(x, y, width, height);
  const pixels = image.data;

  for (let offset = 0; offset < pixels.length; offset += 4) {
    const light = pixels[offset] * .2126 + pixels[offset + 1] * .7152 + pixels[offset + 2] * .0722;
    for (let channel = 0; channel < 3; channel++) {
      const index = offset + channel;
      const color = light + (pixels[index] - light) * saturation;
      pixels[index] = color * gain[channel] + lift[channel];
    }
  }

  context.putImageData(image, x, y);
}

export function renderStrip(canvas, photos, filter, template, count = photos.length, activeSlot = -1) {
  const theme = templates[template];
  canvas.width = photoWidth + margin * 2;
  canvas.height = header + count * photoHeight + (count - 1) * gap + footer;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const { width, height } = canvas;
  context.fillStyle = theme.background;
  context.fillRect(0, 0, width, height);
  context.strokeStyle = theme.accent;
  context.lineWidth = 4;
  context.strokeRect(18, 18, width - 36, height - 36);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = theme.accent;
  context.font = '36px Georgia, serif';
  context.fillText(`${theme.motif}   ${theme.motif}   ${theme.motif}`, width / 2, header / 2 + 6);

  for (let index = 0; index < count; index++) {
    const y = header + index * (photoHeight + gap);
    if (!photos[index]) {
      drawPlaceholder(context, theme, y, index + 1, index === activeSlot);
      continue;
    }
    context.drawImage(photos[index], margin, y, photoWidth, photoHeight);
    tonePhoto(context, margin, y, photoWidth, photoHeight, filters[filter]);
  }

  const center = height - footer / 2;
  context.fillStyle = theme.ink;
  context.font = '600 43px Georgia, serif';
  context.fillText(eventTitle, width / 2, center - 36, width - 96);
  context.fillStyle = theme.accent;
  context.font = '600 37px system-ui, sans-serif';
  context.save();
  context.letterSpacing = '6px';
  context.fillText(eventDate, width / 2, center + 41, width - 96);
  context.restore();
}
