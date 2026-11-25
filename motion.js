(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const animations = new Set();
  function reveal(el, delay = 0) {
    if (reduced.matches || !el.animate) return;
    const animation = el.animate([
      { opacity: 0, transform: 'translateY(18px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 620, delay, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
    animations.add(animation);
    animation.finished.catch(() => {}).finally(() => animations.delete(animation));
  }
  document.querySelectorAll('.hero-copy > *, .choose-card').forEach((el, i) => reveal(el, i * 65));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: .12 });
    document.querySelectorAll('.dept, #team > .head').forEach(el => observer.observe(el));
  }
  document.querySelectorAll('details.dept').forEach(el => el.addEventListener('toggle', () => {
    if (el.open) el.querySelectorAll('.member').forEach((member, i) => reveal(member, i * 45));
  }));
  const plate = document.querySelector('.counter');
  const stage = document.querySelector('.stage');
  let frame = 0, angle = -5, velocity = 0, target = -3, last = 0, visible = true;
  function stop() { cancelAnimationFrame(frame); frame = 0; last = 0; }
  function tick(time) {
    const dt = Math.min((time - (last || time - 16)) / 1000, .032);
    last = time;
    velocity += ((target - angle) * 65 - velocity * 11) * dt;
    angle += velocity * dt;
    plate.style.transform = `translateX(-50%) rotate(${angle}deg)`;
    if (Math.abs(target - angle) + Math.abs(velocity) > .015) frame = requestAnimationFrame(tick);
    else { plate.style.transform = `translateX(-50%) rotate(${target}deg)`; stop(); }
  }
  function wake() {
    if (plate && visible && !document.hidden && !reduced.matches && !frame) frame = requestAnimationFrame(tick);
  }
  if (plate && stage) {
    plate.style.transformOrigin = '50% 0';
    stage.addEventListener('pointermove', event => {
      if (!fine.matches || reduced.matches) return;
      const rect = stage.getBoundingClientRect();
      target = -3 + ((event.clientX - rect.left) / rect.width - .5) * 2.8;
      wake();
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { target = -3; wake(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake(); else stop();
    }).observe(stage);
    wake();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); else wake(); });
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      stop(); animations.forEach(animation => animation.cancel());
      if (plate) plate.style.transform = '';
    }
  });
})();
