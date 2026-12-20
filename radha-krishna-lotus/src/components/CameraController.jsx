import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { STEM } from '../utils/petalCoordinates'

const DEG = Math.PI / 180
const CX = -5.8
const CZ = -5.4
const VINE_R = 11.45

/** Build one unbroken silky CatmullRom spline for the second half of the reel:
 *  settled lotus -> green leaf pad -> "Radha Krishna" edge text -> 360° vine surf
 *  -> hero lotus close-up -> centered overhead zoom-out revealing the full painting.
 */
function useCinemaSplines() {
  return useMemo(() => {
    const startAng = Math.atan2(0 - CZ, 0 - CX) // angle of hero lotus on the vine ring (~0.75 rad)
    const p = (x, y, z) => new THREE.Vector3(x, y, z)

    const posPts = [
      // Start right near the settled orbital camera position (zero cut on blend-in!)
      p(-0.9, 5.2, -10.4),
      // Glide over the pink lotus petals down toward the green leaf pad
      p(2.6, 2.9, -4.8),
      // Smooth close-up leaning over the green "Radha Krishna" text on the leaf edge
      p(6.8, 2.05, -2.5),
      // Drift out onto the vine ring & lift smoothly into the overhead surf
      p(CX + Math.cos(startAng - 0.18) * (VINE_R + 1.5), 4.2, CZ + Math.sin(startAng - 0.18) * (VINE_R + 1.5)),
    ]

    const lookPts = [
      p(0.0, 0.78, 0.0),
      p(3.15, 0.35, -0.55),
      p(5.75, 0.36, -0.55),
      p(CX + Math.cos(startAng + 0.18) * (VINE_R * 0.94), 0.18, CZ + Math.sin(startAng + 0.18) * (VINE_R * 0.94)),
    ]

    // Seamless 360° circular surf along the braided green vines & glowing diya lotuses
    const STEPS = 12
    for (let i = 0; i <= STEPS; i++) {
      const f = i / STEPS
      const ang = startAng + f * Math.PI * 2
      const lookAng = ang + 0.42
      const waveY = 4.35 + Math.sin(f * Math.PI * 2) * 0.25
      const rSurf = VINE_R + Math.cos(f * Math.PI * 2) * 0.4
      posPts.push(p(CX + Math.cos(ang) * rSurf, waveY, CZ + Math.sin(ang) * rSurf))
      lookPts.push(p(CX + Math.cos(lookAng) * (VINE_R * 0.88), 0.15, CZ + Math.sin(lookAng) * (VINE_R * 0.88)))
    }

    // Continue smoothly in the SAME angular direction as a gentle ascending spiral
    // lifting effortlessly upward & inward into the centered overhead painting reveal (zero swing!)
    const SPIRAL_STEPS = 8
    const endAng = startAng + Math.PI * 2
    const targetEndAng = -Math.PI * 0.5 // camera sits at (CX, 39.2, CZ - 5.5) = az 180°
    // Pick the next forward angle past endAng matching targetEndAng
    let spiralSpan = targetEndAng - (endAng % (Math.PI * 2))
    while (spiralSpan <= Math.PI * 0.25) spiralSpan += Math.PI * 2

    for (let i = 1; i <= SPIRAL_STEPS; i++) {
      const s = i / SPIRAL_STEPS
      const ease = s * s * (3 - 2 * s) // smoothstep
      const ang = endAng + ease * spiralSpan
      const r = THREE.MathUtils.lerp(VINE_R, 5.5, ease)
      const y = THREE.MathUtils.lerp(4.35, 39.2, Math.pow(s, 1.35))
      const lookR = THREE.MathUtils.lerp(VINE_R * 0.88, 0.0, ease)
      const lookAng = ang + 0.42 * (1 - ease)
      posPts.push(p(CX + Math.cos(ang) * r, y, CZ + Math.sin(ang) * r))
      lookPts.push(p(CX + Math.cos(lookAng) * lookR, 0.12 * (1 - ease), CZ + Math.sin(lookAng) * lookR))
    }

    return {
      posCurve: new THREE.CatmullRomCurve3(posPts, false, 'centripetal', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPts, false, 'centripetal', 0.5),
    }
  }, [])
}

/**
 * Scripted cinematography while the flower grows (smooth orbital rig blended seamlessly
 * into one unbroken CatmullRom flythrough spline — ZERO sharp cuts anywhere!),
 * then hands over to mouse/touch orbit + zoom with a slow auto-orbit.
 */
export default function CameraController({ cam, uniforms, free }) {
  const { camera, size } = useThree()
  const controls = useRef()
  const target = useRef(new THREE.Vector3(0, 1, 0))
  const curve = useMemo(() => new THREE.CubicBezierCurve3(STEM.P0, STEM.P1, STEM.P2, STEM.P3), [])
  const { posCurve, lookCurve } = useCinemaSplines()
  const tmp = useMemo(() => new THREE.Vector3(), [])
  const orbitPos = useMemo(() => new THREE.Vector3(), [])
  const orbitLook = useMemo(() => new THREE.Vector3(), [])
  const pathPos = useMemo(() => new THREE.Vector3(), [])
  const pathLook = useMemo(() => new THREE.Vector3(), [])

  const view = useMemo(() => new URLSearchParams(window.location.search).get('view')?.split(',').map(Number), [])

  useFrame(() => {
    if (free) return
    if (view) Object.assign(cam, { radius: view[0], az: view[1], el: view[2], ty: view[3], follow: 0, pathBlend: 0 })

    // 1. Compute smooth orbital camera (growth -> closed bud -> bloom -> settle)
    curve.getPoint(uniforms.uGrow.value, tmp)
    const sY = 1.0 + (0.18 - 1.0) * uniforms.uSettle.value
    const sXZ = 1.0 + (0.35 - 1.0) * uniforms.uSettle.value
    tmp.x *= sXZ
    tmp.z *= sXZ
    tmp.y = tmp.y * sY + 0.25 + 0.45 * uniforms.uBudScale.value
    orbitLook.set(cam.tx || 0, cam.ty, cam.tz || 0).lerp(tmp, cam.follow)
    const aspect = size.width / size.height
    const r = cam.radius / Math.min(1, aspect * 0.95)
    const az = cam.az * DEG, el = cam.el * DEG
    orbitPos.set(
      orbitLook.x + r * Math.cos(el) * Math.sin(az),
      Math.max(0.25, orbitLook.y + r * Math.sin(el)),
      orbitLook.z + r * Math.cos(el) * Math.cos(az)
    )

    // 2. Smoothly cross-blend into the single unbroken spline (ZERO sharp cuts!)
    const blend = cam.pathBlend || 0
    if (blend > 0.0001) {
      const u = THREE.MathUtils.clamp(cam.pathT || 0, 0, 1)
      posCurve.getPoint(u, pathPos)
      lookCurve.getPoint(u, pathLook)
      camera.position.copy(orbitPos).lerp(pathPos, blend)
      target.current.copy(orbitLook).lerp(pathLook, blend)
    } else {
      camera.position.copy(orbitPos)
      target.current.copy(orbitLook)
    }
    camera.lookAt(target.current)
  })

  useEffect(() => {
    if (free && controls.current) {
      controls.current.target.copy(target.current)
      controls.current.update()
    }
  }, [free])

  return (
    <OrbitControls
      ref={controls}
      enabled={free}
      enableDamping
      dampingFactor={0.06}
      autoRotate={free}
      autoRotateSpeed={0.35}
      minDistance={2.5}
      maxDistance={55}
      maxPolarAngle={Math.PI / 2 - 0.04}
      enablePan={false}
    />
  )
}
