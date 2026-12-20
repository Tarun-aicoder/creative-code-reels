import { useMemo } from 'react'
import * as THREE from 'three'
import { v3, rng32, Picker, lerpColor, layLine } from '../utils/typographyPlacement'

// Painting circle center & radius matching LotusBudMosaic.jsx
const CX = -5.8
const CZ = -5.4
const BASE_R = 11.45

const VINE_PAL = [
  [0.0, '#143b1a'],
  [0.45, '#2f7a33'],
  [0.85, '#5ca854'],
  [1.0, '#99cf7c'],
]

const MINI_PETAL_PAL = [
  [0.0, '#fff2cf'],
  [0.25, '#ffcce0'],
  [0.62, '#ff6ea8'],
  [1.0, '#d91c6e'],
]

/**
 * Typographic ("code") green vine-roots circling the painting like roots over sand,
 * plus delicate floating full-bloom mini pink "RADHA KRISHNA" lotuses with warm glowing
 * golden lights at every center — drawn in 2 fast draw calls (1 instanced text + 1 glow points).
 */
export default function PondFrame({ atlas, uniforms }) {
  const { textGeo, textMat, lightGeo, lightMat, sigGeo, sigMat } = useMemo(() => {
    const rnd = rng32(707)
    const ctx = { rnd, picker: new Picker(atlas.entries, rnd), out: [] }

    // ---- 1. Lush braided green vine-root chains drawn strictly with "RADHA KRISHNA" text ----
    const addVine = (curve, hSize, segs, shade = 1.0, strands = [0]) => {
      const S = (t, side) => {
        const tt = THREE.MathUtils.clamp(t, 0, 1)
        const p = curve.getPoint(tt)
        const tan = curve.getTangent(tt).normalize()
        const sideDir = v3(-tan.z, 0, tan.x).normalize()
        return p.addScaledVector(sideDir, side)
      }
      for (const sideOff of strands) {
        for (let s = 0; s < segs; s++) {
          const t0 = s / segs
          const t1 = (s + 1) / segs
          layLine(ctx, {
            S,
            line: (t) => [t, sideOff],
            t0, t1,
            hScale: () => hSize,
            gap: 0.04,
            decorate: (w) => {
              const c = lerpColor(VINE_PAL, 0.3 + 0.62 * rnd()).multiplyScalar(shade)
              Object.assign(w, {
                color: c,
                driftCenter: v3(CX, 0, CZ),
                phase: rnd() * Math.PI * 2,
                isLotus: 0,
              })
            },
          })
        }
      }
    }

    // 4 braided thick primary rings hugging the painting edge like lush roots over sand
    for (let v = 0; v < 4; v++) {
      const pts = []
      const N = 92
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2
        const wave =
          Math.sin(a * (4 + v * 2) + v * 1.6) * (0.44 + v * 0.14) +
          Math.cos(a * (7 + v) - v * 2.2) * 0.24
        const r = BASE_R + (v - 1.5) * 0.34 + wave
        const y = 0.05 + 0.04 * (0.5 + 0.5 * Math.sin(a * 6 + v * 2.1))
        pts.push(v3(CX + Math.cos(a) * r, y, CZ + Math.sin(a) * r))
      }
      const curve = new THREE.CatmullRomCurve3(pts, true)
      const isMain = v === 0 || v === 1
      addVine(
        curve,
        isMain ? 0.28 : 0.2,
        6,
        v === 3 ? 1.32 : isMain ? 1.18 : 1.0,
        isMain ? [-0.09, 0.09] : [0]
      )
    }

    // 24 lush curling root tendrils branching outward & inward
    for (let t = 0; t < 24; t++) {
      const a0 = (t / 24) * Math.PI * 2 + (rnd() - 0.5) * 0.18
      const dir = t % 2 === 0 ? 1 : -1
      const len = 1.35 + rnd() * 1.65
      const pts = []
      for (let k = 0; k <= 8; k++) {
        const f = k / 8
        const a = a0 + f * (0.16 + rnd() * 0.12) * (t % 3 === 0 ? -1 : 1)
        const r = BASE_R + dir * f * len + Math.sin(f * Math.PI * 2) * 0.24
        const y = 0.045 + (1 - f) * 0.035
        pts.push(v3(CX + Math.cos(a) * r, y, CZ + Math.sin(a) * r))
      }
      const curve = new THREE.CatmullRomCurve3(pts, false)
      addVine(curve, 0.18, 1, t % 3 === 0 ? 1.28 : 1.08, [0])
    }

    // Little paired typographic green vine leaves sprouting gracefully along the braided rings
    const heroAngForLeaves = Math.atan2(0 - CZ, 0 - CX)
    for (let l = 0; l < 22; l++) {
      const a = (l / 22) * Math.PI * 2 + 0.14
      const da = Math.abs(Math.atan2(Math.sin(a - heroAngForLeaves), Math.cos(a - heroAngForLeaves)))
      if (da < 0.65) continue
      const outDir = l % 2 === 0 ? 1 : -1
      const baseR = BASE_R + outDir * 0.45
      const bx = CX + Math.cos(a) * baseR
      const bz = CZ + Math.sin(a) * baseR
      const leafAng = a + outDir * 0.55
      const ld = v3(Math.cos(leafAng), 0, Math.sin(leafAng))
      const ll = v3(-Math.sin(leafAng), 0, Math.cos(leafAng))
      const SLeaf = (u, v) => {
        const uu = THREE.MathUtils.clamp(u, 0, 1)
        const w = 0.26 * Math.sin(Math.PI * Math.pow(uu, 0.7))
        return v3(bx, 0.07 + 0.05 * uu, bz).addScaledVector(ld, uu * 0.85).addScaledVector(ll, v * w)
      }
      for (const vl of [-0.35, 0.35]) {
        layLine(ctx, {
          S: SLeaf,
          line: (t) => [t, vl],
          t0: 0.08, t1: 0.94,
          hScale: () => 0.11,
          gap: 0.05,
          decorate: (w) => {
            const c = lerpColor(VINE_PAL, 0.45 + 0.5 * w.tc).multiplyScalar(1.25)
            Object.assign(w, {
              color: c,
              driftCenter: v3(bx, 0, bz),
              phase: rnd() * Math.PI * 2,
              isLotus: 0,
            })
          },
        })
      }
    }

    // ---- 2. Delicate floating full-bloom mini "RADHA KRISHNA" lotuses + glowing golden centers ----
    const heroAngle = Math.atan2(0 - CZ, 0 - CX) // keep clear around hero lotus & green pad
    const lightPositions = []
    const lightSeeds = []
    const N_LOTUS = 14

    for (let i = 0; i < N_LOTUS; i++) {
      const a = (i / N_LOTUS) * Math.PI * 2 + (rnd() - 0.5) * 0.16
      const da = Math.abs(Math.atan2(Math.sin(a - heroAngle), Math.cos(a - heroAngle)))
      if (da < 0.72) continue

      const r = BASE_R + (rnd() - 0.45) * 1.05
      const lx = CX + Math.cos(a) * r
      const lz = CZ + Math.sin(a) * r
      const lScale = 0.78 + rnd() * 0.34
      const phase = rnd() * Math.PI * 2

      // Glowing golden diya-like center light coordinates
      lightPositions.push(lx, 0.24, lz)
      lightSeeds.push(phase)

      // 2 concentric tiers of typographic pointed mini lotus petals
      const tiers = [
        { count: 8, len: 1.05 * lScale, wid: 0.36 * lScale, tilt: 0.28, y: 0.08, off: 0 },
        { count: 7, len: 0.78 * lScale, wid: 0.28 * lScale, tilt: 0.55, y: 0.14, off: 0.45 },
      ]
      tiers.forEach((tier) => {
        for (let p = 0; p < tier.count; p++) {
          const ang = ((p + tier.off) / tier.count) * Math.PI * 2 + phase * 0.4
          const dir = v3(Math.cos(ang), 0, Math.sin(ang))
          const lat = v3(-Math.sin(ang), 0, Math.cos(ang))
          const S = (u, v) => {
            const uu = THREE.MathUtils.clamp(u, 0, 1)
            const w = tier.wid * Math.sin(Math.PI * Math.pow(uu, 0.72))
            const rad = 0.14 + uu * tier.len
            const y = tier.y + Math.sin(tier.tilt) * uu * tier.len * 0.45 + v * v * w * 0.18
            return v3(lx, 0, lz)
              .addScaledVector(dir, rad)
              .addScaledVector(lat, v * w)
              .add(v3(0, y, 0))
          }
          // Draw crisp radiating text lines forming each mini petal
          for (const vLine of [-0.45, 0.0, 0.45]) {
            layLine(ctx, {
              S,
              line: (t) => [t, vLine],
              t0: 0.05, t1: 0.96,
              hScale: () => 0.115 * lScale,
              gap: 0.06,
              decorate: (w) => {
                const c = lerpColor(MINI_PETAL_PAL, 0.12 + w.tc * 0.85)
                Object.assign(w, {
                  color: c,
                  driftCenter: v3(lx, 0, lz),
                  phase,
                  isLotus: 1,
                })
              },
            })
          }
        }
      })
    }

    // Pack all vine + mini-lotus typographic words into ONE InstancedBufferGeometry
    const count = ctx.out.length
    const iPos = new Float32Array(count * 3)
    const iTan = new Float32Array(count * 3)
    const iNrm = new Float32Array(count * 3)
    const iUV = new Float32Array(count * 4)
    const iShape = new Float32Array(count * 4)
    const iColor = new Float32Array(count * 4)
    const iMeta = new Float32Array(count * 4)

    ctx.out.forEach((w, i) => {
      const p1 = w.pose[1]
      p1.P.toArray(iPos, i * 3)
      p1.T.toArray(iTan, i * 3)
      p1.N.toArray(iNrm, i * 3)
      iUV.set(w.ph.uv, i * 4)
      iShape.set([p1.len, w.h, p1.cx, p1.cy], i * 4)
      iColor.set([w.color.r, w.color.g, w.color.b, w.phase], i * 4)
      iMeta.set([w.isLotus, w.driftCenter.x, w.driftCenter.z, 0], i * 4)
    })

    const base = new THREE.PlaneGeometry(1, 1, 4, 1)
    const tg = new THREE.InstancedBufferGeometry()
    tg.index = base.index
    tg.setAttribute('position', base.getAttribute('position'))
    tg.setAttribute('uv', base.getAttribute('uv'))
    tg.setAttribute('iPos', new THREE.InstancedBufferAttribute(iPos, 3))
    tg.setAttribute('iTan', new THREE.InstancedBufferAttribute(iTan, 3))
    tg.setAttribute('iNrm', new THREE.InstancedBufferAttribute(iNrm, 3))
    tg.setAttribute('iUV', new THREE.InstancedBufferAttribute(iUV, 4))
    tg.setAttribute('iShape', new THREE.InstancedBufferAttribute(iShape, 4))
    tg.setAttribute('iColor', new THREE.InstancedBufferAttribute(iColor, 4))
    tg.setAttribute('iMeta', new THREE.InstancedBufferAttribute(iMeta, 4))
    tg.instanceCount = count

    const tm = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uBudField: uniforms.uBudField,
        uMap: { value: atlas.texture },
        uAtlasSize: { value: new THREE.Vector2(atlas.canvas.width, atlas.canvas.height) },
      },
      side: THREE.DoubleSide,
      transparent: true,
      alphaToCoverage: true,
      vertexShader: /* glsl */ `
        attribute vec3 iPos, iTan, iNrm;
        attribute vec4 iUV, iShape, iColor, iMeta;
        uniform float uTime, uBudField;
        varying vec2 vUv;
        varying vec4 vRect;
        varying vec3 vColor;
        varying float vVis;

        void main() {
          vUv = uv;
          vRect = iUV;
          vColor = iColor.rgb;
          float phase = iColor.w;
          float isLotus = iMeta.x;
          float rev = smoothstep(0.42, 0.96, uBudField);
          vVis = rev;

          vec3 T = normalize(iTan);
          vec3 N = normalize(iNrm);
          vec3 B = cross(N, T);
          vec2 p = position.xy;
          vec3 wp = iPos + T * (p.x * iShape.x) + B * (p.y * iShape.y)
                  + N * (iShape.z * 4.0 * p.x * p.x + iShape.w * 4.0 * p.y * p.y);

          // Gentle flowy water drift for the floating mini lotuses
          if (isLotus > 0.5) {
            wp.x += sin(uTime * 0.45 + phase) * 0.24;
            wp.z += cos(uTime * 0.38 + phase * 1.2) * 0.24;
            wp.y += sin(uTime * 0.9 + phase) * 0.04;
          } else {
            wp.y += sin(uTime * 0.6 + phase) * 0.015;
          }

          gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform vec2 uAtlasSize;
        varying vec2 vUv;
        varying vec4 vRect;
        varying vec3 vColor;
        varying float vVis;

        void main() {
          if (vVis < 0.02) discard;
          float x = gl_FrontFacing ? vUv.x : 1.0 - vUv.x;
          vec2 uv = vec2(mix(vRect.x, vRect.z, x), mix(vRect.y, vRect.w, vUv.y));
          float a = texture2D(uMap, uv).a;
          vec2 dx = dFdx(uv * uAtlasSize), dy = dFdy(uv * uAtlasSize);
          float lod = max(0.0, 0.5 * log2(max(dot(dx, dx), dot(dy, dy))));
          a *= 1.0 + lod * 0.35;
          float cov = smoothstep(0.28, 0.56, a) * vVis;
          if (cov < 0.02) discard;
          gl_FragColor = vec4(vColor * 1.15, cov);
        }
      `,
    })

    // ---- 3. Warm glowing golden diya-lights in the center of every small floating lotus ----
    const lg = new THREE.BufferGeometry()
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(lightPositions), 3))
    lg.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(lightSeeds), 1))

    const lm = new THREE.ShaderMaterial({
      uniforms: {
        uTime: uniforms.uTime,
        uBudField: uniforms.uBudField,
        uPx: { value: Math.min(window.devicePixelRatio, 2) },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        attribute float seed;
        uniform float uTime, uBudField, uPx;
        varying float vA;
        varying float vPulse;

        void main() {
          float rev = smoothstep(0.45, 0.98, uBudField);
          float pulse = 0.8 + 0.28 * sin(uTime * 2.1 + seed * 3.1);
          vPulse = pulse;
          vA = rev;

          vec3 p = position;
          p.x += sin(uTime * 0.45 + seed) * 0.24;
          p.z += cos(uTime * 0.38 + seed * 1.2) * 0.24;
          p.y += sin(uTime * 0.9 + seed) * 0.04;

          vec4 mv = viewMatrix * vec4(p, 1.0);
          gl_PointSize = 115.0 * uPx * pulse * (14.0 / max(-mv.z, 1.0));
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        varying float vA;
        varying float vPulse;

        void main() {
          if (vA < 0.01) discard;
          float d = length(gl_PointCoord - 0.5) * 2.0;
          // Bright warm candle core + soft golden aura halo
          float core = smoothstep(0.32, 0.0, d);
          float halo = pow(max(0.0, 1.0 - d), 2.4) * 0.72;
          vec3 col = mix(vec3(1.0, 0.68, 0.2), vec3(1.0, 0.96, 0.76), core);
          gl_FragColor = vec4(col * (core + halo) * vA * vPulse * 1.35, 1.0);
        }
      `,
    })

    // ---- 4. One crisp GREEN "Radha Krishna" signature woven flat along the outer edge of the green lotus pad ----
    const rkEntry = atlas.entries.find((e) => e.text === 'Radha Krishna') || atlas.entries[0]
    const sigGeo = new THREE.PlaneGeometry(1.38, 1.38 / Math.max(rkEntry.aspect, 0.5))
    const sigMat = new THREE.ShaderMaterial({
      uniforms: {
        uMap: { value: atlas.texture },
        uAtlasSize: { value: new THREE.Vector2(atlas.canvas.width, atlas.canvas.height) },
        uRect: { value: new THREE.Vector4(...rkEntry.uv) },
        uSettle: uniforms.uSettle,
      },
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uMap;
        uniform vec2 uAtlasSize;
        uniform vec4 uRect;
        uniform float uSettle;
        varying vec2 vUv;
        void main() {
          float vis = smoothstep(0.55, 0.98, uSettle);
          if (vis < 0.01) discard;
          vec2 uv = vec2(mix(uRect.x, uRect.z, vUv.x), mix(uRect.y, uRect.w, vUv.y));
          float a = texture2D(uMap, uv).a;
          vec2 off = vec2(2.0, -2.0) / uAtlasSize;
          float aSh = texture2D(uMap, uv - off).a;
          float core = smoothstep(0.28, 0.55, a);
          float sh = smoothstep(0.18, 0.48, aSh) * (1.0 - core);
          float cov = max(core, sh * 0.92) * vis;
          if (cov < 0.02) discard;
          // Natural botanical leaf-green matching the surrounding lotus pad typography
          vec3 col = mix(vec3(0.05, 0.14, 0.05), vec3(0.32, 0.64, 0.30), core / max(max(core, sh * 0.92), 1e-4));
          gl_FragColor = vec4(col, cov);
        }
      `,
    })

    return { textGeo: tg, textMat: tm, lightGeo: lg, lightMat: lm, sigGeo, sigMat }
  }, [atlas, uniforms])

  return (
    <group>
      <mesh geometry={textGeo} material={textMat} frustumCulled={false} renderOrder={2} />
      <points geometry={lightGeo} material={lightMat} frustumCulled={false} renderOrder={3} />
      {/* Crisp green "Radha Krishna" resting flat along the outer rim of the green lotus leaf pad */}
      <mesh
        geometry={sigGeo}
        material={sigMat}
        position={[5.75, 0.36, -0.55]}
        rotation={[-Math.PI / 2, 0, Math.PI * 0.5]}
        renderOrder={4}
      />
    </group>
  )
}
