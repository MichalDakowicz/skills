// How a moth arrives and leaves. It comes from the lamp (up and to the right), a little off course,
// then sits completely still. With reduced motion it fades in place instead.
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const path = (dx, dy) => [0, .28, .52, .74, .9, 1].map((t, i) => {
  const r = 1 - t, side = [0, 34, -26, 16, -7, 0][i];
  return { transform: `translate(${(dx * r + side).toFixed(1)}px, ${(dy * r - side * .7).toFixed(1)}px) rotate(${(side * .9).toFixed(1)}deg) scale(${(1 + r * .25).toFixed(2)})`, opacity: i ? 1 : 0, offset: t };
});
export async function arrive(el, dx = 320, dy = -240) {
  if (still()) return el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160 }).finished;
  el.classList.add('flap');
  await el.animate(path(dx, dy), { duration: 760, easing: 'cubic-bezier(.3,.5,.3,1)' }).finished.catch(() => {});
  el.classList.remove('flap');
}
export async function leave(el, dx = 300, dy = -260) {
  if (still()) await el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 }).finished.catch(() => {});
  else { el.classList.add('flap'); await el.animate(path(dx, dy).reverse().map((k, i) => ({ ...k, offset: 1 - k.offset })), { duration: 520, easing: 'cubic-bezier(.5,0,.8,.5)' }).finished.catch(() => {}); }
  el.remove();
}
