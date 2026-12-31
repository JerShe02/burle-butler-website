/* The reveal is driven entirely by the visitor's scroll position, not a timed animation. */
(() => {
  'use strict';
  const root = document.documentElement;
  const header = document.querySelector('.site-header');
  const run = document.querySelector('.scene-run');
  const stage = document.querySelector('.scene-stage');
  const copy = document.querySelector('.scene-copy');
  const content = document.querySelector('.scene-two');
  const cue = document.querySelector('.cue-label');
  const links = [...document.querySelectorAll('.site-nav a[data-nav]')];
  const sections = ['home', 'book', 'author'].map(id => document.getElementById(id));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const shortLandscape = matchMedia('(max-height: 520px) and (orientation: landscape)');
  const clamp = (n, min = 0, max = 1) => Math.max(min, Math.min(n, max));
  const smooth = t => { const x = clamp(t); return x * x * (3 - 2 * x); };
  let queued = false;
  let hidden = false;
  const set = (name, value) => stage.style.setProperty(name, value);
  function update() {
    queued = false;
    const head = header.getBoundingClientRect().height;
    root.style.setProperty('--header-height', `${Math.ceil(head)}px`);
    const enabled = !motion.matches && !shortLandscape.matches;
    root.classList.toggle('motion-enabled', enabled);
    const height = stage.clientHeight;
    const distance = Math.max(1, run.offsetHeight - height);
    const progress = enabled ? clamp((head - run.getBoundingClientRect().top) / distance) : 0;
    const opacity = 1 - smooth((progress - .13) / .50);
    set('--reveal', progress.toFixed(4));
    // At the end of the sticky travel the BOOK section begins near the
    // visual halfway point of the screen, not below the viewport.
    const contentPadding = parseFloat(getComputedStyle(content).paddingTop) || 0;
    const overlap = enabled ? Math.max(0, Math.min(height * .70, head + height - window.innerHeight * .5 + contentPadding)) : 0;
    content.style.setProperty('--book-overlap', overlap.toFixed(1) + 'px');
    const bookOpacity = enabled ? smooth((progress - .30) / .30) : 1;
    content.style.setProperty('--book-opacity', bookOpacity.toFixed(4));
    content.style.setProperty('--book-hit', bookOpacity > .12 ? 'auto' : 'none');
    // Mars drifts gently against the starfield, then the moving darkness
    // transitions into the same matte background as the remaining page.
    set('--planet-x', '0px');
    set('--planet-y', (-height * (innerWidth <= 680 ? .075 : .14) * progress).toFixed(2) + 'px');
    set('--planet-scale', (1 + .08 * progress).toFixed(4));
    set('--planet-turn', (-3 * progress).toFixed(2) + 'deg');
    set('--stars-y', (height * .055 * progress).toFixed(2) + 'px');
    set('--ray-y', (-height * .04 * progress).toFixed(2) + 'px');
    set('--ray-angle', (3 * progress).toFixed(2) + 'deg');
    set('--copy-opacity', opacity.toFixed(4));
    set('--copy-y', (-height * .08 * progress).toFixed(2) + 'px');
    const wipe = smooth((progress - .28) / .70);
    set('--wipe-y', (height * (1.06 - 1.43 * wipe)).toFixed(1) + 'px');
    set('--wipe-progress', wipe.toFixed(4));
    // Allow Mars to show through the shade until the book covers the foreground.
    const shadeOpacity = .04 + .96 * smooth((progress - .72) / .26);
    set('--shade-opacity', shadeOpacity.toFixed(4));
    cue.textContent = progress > .88 ? 'Continue to the book' : 'Scroll to reveal';
    const newHidden = enabled && opacity < .03;
    if (newHidden !== hidden) {
      hidden = newHidden;
      // Do not remove the heading from assistive technology. Only hidden CTA links are untabbable.
      for (const a of copy.querySelectorAll('a')) {
        if (hidden) a.setAttribute('tabindex', '-1');
        else a.removeAttribute('tabindex');
      }
      copy.style.pointerEvents = hidden ? 'none' : '';
    }
    const line = head + Math.min(160, window.innerHeight * .25);
    let active = 'home';
    for (const section of sections) if (section.getBoundingClientRect().top <= line) active = section.id;
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = 'author';
    for (const a of links) {
      if (a.dataset.nav === active) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
  }
  function requestUpdate() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate, { passive: true });
  addEventListener('pageshow', requestUpdate);
  for (const query of [motion, shortLandscape]) {
    if (query.addEventListener) query.addEventListener('change', requestUpdate);
    else if (query.addListener) query.addListener(requestUpdate);
  }
  if ('ResizeObserver' in window) new ResizeObserver(requestUpdate).observe(header);
  update();
})();
