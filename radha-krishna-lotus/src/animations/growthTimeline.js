import gsap from 'gsap'

/**
 * One master timeline (~30 s) drives the flower AND the camera, so they stay in step.
 *
 *  0–5   a tiny closed bud of sentences appears on a short stem
 *  5–10  the bud grows, the stem rises, sentences keep arriving, sepals and leaves form
 *  10–16 outer petals unfold one by one
 *  16–23 inner petals assemble and bloom; the spiral centre forms
 *  23–27 full bloom settles
 *  27–30 cinematic reveal with the mirror reflection, then free orbit
 */
export const DURATION = 40

export function createGrowthTimeline(u, cam, { onComplete } = {}) {
  const set = {
    uGrow: 0.08, uAssemble: 0, uBudScale: 0.16, uBloom: 0, uLeaf: 0, uLeafOpen: 0, uSettle: 0, uBudField: 0, uSway: 0, uDust: 0,
  }
  for (const [k, v] of Object.entries(set)) u[k].value = v
  Object.assign(cam, { radius: 4.5, az: 28, el: 16, follow: 1, tx: 0, ty: 1.1, tz: 0 })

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
    // buds emerge & bloom slowly right alongside the hero lotus from the start, with liquid color pouring across the pond!
    .to(u.uBudField, { value: 1, duration: 29.5, ease: 'sine.inOut' }, 1.2)
    // camera: close on the rising bud, follow it up & blooming, then settle onto the water
    .to(cam, { radius: 6.8, az: 58, el: 18, duration: 10, ease: 'sine.inOut' }, 0)
    .to(cam, { radius: 9.0, az: 102, el: 26, duration: 6, ease: 'sine.inOut' }, 10)
    .to(cam, { radius: 10.2, az: 148, el: 32, follow: 0.75, ty: 1.4, duration: 4, ease: 'sine.inOut' }, 16)
    .to(cam, { radius: 11.6, az: 184, el: 24, follow: 0.2, ty: 0.78, duration: 5.5, ease: 'sine.inOut' }, 20)
    // macro close-up gliding over legible English, Hindi & multilingual words
    .to(cam, { radius: 4.9, az: 142, el: 32, follow: 0, ty: 0.56, duration: 3.0, ease: 'sine.inOut' }, 25.5)
    .to(cam, { radius: 4.5, az: 118, el: 36, ty: 0.52, duration: 2.0, ease: 'sine.inOut' }, 28.5)
    // dramatic zoom-out rising overhead centered on the full Radha Krishna liquid-bud mosaic (hero lotus at top-left!)
    .to(cam, { radius: 41.0, az: 180, el: 80, tx: -5.8, ty: 0.0, tz: -5.4, duration: 7.5, ease: 'power2.inOut' }, 30.5)
    .to(cam, { radius: 39.5, az: 180, el: 82, tx: -5.8, ty: 0.0, tz: -5.4, duration: 2.0, ease: 'sine.inOut' }, 38.0)
  return tl
}
