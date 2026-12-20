import gsap from 'gsap'

/**
 * Master timeline (~48 s) driving the lotus, seamless one-take camera, liquid painting, and vine frame:
 *
 *  0–11.1  a tight closed lotus bud rises upward on a lush green stem; the single green pad unfurls
 *  11.6–21 bud opens layer by layer into a huge pink lotus revealing the golden core
 *  19.5–25 full bloom settles gently onto the dark pond mirror
 *  24–48   ONE unbroken CatmullRom spline (zero sharp cuts!):
 *            lotus -> green leaf pad -> natural green "Radha Krishna" edge text ->
 *            360° overhead surf along braided green vines & glowing diya lotuses ->
 *            hero lotus close-up -> smooth zoom-out to full framed Radha Krishna painting
 */
export const DURATION = 48

export function createGrowthTimeline(u, cam, { onComplete } = {}) {
  const set = {
    uGrow: 0.08, uAssemble: 0, uBudScale: 0.16, uBloom: 0, uLeaf: 0, uLeafOpen: 0, uSettle: 0, uBudField: 0, uSway: 0, uDust: 0,
  }
  for (const [k, v] of Object.entries(set)) u[k].value = v
  // Exact prior opening camera framing
  Object.assign(cam, { radius: 4.5, az: 28, el: 16, follow: 1, tx: 0, ty: 1.1, tz: 0, pathBlend: 0, pathT: 0 })

  const tl = gsap.timeline({ defaults: { lazy: false }, onComplete })
  tl.to(u.uDust, { value: 1, duration: 4, ease: 'sine.out' }, 0)
    .to(u.uAssemble, { value: 1, duration: 19, ease: 'none' }, 0.4)
    .to(u.uBudScale, { value: 1.02, duration: 11.5, ease: 'power1.inOut' }, 0.4)
    .to(u.uGrow, { value: 1, duration: 10.5, ease: 'sine.inOut' }, 0.6)
    .to(u.uLeaf, { value: 1, duration: 8.5, ease: 'sine.inOut' }, 4.0)
    .to(u.uLeafOpen, { value: 1, duration: 7.5, ease: 'sine.inOut' }, 7.5)
    // keep the teardrop bud tightly closed until the stem fully reaches the top (11.1s), then bloom!
    .to(u.uBloom, { value: 1, duration: 9.8, ease: 'sine.inOut' }, 11.6)
    // once open into a large lotus, gracefully settle down onto the water surface
    .to(u.uSettle, { value: 1, duration: 6.0, ease: 'power2.inOut' }, 19.5)
    .to(u.uSway, { value: 1, duration: 4, ease: 'sine.inOut' }, 22)
    // liquid watercolor drops spread across the pond right alongside the lotus bloom
    .to(u.uBudField, { value: 1, duration: 29.5, ease: 'sine.inOut' }, 1.2)
    // camera orbital growth -> bud rise -> bloom -> settle
    .to(cam, { radius: 6.8, az: 58, el: 18, duration: 10, ease: 'sine.inOut' }, 0)
    .to(cam, { radius: 9.0, az: 102, el: 26, duration: 6, ease: 'sine.inOut' }, 10)
    .to(cam, { radius: 10.2, az: 148, el: 32, follow: 0.75, ty: 1.4, duration: 4, ease: 'sine.inOut' }, 16)
    .to(cam, { radius: 11.6, az: 184, el: 24, follow: 0.2, ty: 0.78, duration: 5.5, ease: 'sine.inOut' }, 20)
    // smooth cross-blend into ONE unbroken cinema spline (zero hard cuts!)
    .to(cam, { pathBlend: 1, duration: 2.2, ease: 'sine.inOut' }, 24.0)
    .to(cam, { pathT: 1, duration: 23.5, ease: 'sine.inOut' }, 24.2)
  return tl
}
