import { eventDate, eventTitle } from './event-config.js';
import { drawStoryCaption } from './strip.js';

function tartan(ctx) {
  ctx.fillStyle = '#57151e';
  ctx.fillRect(0, 0, 1080, 1920);
  for (const vertical of [false, true]) {
    ctx.save();
    if (vertical) {
      ctx.translate(1080, 0);
      ctx.rotate(Math.PI / 2);
    }
    for (let y = -34; y < 1920; y += 214) {
      for (const [offset, width, color] of [
        [0, 66, '#300c1569'], [20, 19, '#ad33364a'], [91, 32, '#832b344d'],
        [135, 4, '#edb18a53'], [145, 2, '#edb18a36'], [180, 22, '#330a1359']
      ]) {
        ctx.fillStyle = color;
        ctx.fillRect(0, y + offset, 1920, width);
      }
    }
    ctx.restore();
  }
  ctx.fillStyle = '#eeb18c12';
  for (let y = 0; y < 1920; y += 7) ctx.fillRect(0, y, 1080, 1);
}
function stamp(ctx) {
  const x = 64, y = 332, width = 952, height = 1300, step = 28;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, width, height);
  ctx.clip();
  ctx.fillStyle = '#ead5ae';
  for (let i = x + step / 2; i < x + width; i += step) {
    for (const edge of [y, y + height]) {
      ctx.moveTo(i + 8, edge);
      ctx.arc(i, edge, 8, 0, Math.PI * 2);
    }
  }
  for (let i = y + step / 2; i < y + height; i += step) {
    for (const edge of [x, x + width]) {
      ctx.moveTo(edge + 8, i);
      ctx.arc(edge, i, 8, 0, Math.PI * 2);
    }
  }
  ctx.fill('evenodd');
  ctx.restore();
}
function print(ctx, strip, template, caption, x, y, width, angle) {
  const scale = width / strip.width;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle * Math.PI / 180);
  ctx.scale(scale, scale);
  ctx.translate(-strip.width / 2, -strip.height / 2);
  ctx.shadowColor = '#1a0f0661';
  ctx.shadowOffsetY = 15;
  ctx.shadowBlur = 25;
  ctx.drawImage(strip, 0, 0);
  ctx.shadowColor = 'transparent';
  drawStoryCaption(ctx, strip.width, strip.height, template, caption);
  ctx.restore();
}

function label(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText(text, 540, y);
}

export function renderStory(canvas, strip, template, count) {
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  const ink = '#ffebcc';

  tartan(ctx);
  stamp(ctx);
  ctx.strokeStyle = '#8d534d65';
  ctx.lineWidth = 2;
  ctx.strokeRect(88, 356, 904, 1252);

  label(ctx, 'Merry Christmas', 272, '116px Pen, Georgia, serif', ink);
  const width = count === 3 ? 388 : 340;
  const titleLines = eventTitle.split(/ (?=Christmas \d{4}$)/);
  print(ctx, strip, template, titleLines, 310, 905, width, -4);
  print(ctx, strip, template, [eventDate], 770, 1040, width, 4);

  const footerFont = '600 72px Night, Georgia, serif';
  label(ctx, 'More Than', 1732, footerFont, ink);
  label(ctx, 'A Christmas Story', 1810, footerFont, ink);
}
