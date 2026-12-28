// Shuffle complete links so keyboard navigation follows the visual shelf order.
const shelf = document.querySelector('.wall');
if (shelf && shelf.childElementCount > 1) {
  const books = Array.from(shelf.children);
  for (let i = books.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [books[i], books[j]] = [books[j], books[i]];
  }
  shelf.replaceChildren(...books);
}

// Ordinary page links work without JavaScript. Replay the underline on reselection.
const selected = document.querySelector('nav [aria-current="page"]');
selected?.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  for (const animation of selected.getAnimations({ subtree: true })) {
    animation.currentTime = 0;
    animation.play();
  }
});

// Show design controls in the local preview, or by request with ?tune.
const preview = document.querySelector('.size-preview');
const local = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
if (preview && (local || new URLSearchParams(location.search).has('tune'))) {
  const bio = document.querySelector('.bio');
  const picture = bio.querySelector('.bio-picture');
  const size = preview.querySelector('#bio-size');
  const start = preview.querySelector('#bio-start');
  const last = preview.querySelector('#bio-last');

  function load(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }

  function save(key, value) {
    try {
      if (value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch { /* The controls also work without browser storage. */ }
  }

  function display(slider, pixels) {
    slider.value = pixels;
    slider.setAttribute('aria-valuetext', slider.value + ' pixels');
    slider.nextElementSibling.value = slider.value + ' px';
  }

  let fontSize = Number(load('soumil.bioSize'));
  if (fontSize < 14 || fontSize > 24 || !Number.isFinite(fontSize)) fontSize = null;
  last.checked = load('soumil.bioLast') === 'true';
  // Store the gap relative to the layout width so it scales across displays.
  let gapRatio = Number(load('soumil.bioGap')) || null;
  let photoEnd;
  let width;

  function updateText() {
    bio.style.setProperty('--bio-size', fontSize ? fontSize + 'px' : '');
    display(size, parseFloat(getComputedStyle(bio).fontSize));
  }

  function updateStart() {
    const page = bio.getBoundingClientRect();
    width = page.width;
    photoEnd = picture.getBoundingClientRect().right - page.left;
    const mobile = window.matchMedia('(max-width: 640px)').matches;
    start.min = Math.ceil(photoEnd + Math.max(10, width * 0.015));
    start.max = Math.floor(photoEnd + width * (mobile ? 0.11 : 0.24));
    if (gapRatio === null) {
      bio.style.removeProperty('--bio-gap');
      const gap = mobile ? getComputedStyle(picture).marginRight : getComputedStyle(bio).columnGap;
      display(start, Math.round(photoEnd + parseFloat(gap)));
    } else {
      display(start, Math.round(photoEnd + gapRatio * width));
      bio.style.setProperty('--bio-gap', (start.valueAsNumber - photoEnd) + 'px');
    }
  }

  size.addEventListener('input', () => {
    fontSize = size.valueAsNumber;
    updateText();
    save('soumil.bioSize', fontSize);
  });
  start.addEventListener('input', () => {
    gapRatio = (start.valueAsNumber - photoEnd) / width;
    updateStart();
    save('soumil.bioGap', gapRatio);
  });
  last.addEventListener('change', () => {
    save('soumil.bioLast', last.checked);
  });
  preview.querySelector('button').addEventListener('click', () => {
    fontSize = gapRatio = null;
    last.checked = false;
    for (const key of ['soumil.bioSize', 'soumil.bioGap', 'soumil.bioLast']) save(key, null);
    updateText();
    updateStart();
  });
  window.addEventListener('resize', () => {
    updateText();
    updateStart();
  });
  updateText();
  updateStart();
  preview.hidden = false;
}

// A click has no effect. Only a deliberate mouse drag moves a print.
const wall = document.querySelector('.photo-wall');
if (wall) {
  let topLayer = 1;
  let drag;

  wall.addEventListener('pointerdown', event => {
    const print = event.target.closest('.print');
    if (!print || event.button !== 0 || event.pointerType !== 'mouse') return;
    print.setPointerCapture(event.pointerId);
    drag = { print, x: event.clientX, y: event.clientY, left: print.offsetLeft, top: print.offsetTop };
  });

  wall.addEventListener('pointermove', event => {
    if (!drag || !drag.print.hasPointerCapture(event.pointerId)) return;
    const { print, x, y, left, top } = drag;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    if (!print.classList.contains('dragging')) {
      if (Math.hypot(dx, dy) < 6) return;
      print.classList.add('dragging');
      print.style.zIndex = ++topLayer;
    }
    const group = print.parentElement;
    const margin = print.offsetWidth * 0.055;
    const limit = (position, maximum) => Math.max(margin, Math.min(maximum - margin, position));
    print.style.left = limit(left + dx, group.clientWidth - print.offsetWidth) + 'px';
    print.style.top = limit(top + dy, group.clientHeight - print.offsetHeight) + 'px';
  });

  wall.addEventListener('lostpointercapture', () => {
    drag?.print.classList.remove('dragging');
    drag = undefined;
  });

  // Reapply the appropriate layout after a change of display width.
  let width = wall.clientWidth;
  new ResizeObserver(() => {
    if (wall.clientWidth === width) return;
    width = wall.clientWidth;
    for (const print of wall.querySelectorAll('.print')) {
      print.style.removeProperty('left');
      print.style.removeProperty('top');
      print.style.removeProperty('z-index');
    }
  }).observe(wall);
}
