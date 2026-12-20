import { useMemo } from 'react'
import * as THREE from 'three'
import radhaKrishnaArt from '../assets/radha-krishna-art.jpg'

/**
 * Random liquid watercolor ink drops fall onto the dark pond surface while the hero
 * pink lotus grows and blooms — expanding with organic rippled pigment edges to
 * paint the full-resolution Radha Krishna artwork around the top-left lotus.
 */
export default function LotusBudMosaic({ uniforms }) {
  const [geometry, material] = useMemo(() => {
    const tex = new THREE.TextureLoader().load(radhaKrishnaArt)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter

    // 28 deterministic pseudo-random watercolor drop centers (x, y in UV 0..1) and start times
    const drops = []
    const times = []
    const rng = (i) => {
      const s = Math.sin(i * 127.1 + 311.7) * 43758.5453
      return s - Math.floor(s)
    }
    for (let i = 0; i < 28; i++) {
      // Spread drops randomly inside the circular pond area
      const a = rng(i * 3 + 1) * Math.PI * 2
      const r = Math.sqrt(rng(i * 3 + 2)) * 0.42
      const x = 0.5 + Math.cos(a) * r
      const y = 0.5 + Math.sin(a) * r
      const t0 = i < 4 ? i * 0.04 : 0.08 + rng(i * 3 + 3) * 0.62
      drops.push(new THREE.Vector2(x, y))
      times.push(t0)
    }

    const g = new THREE.PlaneGeometry(24.0, 24.0, 1, 1)

    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uTime: uniforms.uTime,
        uBudField: uniforms.uBudField,
        uDrops: { value: drops },
        uDropTimes: { value: times },
      },
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex;
        uniform float uTime, uBudField;
        uniform vec2 uDrops[28];
        uniform float uDropTimes[28];
        varying vec2 vUv;

        // Lightweight smooth organic noise for realistic watercolor bleed edges
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          vec2 u = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
            mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
            u.y
          );
        }
        float fbm(vec2 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.02;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          // Soft circular pond mask fading smoothly into dark water
          vec2 centered = (vUv - 0.5) * 2.0;
          float edgeDist = length(centered);
          float pondVig = smoothstep(1.0, 0.72, edgeDist);
          if (pondVig < 0.002) discard;

          // Organic swirling warp so pigment edges bleed & ripple like real ink in water
          float n1 = fbm(vUv * 6.0 + vec2(uTime * 0.03, -uTime * 0.02));
          float n2 = fbm(vUv * 12.0 - vec2(uTime * 0.02, uTime * 0.035));
          float warp = (n1 - 0.5) * 0.14 + (n2 - 0.5) * 0.06;

          // Combine 28 random watercolor drops blooming outward across the canvas
          float mask = 0.0;
          float edgeGlow = 0.0;
          for (int i = 0; i < 28; i++) {
            float age = max(uBudField - uDropTimes[i], 0.0);
            if (age <= 0.001) continue;
            // Smooth expanding liquid radius (reaches full coverage by end of bloom)
            float radius = 0.01 + pow(age, 0.78) * 0.42;
            float d = length(vUv - uDrops[i]) + warp;
            float blob = smoothstep(radius, radius - 0.065, d);
            // Soft luminous wet-pigment rim right on the expanding droplet edge
            float rim = smoothstep(radius + 0.015, radius - 0.01, d)
                      * smoothstep(radius - 0.075, radius - 0.01, d);
            mask = max(mask, blob);
            edgeGlow = max(edgeGlow, rim * smoothstep(0.0, 0.08, age) * smoothstep(0.95, 0.45, age));
          }

          // Smooth gentle water ripple across the painted artwork
          vec2 ripUv = vUv;
          ripUv.x += sin(vUv.y * 22.0 + uTime * 0.55) * 0.0022;
          ripUv.y += cos(vUv.x * 20.0 + uTime * 0.48) * 0.0022;

          vec3 art = texture2D(uTex, ripUv).rgb;
          // Slight lush watercolor depth while keeping exact likeness, faces & gold jewelry crisp
          art = pow(art, vec3(1.06)) * vec3(1.02, 0.98, 1.02);

          // Glowing liquid magenta/rose-gold ring along freshly dropped pigment borders
          vec3 wetRim = vec3(1.0, 0.62, 0.86) * edgeGlow * 0.55;
          vec3 col = art + wetRim;

          float alpha = mask * pondVig;
          if (alpha < 0.005) discard;

          gl_FragColor = vec4(col, alpha);
        }
      `,
    })

    return [g, m]
  }, [uniforms])

  // Centered at (-5.8, 0.006, -5.4) so the hero lotus & green pad sit cleanly in the open top-left sky corner!
  return (
    <mesh
      geometry={geometry}
      material={material}
      rotation={[-Math.PI / 2, 0, Math.PI]}
      position={[-5.8, 0.006, -5.4]}
      renderOrder={0}
    />
  )
}
