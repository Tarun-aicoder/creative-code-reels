import { useMemo } from 'react'
import * as THREE from 'three'
import { MeshReflectorMaterial } from '@react-three/drei'
import radhaKrishnaImg from '../assets/radha-krishna-water.jpg'

// soft noise used to ripple the reflection very slightly, like polished lacquer
function useNoiseTexture() {
  return useMemo(() => {
    const s = 128, c = document.createElement('canvas')
    c.width = c.height = s
    const g = c.getContext('2d'), img = g.createImageData(s, s)
    for (let i = 0; i < s * s; i++) {
      const v = 110 + Math.random() * 40
      img.data.set([v, v, v, 255], i * 4)
    }
    g.putImageData(img, 0, 0)
    const t = new THREE.CanvasTexture(c)
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.repeat.set(6, 6)
    return t
  }, [])
}

function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 256
    const g = c.getContext('2d')
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    grd.addColorStop(0, 'rgba(0,0,0,0.85)')
    grd.addColorStop(0.35, 'rgba(0,0,0,0.45)')
    grd.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 256, 256)
    return new THREE.CanvasTexture(c)
  }, [])
}

function useWaterPortraitMaterial(uniforms) {
  return useMemo(() => {
    const tex = new THREE.TextureLoader().load(radhaKrishnaImg)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.magFilter = THREE.LinearFilter

    return new THREE.ShaderMaterial({
      uniforms: {
        uTex: { value: tex },
        uTime: uniforms.uTime,
        uSettle: uniforms.uSettle,
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform sampler2D uTex;
        uniform float uTime, uSettle;
        varying vec2 vUv;

        void main() {
          // Only emerge slowly as the lotus settles down onto the water
          float reveal = smoothstep(0.08, 0.98, uSettle);
          if (reveal < 0.002) discard;

          // Gentle organic pond ripple distortion
          vec2 uv = vUv;
          uv.x += sin(uv.y * 18.0 + uTime * 0.85) * 0.0045;
          uv.y += cos(uv.x * 16.0 + uTime * 0.65) * 0.0045;

          // Soft 9-tap Gaussian blur so it feels dreamy & submerged beneath the water
          float r = 0.0085;
          vec3 col = texture2D(uTex, uv).rgb * 0.24;
          col += texture2D(uTex, uv + vec2( r,  0.0)).rgb * 0.12;
          col += texture2D(uTex, uv + vec2(-r,  0.0)).rgb * 0.12;
          col += texture2D(uTex, uv + vec2( 0.0,  r)).rgb * 0.12;
          col += texture2D(uTex, uv + vec2( 0.0, -r)).rgb * 0.12;
          col += texture2D(uTex, uv + vec2( r,  r) * 0.75).rgb * 0.07;
          col += texture2D(uTex, uv + vec2(-r,  r) * 0.75).rgb * 0.07;
          col += texture2D(uTex, uv + vec2( r, -r) * 0.75).rgb * 0.07;
          col += texture2D(uTex, uv + vec2(-r, -r) * 0.75).rgb * 0.07;

          // Smooth circular radial vignette so edges vanish seamlessly into the dark water
          float d = length((vUv - 0.5) * 2.0);
          float vig = smoothstep(0.95, 0.25, d);

          // Subtle luminous pond glow tinted softly with water teal & rose-gold
          float lum = dot(col, vec3(0.299, 0.587, 0.114));
          float alpha = reveal * vig * smoothstep(0.02, 0.22, lum);
          col = col * vec3(0.96, 0.94, 1.02) * alpha * 0.62;

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  }, [uniforms])
}

/** Glossy dark pond planar mirror (real re-rendered reflection) with soft contact shadows
 *  and a dreamy blurred Radha Krishna reflection that slowly emerges as the lotus settles. */
export default function ReflectiveFloor({ uniforms }) {
  const noise = useNoiseTexture()
  const shadow = useShadowTexture()
  const portraitMat = useWaterPortraitMaterial(uniforms)

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={0}>
        <planeGeometry args={[400, 400]} />
        <MeshReflectorMaterial
          resolution={1024}
          blur={[160, 40]}
          mixBlur={0.25}
          mixStrength={62}
          mixContrast={1.05}
          mirror={0.97}
          depthScale={0.35}
          minDepthThreshold={0.35}
          maxDepthThreshold={1.6}
          distortion={0.06}
          distortionMap={noise}
          color="#132129"
          metalness={0}
          roughness={0.75}
        />
      </mesh>
      {/* contact shadows: tight at the stem's foot, broad and faint under the bloom */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]} renderOrder={0}>
        <planeGeometry args={[1.6, 1.6]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0.05, 0.003, 0.1]} renderOrder={0}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial map={shadow} transparent opacity={0.45} depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Dreamy blurred Radha Krishna portrait emerging softly inside the water as the lotus settles */}
      <mesh rotation={[-Math.PI / 2, 0, Math.PI]} position={[-0.35, 0.008, -4.1]} material={portraitMat} renderOrder={0}>
        <planeGeometry args={[8.4, 8.4]} />
      </mesh>
    </group>
  )
}
