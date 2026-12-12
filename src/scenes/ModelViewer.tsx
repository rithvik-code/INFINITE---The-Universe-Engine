import { OrbitControls, useGLTF, useProgress } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { Suspense, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { SpacecraftModel } from '../types'
import { NebulaField, Starfield } from './space'

type Quality = 'high' | 'balanced' | 'low'
type Lighting = 'studio' | 'warm' | 'cold'

function ModelContent({
  url,
  wireframe,
  autoRotate,
  resetToken,
}: {
  url: string
  wireframe: boolean
  autoRotate: boolean
  resetToken: number
}) {
  const { scene } = useGLTF(url)
  const camera = useThree((state) => state.camera)
  const controls = useRef<any>(null)
  const group = useRef<THREE.Group>(null)

  const { center, scale } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const max = Math.max(size.x, size.y, size.z) || 1
    return { center, scale: 4.3 / max }
  }, [scene])

  useEffect(() => {
    scene.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh) return
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material]
      materials.forEach((material) => {
        const standard = material as THREE.MeshStandardMaterial
        if ('wireframe' in standard) {
          standard.wireframe = wireframe
          standard.needsUpdate = true
        }
      })
    })
  }, [scene, wireframe])

  useEffect(() => {
    if (!controls.current) return
    camera.position.set(5.2, 2.9, 7.1)
    controls.current.target.set(0, 0, 0)
    controls.current.update()
  }, [resetToken, camera])

  return (
    <>
      <group ref={group}>
        <group scale={scale} position={[-center.x * scale, -center.y * scale, -center.z * scale]}>
          <primitive object={scene} />
        </group>
      </group>
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        enablePan
        minDistance={2.4}
        maxDistance={18}
        autoRotate={autoRotate}
        autoRotateSpeed={0.55}
      />
    </>
  )
}

function ModelLights({ lighting }: { lighting: Lighting }) {
  if (lighting === 'warm') {
    return (
      <>
        <ambientLight intensity={0.35} color="#ffd2aa" />
        <directionalLight position={[4, 6, 5]} intensity={3.2} color="#ffd7a3" />
        <directionalLight position={[-5, 1, -4]} intensity={1.1} color="#7f6dff" />
        <pointLight position={[0, -3, 3]} intensity={2.6} color="#ff8a4c" />
      </>
    )
  }
  if (lighting === 'cold') {
    return (
      <>
        <ambientLight intensity={0.22} color="#6b87c9" />
        <directionalLight position={[-5, 5, 4]} intensity={3.1} color="#a9d8ff" />
        <directionalLight position={[5, -2, -3]} intensity={1.7} color="#4d5bff" />
        <pointLight position={[0, 0, 4]} intensity={2.1} color="#00d9ff" />
      </>
    )
  }
  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[5, 7, 5]} intensity={3.4} color="#ffffff" />
      <directionalLight position={[-5, 1, -3]} intensity={1.4} color="#7fa6ff" />
      <pointLight position={[-1, 2, 5]} intensity={1.6} color="#ffffff" />
      <spotLight position={[0, 8, 2]} angle={0.5} penumbra={0.7} intensity={2.2} />
    </>
  )
}

export function ModelViewer({
  model,
  wireframe,
  lighting,
  autoRotate,
  quality,
  resetToken,
}: {
  model: SpacecraftModel
  wireframe: boolean
  lighting: Lighting
  autoRotate: boolean
  quality: Quality
  resetToken: number
}) {
  const { active, progress } = useProgress()
  const dpr: [number, number] = quality === 'high' ? [1, 1.7] : [1, 1.25]

  return (
    <div className="model-viewer">
      <Canvas
        dpr={dpr}
        camera={{ position: [5.2, 2.9, 7.1], fov: 40, near: 0.01, far: 160 }}
        gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.1
        }}
      >
        <color attach="background" args={['#03050c']} />
        <Suspense fallback={null}>
          <Starfield count={quality === 'low' ? 2200 : 4400} dim />
          <NebulaField intensity={0.3} />
          <ModelLights lighting={lighting} />
          <ModelContent
            url={`/${model.model}`}
            wireframe={wireframe}
            autoRotate={autoRotate}
            resetToken={resetToken}
          />
          <gridHelper args={[14, 28, '#10293a', '#07131c']} position={[0, -2.45, 0]} />
          <mesh position={[0, -2.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.4, 2.42, 96]} />
            <meshBasicMaterial color="#00d9ff" transparent opacity={0.35} depthWrite={false} />
          </mesh>
        </Suspense>
      </Canvas>
      {active && (
        <div className="model-loading">
          <span className="mono">LOADING NASA GEOMETRY</span>
          <div className="mini-progress">
            <i style={{ width: `${progress}%` }} />
          </div>
          <span className="mono dim">{Math.round(progress)}%</span>
        </div>
      )}
      <div className="model-hint mono">DRAG TO ROTATE · SCROLL TO ZOOM · RIGHT DRAG TO PAN</div>
    </div>
  )
}
