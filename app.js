import { eventDate, eventTitle } from './event-config.js';
import { filters, photoHeight, photoWidth, renderStrip, templates } from './strip.js';
import { renderStory } from './story.js';

const get = id => document.getElementById(id);
const welcome = get('welcome');
const capture = get('capture');
const studio = get('studio');
const video = get('video');
const shoot = get('shoot');
const retry = get('retry');
const status = get('camera-status');
const countdown = get('countdown');
const confirmation = get('confirmation');
const sound = get('sound');
const countButtons = document.querySelectorAll('button[data-count]');
const photos = [];
const download = get('download');
const share = get('share');
const saveStatus = get('save-status');
const strip = get('strip');
const story = get('story');
const formatButtons = get('formats').querySelectorAll('button');
let format = 'story';
let storyFonts;
let filter = Object.keys(filters)[0];
const edition = document.documentElement.dataset.design;
let template = { midnight: 'Midnight Snow', candy: 'Candy Cane' }[edition] ?? Object.keys(templates)[0];
let exportVersion = 0;
let exportUrl;
let exportFile;
let photoCount = 3;
let session = 0;
let running = false;
let audio;
let shutter;
let flash;

function show(screen) {
  for (const section of [welcome, capture, studio]) section.hidden = section !== screen;
  screen.querySelector('h1').focus();
}

function stopCamera() {
  session += 1;
  for (const track of video.srcObject?.getTracks() ?? []) track.stop();
  video.srcObject = null;
}

function updateLiveStrip(activeSlot = photos.length) {
  strip.setAttribute('aria-label', `${template}, ${photos.length} of ${photoCount} photos captured`);
  renderStrip(strip, photos, filter, template, photoCount, activeSlot);
}

function setRunning(value) {
  running = value;
  shoot.classList.toggle('running', running);
  shoot.textContent = running ? 'Stop countdown' : 'Start countdown';
  for (const button of capture.querySelectorAll('[data-count], #capture-templates button')) {
    button.disabled = running;
  }
}

function resetCapture() {
  photos.length = 0;
  setRunning(false);
  flash?.cancel();
  countdown.textContent = '';
  confirmation.textContent = '';
  get('pose').textContent = '1';
  updateLiveStrip();
}

function cameraError(message = 'Camera unavailable. Check camera access in your browser and try again.') {
  stopCamera();
  resetCapture();
  status.textContent = message;
  shoot.hidden = true;
  retry.hidden = false;
}

async function openCamera() {
  stopCamera();
  const current = session;
  resetCapture();
  show(capture);
  shoot.hidden = false;
  shoot.disabled = true;
  retry.hidden = true;
  status.textContent = 'Opening camera…';

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
      audio: false
    });
    if (current !== session) {
      for (const track of stream.getTracks()) track.stop();
      return;
    }
    video.srcObject = stream;
    const track = stream.getVideoTracks()[0];
    const interrupted = () => {
      if (video.srcObject === stream) cameraError('Camera interrupted. Try again to take a new set of photos.');
    };
    track.addEventListener('ended', interrupted);
    await video.play();
    if (current !== session) return;
    track.addEventListener('mute', interrupted);
    status.textContent = '';
    shoot.disabled = false;
  } catch {
    if (current === session) cameraError();
  }
}

function takePhoto() {
  const photo = document.createElement('canvas');
  const ratio = photoWidth / photoHeight;
  const height = Math.min(video.videoHeight, video.videoWidth / ratio);
  const width = height * ratio;
  photo.width = photoWidth;
  photo.height = photoHeight;
  const context = photo.getContext('2d');
  context.translate(photo.width, 0);
  context.scale(-1, 1);
  context.drawImage(video, (video.videoWidth - width) / 2, (video.videoHeight - height) / 2,
    width, height, 0, 0, photo.width, photo.height);
  photos.push(photo);
}

function clearExport() {
  exportVersion += 1;
  if (exportUrl) URL.revokeObjectURL(exportUrl);
  exportUrl = undefined;
  exportFile = undefined;
  download.removeAttribute('href');
  download.setAttribute('aria-disabled', 'true');
  download.classList.add('disabled');
  share.hidden = true;
}

function updateStrip() {
  renderStrip(strip, photos, filter, template);
  prepareDownload();
}

async function prepareDownload() {
  clearExport();
  const version = exportVersion;
  const isStory = format === 'story';
  const canvas = isStory ? story : strip;
  const filename = isStory ? 'christmas-instagram-story.png' : 'christmas-photo-strip.png';
  download.download = filename;
  download.textContent = isStory ? 'Download Story PNG' : 'Download PNG';
  saveStatus.textContent = 'Preparing PNG…';

  if (isStory) {
    story.hidden = true;
    // Wait for the local typefaces before baking the lettering into the PNG.
    storyFonts ??= Promise.allSettled([
      document.fonts.load('116px Pen'),
      document.fonts.load('600 72px Night')
    ]);
    await storyFonts;
    if (version !== exportVersion) return;
    renderStory(story, strip, template, photos.length);
    story.hidden = false;
  }

  canvas.toBlob(blob => {
    if (version !== exportVersion) return;
    if (!blob) {
      saveStatus.textContent = 'Could not prepare the PNG. Select an export format to retry.';
      return;
    }

    exportUrl = URL.createObjectURL(blob);
    download.href = exportUrl;
    download.removeAttribute('aria-disabled');
    download.classList.remove('disabled');
    exportFile = new File([blob], filename, { type: blob.type });
    share.hidden = !navigator.share || !navigator.canShare?.({ files: [exportFile] });
    saveStatus.textContent = '';
  }, 'image/png');
}

function selectFormat(next) {
  format = next;
  const isStory = format === 'story';
  for (const button of formatButtons) {
    button.setAttribute('aria-pressed', button.dataset.format === format);
  }
  strip.hidden = isStory;
  story.hidden = true;
  prepareDownload();
}

function addOptions(id, options, choose) {
  const group = get(id);
  for (const [index, label] of Object.keys(options).entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    if (id === 'capture-templates') {
      const theme = templates[label];
      button.setAttribute('aria-label', label);
      button.dataset.motif = theme.motif;
      button.style.setProperty('--swatch', theme.background);
      button.style.setProperty('--swatch-ink', theme.ink);
    }
    button.setAttribute('aria-pressed', id === 'filters' ? index === 0 : label === template);
    button.addEventListener('click', () => choose(label));
    group.append(button);
  }
}

function selectTemplate(label) {
  template = label;
  for (const button of document.querySelectorAll('#templates button, #capture-templates button')) {
    button.setAttribute('aria-pressed', button.textContent === template);
  }
  if (capture.hidden) updateStrip();
  else updateLiveStrip();
}

function openStudio() {
  studio.dataset.count = photos.length;
  get('preview').append(strip);
  strip.setAttribute('aria-label', 'Finished photo strip preview');
  show(studio);
  selectFormat('story');
}

const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

// Unlock audio during the button tap. The timed shutter runs outside that gesture.
function prepareShutter() {
  if (sound.getAttribute('aria-pressed') !== 'true') return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (shutter) return;
    shutter = audio.createBuffer(1, Math.ceil(audio.sampleRate * .16), audio.sampleRate);
    const samples = shutter.getChannelData(0);
    // Two short, decaying noise bursts make the shutter's double click.
    for (const [offset, duration, volume] of [[0, .045, .38], [.063, .095, .25]]) {
      const start = Math.round(offset * audio.sampleRate);
      const length = Math.round(duration * audio.sampleRate);
      for (let i = 0; i < length; i++) {
        samples[start + i] = (Math.random() * 2 - 1) * volume * Math.exp(-5 * i / length);
      }
    }
  } catch {
    shutter = null;
  }
}

function signalShot() {
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    flash = get('flash').animate?.([{ opacity: .85 }, { opacity: 0 }], 240);
  }
  if (!shutter || sound.getAttribute('aria-pressed') !== 'true') return;
  try {
    const source = audio.createBufferSource();
    source.buffer = shutter;
    const lowpass = audio.createBiquadFilter();
    lowpass.frequency.value = 2800;
    source.connect(lowpass).connect(audio.destination);
    source.start();
  } catch {
    shutter = null;
  }
}

async function runCapture() {
  if (running) {
    session += 1;
    resetCapture();
    return;
  }
  prepareShutter();
  setRunning(true);
  const current = session;

  for (let pose = 1; pose <= photoCount; pose++) {
    confirmation.textContent = '';
    get('pose').textContent = pose;
    if (pose > 1) updateLiveStrip();
    for (let seconds = 3; seconds >= 1; seconds--) {
      countdown.textContent = seconds;
      await wait(1000);
      if (current !== session) return;
    }
    countdown.textContent = '';
    const track = video.srcObject?.getVideoTracks()[0];
    if (!video.videoWidth || video.readyState < 2 || track?.readyState !== 'live' || track.muted) {
      cameraError('Camera interrupted. Try again to take a new set of photos.');
      return;
    }
    takePhoto();
    signalShot();
    updateLiveStrip(-1);
    confirmation.textContent = pose === photoCount ? 'All photos captured ✓' : `Photo ${pose} captured ✓`;
    await wait(pose === photoCount ? 750 : 1500);
    if (current !== session) return;
  }

  stopCamera();
  setRunning(false);
  openStudio();
}

function backToWelcome() {
  stopCamera();
  clearExport();
  strip.hidden = false;
  get('tray').append(strip);
  resetCapture();
  show(welcome);
}

for (const button of countButtons) {
  button.addEventListener('click', () => {
    photoCount = Number(button.dataset.count);
    for (const option of countButtons) {
      option.setAttribute('aria-pressed', option.dataset.count === button.dataset.count);
    }
    get('total').textContent = photoCount;
    if (!capture.hidden) updateLiveStrip();
  });
}

sound.addEventListener('click', () => {
  const enabled = sound.getAttribute('aria-pressed') !== 'true';
  sound.setAttribute('aria-pressed', enabled);
  sound.querySelector('span').textContent = enabled ? 'Sound on' : 'Sound off';
  if (enabled) prepareShutter();
});

get('open').addEventListener('click', openCamera);
retry.addEventListener('click', openCamera);
shoot.addEventListener('click', runCapture);
get('back').addEventListener('click', backToWelcome);
get('retake').addEventListener('click', backToWelcome);
document.addEventListener('visibilitychange', () => {
  if (document.hidden && !capture.hidden) {
    cameraError('Camera paused while you were away. Try again to take a new set of photos.');
  }
});
window.addEventListener('pagehide', () => {
  if (!capture.hidden) backToWelcome();
});

get('event-title').textContent = eventTitle;
if (edition) {
  get('open').querySelector('svg').removeAttribute('hidden');
  get('event-date').hidden = false;
  get('event-date').textContent = eventDate;
  get('count-label').textContent = 'How many photos?';
  if (edition === 'midnight') {
    const sky = document.createElement('div');
    sky.className = 'sky';
    sky.setAttribute('aria-hidden', 'true');
    document.body.prepend(sky);
    for (let i = 1; i <= 145; i++) {
      const star = document.createElement('i');
      star.style.left = (i * 61.8034 % 100) + '%';
      star.style.top = (i * i * 1.417 % 100) + '%';
      if (i % 8 === 0) star.textContent = i % 16 ? '✧' : '✦';
      sky.append(star);
    }
  }
}
addOptions('filters', filters, label => {
  filter = label;
  for (const button of get('filters').children) {
    button.setAttribute('aria-pressed', button.textContent === filter);
  }
  updateStrip();
});
addOptions('templates', templates, selectTemplate);
addOptions('capture-templates', templates, selectTemplate);

for (const button of formatButtons) {
  button.addEventListener('click', () => selectFormat(button.dataset.format));
}

share.addEventListener('click', async () => {
  if (!exportFile) return;
  const version = exportVersion;
  share.disabled = true;
  try {
    await navigator.share({ files: [exportFile] });
  } catch (error) {
    if (error.name !== 'AbortError' && version === exportVersion) {
      saveStatus.textContent = 'Could not open sharing. Use Download PNG to save your photo.';
    }
  } finally {
    share.disabled = false;
  }
});
