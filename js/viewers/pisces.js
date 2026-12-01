// Viewer for the Pisces V exhibit: the story told in frames captured from the build.
// Plays itself while on screen; chapter buttons and arrows take over.

const DIR = 'assets/projects/pisces/';
const CHAPTERS = [
  { id: 'ward', label: 'Dec 7, 1941', place: 'USS Ward · off Pearl Harbor' },
  { id: 'debate', label: '60 years', place: 'The debate' },
  { id: 'dive', label: 'Aug 28, 2002', place: 'Pisces V · 400 m down' },
  { id: 'found', label: 'The evidence', place: 'Conning tower, starboard side' },
];
const FRAMES = [
  { src: '01_dawn', ch: 'ward', caption: 'Dawn on the destroyer\'s bow, counting down to the attack' },
  { src: '02_intercom', ch: 'ward', caption: 'The intercom reports a periscope sighting' },
  { src: '03_tower', ch: 'ward', caption: 'A midget sub\'s conning tower breaks the surface' },
  { src: '04_firing', ch: 'ward', caption: '"Found it! Firing!"' },
  { src: '05_splash', ch: 'ward', caption: 'A shell lands at the conning tower' },
  { src: '06_debate', ch: 'debate', caption: 'Did the Ward really sink the sub? Nobody could prove it' },
  { src: '07_welcome', ch: 'dive', caption: 'Visitors take a seat in the Pisces V' },
  { src: '08_inside', ch: 'dive', caption: 'Inside the crew sphere, looking out the viewport' },
  { src: '09_hull', ch: 'dive', caption: 'The wreck appears in the floodlights' },
  { src: '10_pisces4', ch: 'dive', caption: 'The Pisces IV works the bottom nearby' },
  { src: '11_hole', ch: 'found', caption: 'Searching the conning tower with the light' },
  { src: '12_found', ch: 'found', caption: 'Hold the beam on the shell hole to lock it in' },
  { src: '13_done', ch: 'found', caption: 'The answer to a 60-year-old debate' },
];
const HOLD = 4200; // ms per frame while auto-playing

export function initPiscesViewer(container) {
  container.classList.add('gallery-viewer', 'story-viewer');
  const stage = document.createElement('div');
  stage.className = 'gallery-stage';
  const images = [document.createElement('img'), document.createElement('img')];
  images.forEach((img) => { img.alt = ''; img.decoding = 'async'; stage.append(img); });

  const label = document.createElement('div');
  label.className = 'story-label';
  const place = document.createElement('p');
  place.className = 'story-place';
  const caption = document.createElement('p');
  caption.className = 'story-caption';
  label.append(place, caption);
  container.append(stage, label);

  const ui = document.createElement('div');
  ui.className = 'viewer-ui gallery-ui story-ui';
  const chSeg = document.createElement('div');
  chSeg.className = 'segmented gallery-views';
  const nav = document.createElement('div');
  nav.className = 'segmented story-nav';
  const count = document.createElement('span');
  count.className = 'story-count';
  ui.append(chSeg, nav);
  container.append(ui);

  const progress = document.createElement('div');
  progress.className = 'story-progress';
  container.append(progress);

  let index = 0, front = 0, playing = true, onScreen = false, timer = null;

  const show = () => {
    const f = FRAMES[index];
    const ch = CHAPTERS.find((c) => c.id === f.ch);
    const next = images[1 - front];
    const src = DIR + f.src + '.jpg';
    if (!images[front].src.endsWith(src)) {
      next.onload = () => {
        next.classList.add('is-front');
        images[front].classList.remove('is-front');
        front = 1 - front;
      };
      next.src = src;
      next.alt = f.caption;
    }
    place.textContent = ch.place;
    caption.textContent = f.caption;
    count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(FRAMES.length).padStart(2, '0')}`;
    chSeg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', b.dataset.id === f.ch));
    // Preload the next frame so the crossfade never waits
    new Image().src = DIR + FRAMES[(index + 1) % FRAMES.length].src + '.jpg';
    schedule();
  };

  const schedule = () => {
    clearTimeout(timer);
    progress.classList.remove('is-running');
    if (!playing || !onScreen) return;
    void progress.offsetWidth; // restart the bar animation
    progress.style.animationDuration = HOLD + 'ms';
    progress.classList.add('is-running');
    timer = setTimeout(() => { index = (index + 1) % FRAMES.length; show(); }, HOLD);
  };

  const go = (i) => { playing = false; index = (i + FRAMES.length) % FRAMES.length; show(); };

  const button = (parent, text, onClick, id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    if (id) b.dataset.id = id;
    b.addEventListener('click', onClick);
    parent.append(b);
    return b;
  };
  CHAPTERS.forEach((c) => button(chSeg, c.label, () => go(FRAMES.findIndex((f) => f.ch === c.id)), c.id));
  button(nav, '‹', () => go(index - 1)).setAttribute('aria-label', 'Previous frame');
  nav.append(count);
  button(nav, '›', () => go(index + 1)).setAttribute('aria-label', 'Next frame');
  stage.addEventListener('click', () => go(index + 1));

  container.tabIndex = 0;
  container.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + 1);
    else if (e.key === 'ArrowLeft') go(index - 1);
  });

  // Load once nearby; only auto-advance while actually visible
  let started = false;
  new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting && e.intersectionRatio > 0.4;
    if (e.isIntersecting && !started) { started = true; show(); } else schedule();
  }, { threshold: [0, 0.4] }).observe(container);
}
