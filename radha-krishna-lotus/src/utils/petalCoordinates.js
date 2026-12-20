// Invisible positioning guides for the Floating Pink Sacred Lotus (Nelumbo nucifera).
// Matched to reference: luminous cream-base -> vivid magenta-pink pointed petals,
// bright sunny-yellow seed pod + golden-orange stamens, and ONE big green lotus pad on the water.
import * as THREE from 'three'
import { v3, COMP, rng32, Picker, lerpColor, layLine, pack } from './typographyPlacement'

const DEG = Math.PI / 180
const clamp = THREE.MathUtils.clamp
const smooth = THREE.MathUtils.smoothstep

// Reference-matched palette: cream-blush base -> rosy pink -> magenta tips + sunny yellow core + lush green pad
const PAL = {
  petal: [
    [0.0, '#fff4d4'],
    [0.2, '#ffd6e6'],
    [0.48, '#ff86b6'],
    [0.76, '#f03a86'],
    [0.93, '#d4196a'],
    [1.0, '#a80c4f'],
  ],
  innerPetal: [
    [0.0, '#fff7dc'],
    [0.26, '#ffdce9'],
    [0.58, '#ff8eba'],
    [0.85, '#ec3c88'],
    [1.0, '#c71663'],
  ],
  edge: [
    [0.0, '#ffadc9'],
    [0.5, '#ff4d94'],
    [1.0, '#d11260'],
  ],
  pod: [
    [0.0, '#fff7ad'],
    [0.5, '#ffe142'],
    [1.0, '#f2b718'],
  ],
  stamen: [
    [0.0, '#ffd43b'],
    [0.55, '#ffa61a'],
    [1.0, '#eb780c'],
  ],
  stem: [
    [0.0, '#123318'],
    [0.5, '#265c29'],
    [1.0, '#4d8a47'],
  ],
  leaf: [
    [0.0, '#1c4521'],
    [0.35, '#2f6e33'],
    [0.7, '#4f964a'],
    [1.0, '#92c478'],
  ],
  sepal: [
    [0.0, '#7a9e60'],
    [0.45, '#d6789c'],
    [1.0, '#e84383'],
  ],
}

/** Graceful S-curved stem: rises tall during bud growth, then settles gently down onto the water. */
export const STEM = {
  P0: v3(0, 0, 0),
  P1: v3(0.28, 1.15, -0.18),
  P2: v3(-0.22, 2.25, 0.16),
  P3: v3(0, 3.15, 0),
}

export function buildFlower(entries, { seed = 108, density = 1 } = {}) {
  const rnd = rng32(seed)
  const ctx = { rnd, picker: new Picker(entries, rnd), out: [] }
  const sp = (x) => x / Math.sqrt(density)

  const stemCurve = new THREE.CubicBezierCurve3(STEM.P0, STEM.P1, STEM.P2, STEM.P3)
  const headBase = STEM.P3.clone()
  const headM = new THREE.Matrix4().makeTranslation(headBase.x, headBase.y, headBase.z)
  const toWorld = (p) => p.applyMatrix4(headM)

  /* ------------------------------------------------ lush double-layer lotus stem ---- */
  {
    const SEG = 100
    const normals = [], binormals = []
    let Nn = v3(1, 0, 0)
    for (let i = 0; i <= SEG; i++) {
      const T = stemCurve.getTangent(i / SEG).normalize()
      if (Math.abs(Nn.dot(T)) > 0.92) Nn = v3(0, 0, 1)
      Nn = Nn.clone().addScaledVector(T, -Nn.dot(T)).normalize()
      normals.push(Nn)
      binormals.push(T.clone().cross(Nn).normalize())
    }
    const stemR = (t) => {
      // slender lotus stem with a gentle flared receptacle collar cradling the bud base
      const flare = 0.085 * Math.pow(smooth(t, 0.86, 1.0), 1.6)
      const foot = 0.04 * Math.pow(1 - smooth(t, 0.0, 0.08), 2)
      return 0.115 + 0.025 * (1 - t) + flare + foot
    }
    for (const L of [
      { n: 12, rScale: 1.0,  tw: 1.65, shade: 1.05 },
      { n: 8,  rScale: 0.68, tw: -1.35, shade: 0.72 },
    ]) {
      const S = (t, ang) => {
        const tt = clamp(t, 0, 1)
        const C = stemCurve.getPoint(tt)
        const idx = Math.round(tt * SEG)
        const r = stemR(tt) * L.rScale
        return C.addScaledVector(normals[idx], Math.cos(ang) * r).addScaledVector(binormals[idx], Math.sin(ang) * r)
      }
      for (let s = 0; s < L.n; s++) {
        const a0 = (s / L.n) * Math.PI * 2 + rnd() * 0.2
        layLine(ctx, {
          S,
          line: (t) => [t, a0 + L.tw * Math.PI * 2 * t],
          next: (t) => [t, a0 + (Math.PI * 2) / L.n + L.tw * Math.PI * 2 * t],
          t0: 0.01, t1: 0.995, fill: 1.48, maxH: 0.14, gap: 0.08,
          decorate: (w) => {
            const c = lerpColor(PAL.stem, clamp(w.tc * 0.85 + (rnd() - 0.5) * 0.14, 0, 1)).multiplyScalar(L.shade)
            Object.assign(w, {
              comp: COMP.STEM,
              color: c,
              delay: w.tc,
              hinge: w.pose[1].P.clone(),
              sway: 0.08,
            })
          },
        })
      }
    }
  }

  /* ------------------------------------------------ ONE big green lotus leaf at the base ---- */
  {
    const center = v3(3.15, 0.16, -0.55)
    const R = 3.05
    const cup = 0.06
    const wave = 0.045
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.02, 0.4, -0.02))
    const seedPhase = 1.4

    const makeS = (yOff = 0) => (u, ang, pose) => {
      const closed = pose === 0
      const rScale = closed ? 0.32 : 1.0
      const edgeMod = 1 + 0.032 * Math.sin(ang * 11 + seedPhase) + 0.018 * Math.cos(ang * 6 - seedPhase)
      const r = u * R * rScale * edgeMod
      const cupH = cup * R * Math.pow(u, 1.5) * (closed ? 4.0 : 1.0)
      const ruffle = wave * R * Math.pow(u, 2.4) * Math.sin(ang * 9 + seedPhase) * (closed ? 0.2 : 1.0)
      return v3(r * Math.cos(ang), cupH + ruffle + yOff, r * Math.sin(ang)).applyQuaternion(q).add(center)
    }

    const S = makeS(0)
    const SBack = makeS(-0.018)
    const hinge = center.clone()

    const deco = (kind, shade = 1) => (w) => {
      const [u] = w.ab
      const tone =
        kind === 'rim'
          ? 0.96
          : kind === 'vein'
          ? 0.42 + 0.48 * Math.pow(u, 0.85)
          : 0.18 + 0.68 * Math.pow(u, 0.9)
      const c = lerpColor(PAL.leaf, tone + (rnd() - 0.5) * 0.12).multiplyScalar(shade)
      if (kind === 'rim') c.multiplyScalar(1.1)
      Object.assign(w, {
        comp: COMP.LEAF,
        color: c,
        hinge,
        sway: 0.05,
        delay: clamp(0.08 + u * 0.55 + rnd() * 0.08, 0, 1),
        open: 0.05,
      })
    }

    // Lush concentric leaf body (28 tight rings on top + staggered deeper-green underlayer so no sparse gaps show)
    const nRings = Math.round(28 * Math.sqrt(density))
    for (let layer = 0; layer < 2; layer++) {
      const surf = layer === 0 ? S : SBack
      const shade = layer === 0 ? 1.0 : 0.72
      for (let ri = 0; ri < nRings; ri++) {
        const ru = 0.06 + ((ri + layer * 0.5) / nRings) * 0.915
        if (ru > 0.975) continue
        const isRim = layer === 0 && ri === nRings - 1
        const segs = Math.max(2, Math.round(2 + ru * 3))
        const aShift = ri * 0.73 + layer * 1.1
        for (let k = 0; k < segs; k++) {
          const a0 = aShift + (k / segs) * Math.PI * 2
          const a1 = aShift + ((k + 1) / segs) * Math.PI * 2
          layLine(ctx, {
            S: surf,
            line: (t) => [ru, a0 + (a1 - a0) * t],
            t0: 0, t1: 1,
            hScale: () => (isRim ? 0.1 : 0.115 + 0.02 * ru),
            gap: 0.06,
            decorate: deco(isRim ? 'rim' : 'ring', shade),
          })
        }
      }
    }

    // Radiating bright lotus-leaf veins layered on top for authentic botanical texture
    const spokes = Math.round(28 * Math.sqrt(density))
    for (let s = 0; s < spokes; s++) {
      const ang = (s / spokes) * Math.PI * 2 + (rnd() - 0.5) * 0.03
      layLine(ctx, {
        S,
        line: (t) => [t, ang],
        next: (t) => [t, ang + (Math.PI * 2) / spokes],
        t0: 0.06, t1: 0.975,
        fill: 0.95,
        minH: 0.024,
        maxH: 0.13,
        decorate: deco('vein', 1.12),
      })
    }

    // Crisp scalloped outer green rim
    for (let k = 0; k < 4; k++) {
      const a0 = (k / 4) * Math.PI * 2
      const a1 = ((k + 1) / 4) * Math.PI * 2
      layLine(ctx, {
        S,
        line: (t) => [0.982, a0 + (a1 - a0) * t],
        t0: 0, t1: 1,
        hScale: () => 0.11,
        gap: 0.06,
        decorate: deco('rim', 1.15),
      })
    }
  }

  /* ------------------------------------------------ lotus petal guide ---- */
  // Broad soft boat-shaped lotus petal tapering cleanly to a gentle pointed tip
  const lotusPetalShape = (u) => {
    const t = clamp(u, 0, 1)
    return Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.72))), 0.76) * (1 - 0.1 * t * t)
  }
  const sepalShape = (u) => Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.65))), 0.88)

  function petalGuide(P) {
    const N = 64
    const er = v3(Math.cos(P.theta), 0, Math.sin(P.theta))
    const cl = [0, 1].map((pose) => {
      const phi = P.phi[pose] * DEG
      const bend = P.bend[pose] * DEG
      const arr = []
      let rho = 0, y = 0
      for (let k = 0; k <= N; k++) {
        const a = phi + bend * Math.pow(k / N, 1.4)
        arr.push([rho, y, a])
        rho += (Math.sin(a) * P.L) / N
        y += (Math.cos(a) * P.L) / N
      }
      return arr
    })
    const up = v3(0, 1, 0)
    return (u, v, pose) => {
      const f = clamp(u, 0, 1) * N
      const k = Math.min(N - 1, Math.floor(f))
      const q = f - k
      const A = cl[pose][k], B = cl[pose][k + 1]
      const rho = P.r0 + A[0] + (B[0] - A[0]) * q
      const y = A[1] + (B[1] - A[1]) * q
      const a = A[2] + (B[2] - A[2]) * q
      const w = P.W * P.shape(u)
      const s = v * w
      const Rw = Math.max(rho, 0.18) / Math.max(P.wrap[pose], 0.05)
      const al = clamp(s / Rw, -2.3, 2.3)
      const c = er.clone().multiplyScalar(rho - Rw)
      const ea = v3(Math.cos(P.theta + al), 0, Math.sin(P.theta + al))
      const nin = ea.clone().multiplyScalar(-Math.cos(a)).addScaledVector(up, Math.sin(a))
      const cup = P.cup[pose] * w * v * v * (0.4 + 0.6 * u)
      const roll = P.roll[pose] * w * smooth(u, 0.72, 1) * (1 - 0.3 * v * v)
      const gentle = 0.02 * P.W * Math.sin(u * 7 + v * 3 + P.seed) * v * v * u
      return toWorld(c.addScaledVector(ea, Rw).addScaledVector(up, y + P.lift).addScaledVector(nin, cup - roll + gentle))
    }
  }

  const TINTS = [
    new THREE.Color('#ff85b3'), // soft lotus blush
    new THREE.Color('#f03a86'), // vibrant rose
    new THREE.Color('#ffd4e3'), // pearl pink
    new THREE.Color('#d91b6b'), // magenta tip
  ]

  function drawPetal(P, comp, palette, k, dBase, openDelay) {
    const S = petalGuide(P)
    const tint = TINTS[Math.floor(rnd() * TINTS.length)]
    const tintAmt = comp === COMP.PETAL ? 0.08 + rnd() * 0.12 : 0
    const hinge = S(0, 0, 1)
    const K = Math.round(clamp((2 * P.W) / sp(0.074), 8, 34))
    const sheets = [0, 1]

    for (const sheet of sheets) {
      const off = -0.024 * P.W
      const Ss = sheet
        ? (u, v, pose) => {
            const p = S(u, v, pose)
            const n = S(u + 1e-3, v, pose).sub(S(u - 1e-3, v, pose)).cross(S(u, v + 1e-3, pose).sub(S(u, v - 1e-3, pose))).normalize()
            return p.addScaledVector(n, off)
          }
        : S
      for (let j = 0; j < K; j++) {
        const v0 = -1 + ((j + 0.5 + sheet * 0.5) * 2) / K
        if (v0 >= 0.999) continue
        layLine(ctx, {
          S: Ss,
          line: (t) => [t, v0],
          next: (t) => [t, v0 + 2 / K],
          t0: 0.03, t1: 0.99,
          fill: 1.48, minH: 0.015, maxH: 0.13,
          decorate: (w) => {
            const u = w.tc
            const tone = clamp(u * 0.92 + Math.abs(v0) * 0.08 + (rnd() - 0.5) * 0.06, 0, 1)
            const c = lerpColor(palette, tone)
            c.lerp(tint, tintAmt).multiplyScalar((sheet ? 0.78 : 1.0))
            Object.assign(w, {
              comp,
              color: c,
              hinge,
              delay: clamp(dBase + u * 0.06 + rnd() * 0.04, 0, 1),
              open: openDelay,
              sway: 0.35,
              aux: k,
            })
          },
        })
      }
    }

    // Defined pink-magenta petal silhouette edge
    for (const side of [-1, 1]) {
      layLine(ctx, {
        S,
        line: (t) => [t, side * 0.975],
        t0: 0.04, t1: 0.995,
        hScale: () => (comp === COMP.SEPAL ? 0.042 : 0.038 + 0.026 * k),
        gap: 0.1,
        decorate: (w) => {
          const c =
            comp === COMP.SEPAL
              ? lerpColor(PAL.sepal, w.tc)
              : lerpColor(PAL.edge, w.tc * 0.85 + rnd() * 0.15)
          Object.assign(w, {
            comp,
            color: c,
            hinge,
            delay: clamp(dBase + 0.03 + w.tc * 0.05, 0, 1),
            open: openDelay,
            sway: 0.35,
            aux: k,
          })
        },
      })
    }
  }

  /* ------------------------------------------------ outer base petals / sepals ---- */
  for (let i = 0; i < 6; i++) {
    drawPetal(
      {
        theta: (i / 6) * Math.PI * 2 + 0.25,
        r0: 0.44,
        L: 2.05 + rnd() * 0.15,
        W: 0.86,
        lift: -0.06,
        seed: rnd() * 6,
        shape: sepalShape,
        phi: [42, 94 + rnd() * 4],
        bend: [-96, 8],
        wrap: [1.14, 0.2],
        cup: [1.0, 0.34],
        roll: [0, 0.06],
      },
      COMP.SEPAL,
      PAL.sepal,
      0.5,
      0.16 + rnd() * 0.06,
      rnd() * 0.04
    )
  }

  /* ------------------------------------------------ open concentric pink lotus tiers ---- */
  // Closed pose = tight pointed teardrop lotus bud with tips kissing at the apex.
  // Open pose = wide luminous cream->magenta bowl revealing the golden center!
  const tiers = [
    { count: 9, k: 1.0,  r0: 0.56, L: 2.48, W: 1.02, lift: -0.02, phi: [46, 82], bend: [-102, 10], wrap: [1.18, 0.22], cup: [1.05, 0.44], roll: [0, 0.1],  offset: 0.0 },
    { count: 9, k: 0.72, r0: 0.50, L: 2.18, W: 0.92, lift: 0.02,  phi: [42, 64], bend: [-96, 6],   wrap: [1.18, 0.32], cup: [1.08, 0.54], roll: [0, 0.05], offset: 0.5 },
    { count: 8, k: 0.44, r0: 0.44, L: 1.88, W: 0.80, lift: 0.05,  phi: [38, 48], bend: [-90, 2],   wrap: [1.2,  0.46], cup: [1.1,  0.62], roll: [0, 0.02], offset: 0.25 },
    { count: 7, k: 0.18, r0: 0.38, L: 1.54, W: 0.68, lift: 0.08,  phi: [34, 34], bend: [-84, -2],  wrap: [1.22, 0.6],  cup: [1.12, 0.7],  roll: [0, 0],    offset: 0.75 },
  ]

  tiers.forEach((tier) => {
    const k = tier.k
    for (let i = 0; i < tier.count; i++) {
      const j = () => rnd() - 0.5
      const theta = ((i + tier.offset) / tier.count) * Math.PI * 2 + j() * 0.06
      drawPetal(
        {
          theta,
          r0: tier.r0 + j() * 0.02,
          L: tier.L * (0.96 + rnd() * 0.08),
          W: tier.W * (0.96 + rnd() * 0.08),
          lift: tier.lift,
          seed: rnd() * 6,
          shape: lotusPetalShape,
          phi: [tier.phi[0], tier.phi[1] + j() * 4],
          bend: [tier.bend[0], tier.bend[1] + j() * 4],
          wrap: tier.wrap,
          cup: tier.cup,
          roll: tier.roll,
        },
        COMP.PETAL,
        k < 0.35 ? PAL.innerPetal : PAL.petal,
        k,
        (1 - k) * 0.64,
        clamp((1 - k) * 0.7 + rnd() * 0.04, 0, 1)
      )
    }
  })

  /* ------------------------------------------------ bright yellow seed pod (karnika) ---- */
  const podR = 0.50
  const podTop = 0.62
  const podBase = 0.18
  const podS = (r, ang) => {
    const rr = r * podR
    const h = podBase + (podTop - podBase) * Math.pow(clamp(r * 1.15, 0, 1), 0.45)
    return toWorld(v3(rr * Math.cos(ang), h, rr * Math.sin(ang)))
  }
  const podArms = 9
  for (let a = 0; a < podArms; a++) {
    const a0 = (a / podArms) * Math.PI * 2
    layLine(ctx, {
      S: podS,
      line: (t) => [t, a0 + 1.9 * Math.PI * 2 * t],
      next: (t) => [t, a0 + (Math.PI * 2) / podArms + 1.9 * Math.PI * 2 * t],
      t0: 0.06, t1: 0.99, fill: 1.42, minH: 0.012, maxH: 0.06,
      hScale: (t) => 0.7 + 0.3 * t,
      decorate: (w) => {
        const t = w.ab[0]
        const c = lerpColor(PAL.pod, 0.15 + t * 0.65 + (rnd() - 0.5) * 0.1).multiplyScalar(1.15)
        Object.assign(w, {
          comp: COMP.CENTRE,
          color: c,
          hinge: w.pose[1].P.clone(),
          delay: clamp(0.88 - t * 0.12 + rnd() * 0.02, 0, 1),
          sway: 0.35,
        })
      },
    })
  }

  /* ------------------------------------------------ golden-orange stamen ring ---- */
  const nStamens = 42
  for (let i = 0; i < nStamens; i++) {
    const ang = (i / nStamens) * Math.PI * 2 + (rnd() - 0.5) * 0.05
    const rStart = 0.46 + (rnd() - 0.5) * 0.08
    const hLen = 0.48 + rnd() * 0.16
    const flare = 0.28 + rnd() * 0.14
    const stS = (t, side) => {
      const r = rStart + flare * t * t
      const y = podBase + 0.08 + hLen * t
      const a = ang + side * 0.04
      return toWorld(v3(r * Math.cos(a), y, r * Math.sin(a)))
    }
    layLine(ctx, {
      S: stS,
      line: (t) => [t, 0],
      t0: 0, t1: 1,
      hScale: (t) => 0.028 + 0.022 * t,
      gap: 0.12,
      decorate: (w) => {
        const c = lerpColor(PAL.stamen, w.tc * 0.85 + (rnd() - 0.5) * 0.15).multiplyScalar(1.18)
        Object.assign(w, {
          comp: COMP.CENTRE,
          color: c,
          hinge: w.pose[1].P.clone(),
          delay: clamp(0.84 + w.tc * 0.08, 0, 1),
          sway: 0.35,
        })
      },
    })
  }

  const attributes = pack(ctx.out, rnd)
  const langs = new Set(ctx.out.map((w) => w.ph.lang))
  return { attributes, count: ctx.out.length, languages: langs.size, headBase }
}
