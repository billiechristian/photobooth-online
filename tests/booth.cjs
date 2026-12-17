const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const { readFile } = require('node:fs/promises');

let browser;
before(async () => {
  browser = await chromium.launch({
    channel: 'chrome',
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream']
  });
});
after(() => browser?.close());

async function booth(t, options = {}) {
  const page = await browser.newPage({ baseURL: 'http://localhost:8000', ...options });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  t.after(async () => {
    await page.close();
    assert.deepEqual(errors, []);
  });
  await page.goto('/');
  return page;
}

test('edition defaults to Christmas Postcard while explicit previews still load', async t => {
  const page = await booth(t);
  for (const [path, expected] of [
    ['/', 'postcard'], ['/?design=', 'postcard'], ['/?design=unknown', 'postcard'],
    ['/?design=postcard', 'postcard'], ['/?design=midnight', 'midnight'], ['/?design=candy', 'candy']
  ]) {
    await page.goto(path);
    assert.equal(await page.locator('html').getAttribute('data-design'), expected, path);
    const art = page.locator('#welcome .art').first();
    assert.equal(await art.getAttribute('src'), 'christmas/' + expected + '.webp');
    assert.ok(await art.evaluate(img => img.naturalWidth > 0));
  }
});

const filterNames = ['Candlelight', 'Contrast', 'Silver Gelatin'];

test('filters transform only the photos and leave the source intact', async t => {
  const page = await booth(t);
  const { keys, samples, original } = await page.evaluate(async () => {
    const { filters, renderStrip } = await import('./strip.js');
    const photo = document.createElement('canvas');
    photo.width = 640;
    photo.height = 512;
    const source = photo.getContext('2d');
    source.fillStyle = 'rgb(120, 80, 40)';
    source.fillRect(0, 0, photo.width, photo.height);
    const strip = document.createElement('canvas');
    const rgb = ctx => Array.from(ctx.getImageData(100, 100, 1, 1).data).slice(0, 3);
    const keys = Object.keys(filters);
    const samples = keys.map(name => {
      renderStrip(strip, [photo, photo, photo], name, 'Nordic Noel');
      return rgb(strip.getContext('2d'));
    });
    return { keys, samples, original: rgb(source) };
  });
  assert.deepEqual(keys, filterNames);
  assert.deepEqual(samples, [[141, 90, 41], [118, 68, 18], [86, 86, 86]]);
  assert.deepEqual(original, [120, 80, 40]);
});

async function checkLayout(page) {
  const { controls, scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    controls: [...document.querySelectorAll('button, a[href]')]
      .filter(e => e.getClientRects().length)
      .map(e => ({
        ...e.getBoundingClientRect().toJSON(),
        label: e.textContent.trim(),
        clipped: e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight
      }))
  }));
  assert.ok(scrollWidth <= innerWidth, 'Horizontal overflow at ' + innerWidth);
  for (const [i, r] of controls.entries()) {
    assert.ok(r.width >= 44 && r.height >= 44 && !r.clipped, r.label);
    for (const other of controls.slice(i + 1)) {
      assert.ok(r.left > other.right || r.right < other.left ||
        r.top > other.bottom || r.bottom < other.top, r.label + ' overlaps ' + other.label);
    }
  }
}

async function checkAccessibility(page) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const issues = await page.evaluate(async () => (await axe.run()).violations.map(issue =>
    [issue.id, issue.nodes.map(node => node.target)]));
  assert.deepEqual(issues, []);
}

async function checkEditor(page) {
  const buttons = page.locator('#filters button');
  assert.deepEqual(await buttons.allTextContents(), filterNames);
  const rects = await buttons.evaluateAll(items => items.map(e => e.getBoundingClientRect().toJSON()));
  assert.equal(rects[0].top, rects[1].top);
  assert.equal(rects[1].top, rects[2].top);
  await checkLayout(page);
}

test('landscape keeps the camera and shutter on screen together', async t => {
  const page = await booth(t, { hasTouch: true, isMobile: true });
  await page.tap('#open');
  await page.waitForSelector('#shoot:enabled');
  for (const [width, height] of [[568, 320], [844, 390]]) {
    await page.setViewportSize({ width, height });
    await checkLayout(page);
    const view = await page.locator('.viewfinder').boundingBox();
    const shutter = await page.locator('#shoot').boundingBox();
    assert.ok(view.y >= 0 && view.y + view.height <= height);
    assert.ok(shutter.y >= 0 && shutter.y + shutter.height <= height);
  }
});

test('short landscape invitations keep the privacy note clear of the village roofs', async t => {
  const page = await booth(t, { isMobile: true, hasTouch: true });
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [[568, 320], [844, 390]]) {
    await page.setViewportSize({ width, height });
    const village = await page.locator('.art.village').boundingBox();
    const note = await page.locator('.privacy').boundingBox();
    // The nearest roof under the text starts 70% down the painting.
    assert.ok(note.y + note.height <= village.y + village.height * .7);
  }
});

async function capture(t, width, height, count) {
  const page = await booth(t, {
    viewport: { width, height }, isMobile: true, hasTouch: true, reducedMotion: 'reduce'
  });
  await page.evaluate(async shareSupported => {
    Object.defineProperties(navigator, {
      canShare: { value: ({ files }) => files[0].type === 'image/png' },
      share: { value: shareSupported ? async ({ files }) => { window.sharedFile = files[0]; } : undefined }
    });
    await document.fonts.ready;
  }, count === 4);
  await checkLayout(page);
  await page.tap('#welcome [data-count="' + count + '"]');
  await page.tap('#open');
  await page.waitForSelector('#shoot:enabled');
  await checkLayout(page);
  assert.equal(await page.textContent('#capture-templates [aria-pressed=true]'), 'Nordic Noel');
  await page.tap('#capture-templates [aria-label="Candy Cane"]');
  await page.tap('#shoot');
  for (const size of [{ width, height }, { width: height, height: width }, { width, height }]) {
    await page.setViewportSize(size);
    const view = await page.locator('.viewfinder').boundingBox();
    const tray = await page.locator('.tray').boundingBox();
    assert.ok(Math.abs(view.width / view.height - 1.25) < .001);
    if (size.height > size.width) {
      assert.ok(view.width >= size.width * .92);
      assert.ok(view.y + view.height <= tray.y);
    } else {
      assert.ok(view.x + view.width < tray.x);
    }
    assert.equal(await page.textContent('#total'), String(count));
    assert.equal(await page.textContent('#capture-templates [aria-pressed=true]'), 'Candy Cane');
    assert.ok(await page.isVisible('#shoot.running'));
  }
  await page.waitForSelector('#download[href]', { timeout: 30000 });
  assert.equal(await page.getAttribute('#formats button:first-child', 'data-format'), 'story');
  assert.equal(await page.getAttribute('#formats [aria-pressed=true]', 'data-format'), 'story');
  assert.ok(await page.isVisible('#story'));
  assert.equal(await page.getAttribute('#download', 'download'), 'christmas-instagram-story.png');
  assert.equal(await page.textContent('#filters [aria-pressed=true]'), 'Candlelight');
  await checkEditor(page);
  return page;
}

test('mobile camera recovers from denial and releases the stream on Back', async t => {
  const page = await booth(t, { hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await checkAccessibility(page);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus-visible').getAttribute('data-count'), '3');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  assert.equal(await page.getAttribute('#welcome [aria-pressed=true]', 'data-count'), '4');
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => {
      throw new DOMException('Denied', 'NotAllowedError');
    };
  });
  await page.tap('#open');
  await page.waitForSelector('#retry');
  assert.match(await page.textContent('#camera-status'), /camera access/i);
  await checkLayout(page);
  await checkAccessibility(page);
  await page.evaluate(() => { delete navigator.mediaDevices.getUserMedia; });
  await page.tap('#retry');
  await page.waitForSelector('#shoot:enabled');
  assert.ok(await page.isEnabled('#shoot'));
  await checkAccessibility(page);
  await page.tap('#sound');
  assert.equal(await page.getAttribute('#sound', 'aria-pressed'), 'false');
  await page.tap('#shoot');
  await page.waitForSelector('#shoot.running');
  await page.tap('#shoot');
  assert.equal(await page.textContent('#countdown'), '');
  await page.tap('#back');
  assert.ok(await page.isVisible('#welcome'));
  assert.ok(await page.locator('video').evaluate(video => !video.srcObject));
});

async function downloadPng(page, selector) {
  const pending = page.waitForEvent('download');
  await page.tap('#download');
  const download = await pending;
  const file = await readFile(await download.path());
  const result = await page.evaluate(async ({ base64, selector }) => {
    const png = new Image();
    png.src = 'data:image/png;base64,' + base64;
    await png.decode();
    const copy = document.createElement('canvas');
    copy.width = png.naturalWidth;
    copy.height = png.naturalHeight;
    copy.getContext('2d').drawImage(png, 0, 0);
    const pixels = canvas => canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
    const downloaded = pixels(copy);
    const preview = pixels(document.querySelector(selector));
    return {
      size: [copy.width, copy.height],
      matches: downloaded.length === preview.length && downloaded.every((v, i) => v === preview[i]),
      photo: [...copy.getContext('2d').getImageData(100, 100, 1, 1).data],
      frame: [...downloaded.slice(0, 3)]
    };
  }, { base64: file.toString('base64'), selector });
  assert.ok(result.matches);
  return { result, file, filename: download.suggestedFilename() };
}

async function verifyDownload(page, count) {
  const { result, file, filename } = await downloadPng(page, '#strip');
  assert.equal(filename, 'christmas-photo-strip.png');
  assert.deepEqual(result.size, [800, count === 3 ? 2003 : 2540]);
  assert.equal(result.photo[0], result.photo[1]);
  assert.equal(result.photo[1], result.photo[2]);
  assert.deepEqual(result.frame, [245, 234, 214]);
  return file;
}

async function verifyStory(page, originalFile, count) {
  await page.evaluate(() => {
    const original = CanvasRenderingContext2D.prototype.fillText;
    window.storyText = [];
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, ...args) {
      if (this.canvas.id === 'story') {
        const point = this.getTransform().transformPoint({ x, y });
        window.storyText.push([text, Math.round(point.x), this.textAlign, this.font, point.y]);
      }
      return original.call(this, text, x, y, ...args);
    };
  });
  await page.getByRole('button', { name: 'Instagram Story' }).tap();
  await page.waitForSelector('#download[href]');
  assert.ok(await page.isHidden('#strip'));
  assert.ok(await page.isVisible('#story'));
  const preview = await page.locator('#preview').boundingBox();
  assert.ok(Math.abs(preview.width / preview.height - 9 / 16) < .002);
  assert.ok(preview.height >= page.viewportSize().height * .7);
  assert.equal(await page.getByRole('group', { name: 'Story theme' }).count(), 0);
  await checkLayout(page);
  await checkAccessibility(page);

  const text = await page.evaluate(() => window.storyText);
  assert.deepEqual(text.map(([label]) => label), [
    'Merry Christmas', 'GRII BSD GS', 'Christmas 2026', '19-12-2026', 'More Than', 'A Christmas Story'
  ]);
  assert.ok(text[1][1] < 540 && text[2][1] < 540 && text[3][1] > 540);
  assert.ok(text[1][4] < text[2][4]);
  assert.deepEqual(text.slice(4).map(([, x, align]) => [x, align]),
    [[540, 'center'], [540, 'center']]);
  assert.equal(text[4][3], text[5][3]);
  assert.ok(text[4][4] < text[5][4]);

  const tartan = await downloadPng(page, '#story');
  assert.equal(tartan.filename, 'christmas-instagram-story.png');
  assert.deepEqual(tartan.result.size, [1080, 1920]);
  await page.locator('#filters').getByText('Contrast').tap();
  await page.waitForSelector('#download[href]');
  const contrast = await downloadPng(page, '#story');
  assert.deepEqual(contrast.result.frame, tartan.result.frame);
  assert.ok(!tartan.file.equals(contrast.file));
  await page.locator('#templates').getByText('Midnight Snow').tap();
  await page.waitForSelector('#download[href]');
  const midnight = await downloadPng(page, '#story');
  assert.ok(!contrast.file.equals(midnight.file));
  await page.locator('#templates').getByText('Nordic Noel').tap();
  await page.locator('#filters').getByText('Silver Gelatin').tap();
  await page.waitForSelector('#download[href]');

  if (count === 4) {
    const current = await downloadPng(page, '#story');
    await page.tap('#share');
    const shared = await page.evaluate(async () => ({
      name: window.sharedFile.name,
      bytes: [...new Uint8Array(await window.sharedFile.arrayBuffer())]
    }));
    assert.equal(shared.name, current.filename);
    assert.ok(current.file.equals(Buffer.from(shared.bytes)));
  }

  await page.getByRole('button', { name: 'Photo strip', exact: true }).tap();
  await page.waitForSelector('#download[href]');
  assert.ok(originalFile.equals(await verifyDownload(page, count)));
}

test('mobile editor, rotation, rapid filter selection and PNG export', async t => {
  await Promise.all([320, 390].map(async width => {
    const height = width === 320 ? 568 : 844;
    const count = width === 320 ? 3 : 4;
    const page = await capture(t, width, height, count);
    await checkAccessibility(page);
    for (const [w, h] of [[568, 320], [844, 390], [768, 1024], [1024, 768], [1440, 900], [width, height]]) {
      await page.setViewportSize({ width: w, height: h });
      await checkEditor(page);
    }
    for (const label of ['Candy Cane', 'Midnight Snow', 'Nordic Noel']) {
      await page.locator('#templates').getByText(label).tap();
      assert.equal(await page.textContent('#templates [aria-pressed=true]'), label);
    }
    await page.waitForSelector('#download[href]');
    const oldUrl = await page.getAttribute('#download', 'href');
    for (const label of ['Silver Gelatin', 'Contrast', 'Silver Gelatin']) {
      await page.locator('#filters').getByText(label).tap();
      assert.equal(await page.textContent('#filters [aria-pressed=true]'), label);
    }
    await page.waitForSelector('#download[href]');
    assert.notEqual(await page.getAttribute('#download', 'href'), oldUrl);
    await page.getByRole('button', { name: 'Photo strip', exact: true }).tap();
    await page.waitForSelector('#download[href]');
    const file = await verifyDownload(page, count);
    if (count === 3) {
      assert.equal(await page.isVisible('#share'), false);
    } else {
      await page.tap('#share');
      const shared = await page.evaluate(async () => [...new Uint8Array(await window.sharedFile.arrayBuffer())]);
      assert.ok(file.equals(Buffer.from(shared)));
    }
    await verifyStory(page, file, count);
    await page.tap('#retake');
    assert.ok(await page.isVisible('#welcome'));
  }));
});
