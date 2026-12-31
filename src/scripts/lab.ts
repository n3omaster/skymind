/**
 * The Lab: four small interactive toys. Each one is self-contained and only
 * runs on devices with a precise pointer; otherwise the CSS idle state shows.
 */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/** Variable-font letters get heavier and taller the closer the pointer is. */
function initTypeLab() {
  const stage = document.querySelector<HTMLElement>('[data-typelab]');
  if (!stage || !finePointer || reduceMotion) return;
  const letters = [...stage.querySelectorAll<HTMLElement>('[data-letter]')];
  const RADIUS = 260;

  stage.addEventListener('pointerenter', () => stage.classList.add('is-live'));
  stage.addEventListener('pointermove', (event) => {
    for (const letter of letters) {
      const rect = letter.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / RADIUS);
      const eased = near * near;
      letter.style.fontVariationSettings = `'wght' ${Math.round(200 + eased * 600)}`;
      letter.style.transform = `translateY(${-eased * 14}px) scaleY(${1 + eased * 0.22})`;
      letter.style.color = `color-mix(in oklab, var(--color-fog), var(--color-sky) ${Math.round(eased * 90)}%)`;
    }
  });
  stage.addEventListener('pointerleave', () => {
    stage.classList.remove('is-live');
    for (const letter of letters) {
      letter.style.fontVariationSettings = '';
      letter.style.transform = '';
      letter.style.color = '';
    }
  });
}

/** A grid of needles that all point at the cursor, like filings near a magnet. */
function initNeedles() {
  const field = document.querySelector<HTMLElement>('[data-needles]');
  if (!field) return;
  const needles = [...field.querySelectorAll<HTMLElement>('i')];
  if (!finePointer || reduceMotion) return;

  let centers: { x: number; y: number }[] = [];
  const measure = () => {
    const origin = field.getBoundingClientRect();
    centers = needles.map((needle) => {
      const rect = needle.getBoundingClientRect();
      return { x: rect.left - origin.left + rect.width / 2, y: rect.top - origin.top + rect.height / 2 };
    });
  };
  new ResizeObserver(measure).observe(field);

  field.addEventListener('pointerenter', () => {
    measure();
    field.classList.add('is-live');
  });
  field.addEventListener('pointermove', (event) => {
    const origin = field.getBoundingClientRect();
    const px = event.clientX - origin.left;
    const py = event.clientY - origin.top;
    needles.forEach((needle, index) => {
      const center = centers[index];
      if (!center) return;
      const dx = px - center.x;
      const dy = py - center.y;
      const near = Math.max(0, 1 - Math.hypot(dx, dy) / 220);
      needle.style.transform = `rotate(${Math.atan2(dy, dx)}rad) scaleX(${1 + near * 1.4})`;
      needle.style.opacity = String(0.25 + near * 0.75);
    });
  });
  field.addEventListener('pointerleave', () => {
    field.classList.remove('is-live');
    needles.forEach((needle) => {
      needle.style.transform = '';
      needle.style.opacity = '';
    });
  });
}

/** Text that decodes itself out of random glyphs. */
function initScramble() {
  const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
  document.querySelectorAll<HTMLElement>('[data-scramble]').forEach((el) => {
    const phrases = (el.dataset.scramble ?? '').split('|').filter(Boolean);
    if (phrases.length === 0) return;
    let index = 0;
    let frame = 0;
    let running = false;

    const run = (text: string) => {
      if (reduceMotion) {
        el.textContent = text;
        return;
      }
      running = true;
      cancelAnimationFrame(frame);
      const from = el.textContent ?? '';
      const length = Math.max(from.length, text.length);
      // Each character gets its own start and end tick so the reveal ripples.
      const queue = Array.from({ length }, (_, i) => {
        const start = Math.floor(Math.random() * 18);
        return { to: text[i] ?? '', start, end: start + 10 + Math.floor(Math.random() * 22) };
      });
      let tick = 0;
      const step = () => {
        let out = '';
        let done = 0;
        for (const item of queue) {
          if (tick >= item.end) {
            done++;
            out += item.to;
          } else if (tick >= item.start) {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          } else {
            out += ' ';
          }
        }
        el.textContent = out;
        tick++;
        if (done === queue.length) {
          running = false;
          return;
        }
        frame = requestAnimationFrame(step);
      };
      step();
    };

    const next = () => {
      if (running) return;
      index = (index + 1) % phrases.length;
      const phrase = phrases[index];
      if (phrase) run(phrase);
    };

    const host = el.closest<HTMLElement>('[data-scramble-host]') ?? el;
    host.addEventListener('pointerenter', next);
    host.addEventListener('click', next);

    // Play once when it first scrolls into view.
    const io = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const first = phrases[0];
      if (first) run(first);
    });
    io.observe(el);
  });
}

initTypeLab();
initNeedles();
initScramble();

export {};
