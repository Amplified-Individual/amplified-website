// The approved lens geometry and five-second rhythm. A stopped lens owns no
// animation frame, so off-screen and reduced-motion views are truly still.
export function mountLens(photo, lens, host = window) {
  const motion = host.matchMedia('(prefers-reduced-motion: reduce)');
  const W = 1015, H = 718, ZOOM = 1.35, MOVE = 2600, DWELL = 2400;
  const stops = [[690, 420], [530, 360], [252, 300], [60, 210], [760, 70], [440, 380]];
  let pos = { x: stops[0][0], y: stops[0][1] }, from = pos, to = pos;
  let elapsed = MOVE, index = 0, hover = null, onScreen = false, shown = true;
  let frameID = null, previousTime = null;

  function geom() {
    const r = photo.getBoundingClientRect();
    const s = Math.max(r.width / W, r.height / H);
    return { r, s, ox: (r.width - W * s) * .5, oy: (r.height - H * s) * .6 };
  }
  function place() {
    const g = geom(), d = lens.offsetWidth, cx = g.ox + pos.x * g.s, cy = g.oy + pos.y * g.s;
    lens.style.transform = `translate(${cx - d / 2}px, ${cy - d / 2}px)`;
    lens.style.backgroundSize = `${W * g.s * ZOOM}px ${H * g.s * ZOOM}px`;
    lens.style.backgroundPosition = `${d / 2 - pos.x * g.s * ZOOM}px ${d / 2 - pos.y * g.s * ZOOM}px`;
  }
  const canMove = () => onScreen && shown && host.document.visibilityState === 'visible' && !motion.matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function frame(now) {
    frameID = null;
    if (!canMove()) { previousTime = null; return; }
    if (previousTime !== null) elapsed += now - previousTime;
    previousTime = now;
    if (hover) {
      pos = { x: pos.x + (hover.x - pos.x) * .14, y: pos.y + (hover.y - pos.y) * .14 };
      elapsed = MOVE; from = to = pos;
    } else if (elapsed < MOVE) {
      const k = ease(elapsed / MOVE);
      pos = { x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
    } else if (elapsed >= MOVE + DWELL) {
      index = (index + 1) % stops.length;
      from = pos; to = { x: stops[index][0], y: stops[index][1] }; elapsed = 0;
    }
    place(); frameID = host.requestAnimationFrame(frame);
  }
  function sync() {
    if (canMove()) {
      if (frameID === null) frameID = host.requestAnimationFrame(frame);
    } else {
      if (frameID !== null) host.cancelAnimationFrame(frameID);
      frameID = previousTime = null;
      hover = null;
    }
  }
  photo.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || !canMove()) return;
    const g = geom();
    hover = { x: (event.clientX - g.r.left - g.ox) / g.s, y: (event.clientY - g.r.top - g.oy) / g.s };
  });
  photo.addEventListener('pointerleave', () => { hover = null; });
  new host.IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(photo);
  if (motion.addEventListener) motion.addEventListener('change', sync); else motion.addListener(sync);
  host.document.addEventListener('visibilitychange', sync);
  host.addEventListener('pagehide', () => { shown = false; sync(); });
  host.addEventListener('pageshow', () => { shown = true; sync(); });
  host.addEventListener('resize', place);
  place();
}
