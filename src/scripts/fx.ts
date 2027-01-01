/**
 * Site-wide interaction effects. Everything here is progressive: the page is
 * complete without it, and pointer effects only attach on devices with a
 * precise pointer and no reduced-motion preference.
 */

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
const pointerFx = finePointer && !reduceMotion;

/** Fade/slide elements in the first time they enter the viewport. */
function initReveal() {
  const targets = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  targets.forEach((el) => io.observe(el));
}

/** Feed pointer coordinates to every `.card` inside a `[data-spotlight]` group. */
function initSpotlight() {
  if (!pointerFx) return;
  document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((group) => {
    const cards = group.querySelectorAll<HTMLElement>('.card');
    group.addEventListener('pointermove', (event) => {
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
        card.style.setProperty('--my', `${event.clientY - rect.top}px`);
      }
    });
  });
}

/** Buttons lean toward the pointer. */
function initMagnetic() {
  if (!pointerFx) return;
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const strength = 0.28;
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * strength;
      const y = (event.clientY - rect.top - rect.height / 2) * strength;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  });
}

/** 3D tilt; also exposes pointer position as --px/--py for foil effects. */
function initTilt() {
  if (!pointerFx) return;
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 7;
    el.addEventListener('pointermove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      el.classList.add('is-tilting');
      el.style.setProperty('--ry', `${(x - 0.5) * 2 * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * 2 * max}deg`);
      el.style.setProperty('--px', `${x * 100}%`);
      el.style.setProperty('--py', `${y * 100}%`);
    });
    el.addEventListener('pointerleave', () => {
      el.classList.remove('is-tilting');
      el.style.setProperty('--ry', '0deg');
      el.style.setProperty('--rx', '0deg');
    });
  });
}

/** Header gets a solid backdrop once the page has scrolled. */
function initHeader() {
  const header = document.querySelector<HTMLElement>('[data-header]');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

initReveal();
initSpotlight();
initMagnetic();
initTilt();
initHeader();

export {};
