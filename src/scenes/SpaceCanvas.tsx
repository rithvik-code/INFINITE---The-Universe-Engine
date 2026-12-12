import { AdaptiveDpr, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer } from '@react-three/postprocessing'
import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import type { DeepSpaceObject, Exoplanet, Planet, SectionId } from '../types'
import { PLANETS, SUN, orbitPosition, planetById } from '../data/solarSystem'
import {
  DeepFieldPlane,
  EarthBody,
  ExoplanetBody,
  MoonBody,
  NebulaField,
  OrbitLine,
  PlanetBody,
  PlanetLabel,
  SceneLights,
  Starfield,
  Sun,
  makeRadialTexture,
} from './space'

type Quality = 'high' | 'balanced' | 'low'
type EarthLayerState = { clouds: boolean; night: boolean }

interface SpaceCanvasProps {
  section: SectionId
  selectedPlanet: string
  focusPlanet: string
  selectedExoplanet: Exoplanet | null
  selectedDeepObject: DeepSpaceObject | null
  earthLayers: EarthLayerState
  scaleMode: 'visual' | 'scientific'
  quality: Quality
  reducedMotion: boolean
  resetToken: number
  autoRotate: boolean
  onSelectPlanet: (id: string) => void
}

function usePlanetRadius(planet: Planet, scaleMode: 'visual' | 'scientific') {
  if (planet.kind === 'star') {
    return scaleMode === 'scientific' ? (planet.radiusKm / 6371) * 0.075 : 2.15
  }
  return scaleMode === 'scientific'
    ? (planet.radiusKm / 6371) * 0.075
    : planet.visualRadius
}

function orbitalDistance(planet: Planet, scaleMode: 'visual' | 'scientific') {
  if (scaleMode === 'scientific') {
    if (planet.kind === 'star') return 0
    return 8 + Math.log10(planet.distanceAU * 12 + 1) * 18
  }
  return planet.orbitRadius
}

function CameraDirector({
  focus,
  scaleMode,
  resetToken,
  controlsRef,
}: {
  focus: string
  scaleMode: 'visual' | 'scientific'
  resetToken: number
  controlsRef: React.RefObject<any>
}) {
  const camera = useThree((state) => state.camera)
  const target = useMemo(() => new THREE.Vector3(), [])
  const destination = useMemo(() => new THREE.Vector3(), [])
  const travel = useRef(false)
  const isOverview = focus === 'overview'
  const focusPlanet = isOverview ? null : planetById(focus)

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const overviewPosition =
      scaleMode === 'scientific'
        ? new THREE.Vector3(0, 42, 86)
        : new THREE.Vector3(0, 34, 57)
    if (!focusPlanet) {
      destination.copy(overviewPosition)
      target.set(0, 0, 0)
    } else {
      const radius = usePlanetRadius(focusPlanet, scaleMode)
      const distance = Math.max(radius * 6.6, focusPlanet.kind === 'star' ? 14 : 2.1)
      const position = orbitPosition(
        focusPlanet.angle,
        orbitalDistance(focusPlanet, scaleMode),
      )
      target.set(position.x, position.y, position.z)
      destination
        .set(target.x + distance * 0.55, target.y + distance * 0.48, target.z + distance)
        .normalize()
        .multiplyScalar(distance)
        .add(target)
    }
    travel.current = true
  }, [focusPlanet, scaleMode, resetToken, controlsRef, destination, target])

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    const stop = () => {
      travel.current = false
    }
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controlsRef])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || !travel.current) return
    const ease = 1 - Math.exp(-delta * 3.25)
    controls.target.lerp(target, ease)
    camera.position.lerp(destination, ease)
    controls.update()
    if (camera.position.distanceTo(destination) < 0.03 && controls.target.distanceTo(target) < 0.03) {
      travel.current = false
    }
  })

  return null
}

function HeroCamera({
  resetToken,
  controlsRef,
  autoRotate,
}: {
  resetToken: number
  controlsRef: React.RefObject<any>
  autoRotate: boolean
}) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    camera.position.set(0.25, 0.15, 9.05)
    controls.target.set(1.82, 0, 0)
    controls.update()
  }, [resetToken, camera, controlsRef])
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[1.82, 0, 0]}
      enableDamping
      dampingFactor={0.06}
      enablePan
      minDistance={5.2}
      maxDistance={19}
      autoRotate={autoRotate}
      autoRotateSpeed={0.24}
    />
  )
}

function FocusCamera({
  resetToken,
  controlsRef,
  autoRotate,
  targetX = 0.55,
}: {
  resetToken: number
  controlsRef: React.RefObject<any>
  autoRotate: boolean
  targetX?: number
}) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    camera.position.set(targetX, 0.15, 7.4)
    controls.target.set(targetX, 0, 0)
    controls.update()
  }, [resetToken, camera, controlsRef, targetX])
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      target={[targetX, 0, 0]}
      enableDamping
      dampingFactor={0.055}
      minDistance={3.4}
      maxDistance={15}
      autoRotate={autoRotate}
      autoRotateSpeed={0.2}
    />
  )
}

function HeroScene({
  quality,
  earthLayers,
  resetToken,
  autoRotate,
  reducedMotion,
}: {
  quality: Quality
  earthLayers: EarthLayerState
  resetToken: number
  autoRotate: boolean
  reducedMotion: boolean
}) {
  const controls = useRef<any>(null)
  const moonOrbit = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (moonOrbit.current) moonOrbit.current.rotation.y += delta * 0.15
  })

  return (
    <>
      <SceneLights sunPosition={[-10, 6, 3]} />
      <Starfield count={quality === 'high' ? 12000 : quality === 'balanced' ? 8000 : 4200} />
      <NebulaField intensity={quality === 'low' ? 0.5 : 1} />
      <Sun radius={1.55} position={[-2.6, 2.5, -9.5]} quality={quality} />
      <group position={[2.66, 0, 0]}>
        <EarthBody
          radius={1.96}
          clouds={earthLayers.clouds}
          night={earthLayers.night}
          autoRotate={!reducedMotion}
          quality={quality}
        />
        <group rotation={[1.18, 0.1, 0.2]}>
          <group ref={moonOrbit}>
            <MoonBody radius={0.08} position={[3.2, 0, 0]} />
          </group>
          <OrbitLine radius={3.2} color="#5e91cd" opacity={0.28} detail={200} />
        </group>
        <PlanetLabel
          name="EARTH"
          meta="6371 KM · 1.00 AU"
          position={[1.0, 2.1, 0]}
        />
      </group>
      <group rotation={[1.22, 0, 0.15]} position={[2.66, 0, 0]}>
        <OrbitLine radius={2.8} color="#00d9ff" opacity={0.07} detail={160} />
        <OrbitLine radius={4.2} color="#78bfff" opacity={0.05} detail={160} />
      </group>
      <mesh position={[9.5, -3.8, -13]}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial color="#9e6f56" roughness={1} />
      </mesh>
      <HeroCamera resetToken={resetToken} controlsRef={controls} autoRotate={autoRotate && !reducedMotion} />
    </>
  )
}

function AsteroidBelt({ reduction = 1 }: { reduction?: number }) {
  const geometry = useMemo(() => {
    const count = Math.floor(640 * reduction)
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2
      const radius = 23.7 + (Math.random() - 0.5) * 2.1
      positions[i * 3] = Math.cos(angle) * radius
      positions[i * 3 + 1] = (Math.random() - 0.5) * 0.32
      positions[i * 3 + 2] = Math.sin(angle) * radius
      const c = new THREE.Color(Math.random() > 0.6 ? '#9a7f68' : '#635c57')
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [reduction])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <points geometry={geometry}>
      <pointsMaterial size={0.075} vertexColors transparent opacity={0.8} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function SolarScene({
  selectedPlanet,
  focusPlanet,
  scaleMode,
  quality,
  resetToken,
  autoRotate,
  onSelectPlanet,
}: {
  selectedPlanet: string
  focusPlanet: string
  scaleMode: 'visual' | 'scientific'
  quality: Quality
  resetToken: number
  autoRotate: boolean
  onSelectPlanet: (id: string) => void
}) {
  const controls = useRef<any>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const sunRadius = usePlanetRadius(SUN, scaleMode)

  return (
    <>
      <SceneLights sunPosition={[0, 0, 0]} />
      <pointLight position={[0, 0, 0]} intensity={480} distance={190} decay={1.55} color="#fff0da" />
      <Starfield count={quality === 'high' ? 11000 : quality === 'balanced' ? 7600 : 3800} />
      <NebulaField intensity={0.7} />
      <Sun radius={sunRadius} quality={quality} />
      {PLANETS.map((planet) => {
        const radius = usePlanetRadius(planet, scaleMode)
        const distance = orbitalDistance(planet, scaleMode)
        const position = orbitPosition(planet.angle, distance)
        const active = selectedPlanet === planet.id
        return (
          <group key={planet.id}>
            <OrbitLine
              radius={distance}
              color={active ? planet.accent : '#3d7b9c'}
              opacity={active ? 0.5 : 0.16}
              detail={176}
            />
            <PlanetBody
              planet={planet}
              radius={radius}
              position={[position.x, position.y, position.z]}
              selected={active}
              onSelect={onSelectPlanet}
              onHover={setHovered}
              rotationSpeed={planet.kind === 'star' ? 0 : 0.03}
              quality={quality}
            />
            {(active || hovered === planet.id) && (
              <PlanetLabel
                name={planet.name.toUpperCase()}
                meta={`${planet.distanceAU.toFixed(2)} AU · R ${planet.radiusKm.toLocaleString()} KM`}
                position={[position.x, position.y + radius + 0.34, position.z]}
                active={active}
              />
            )}
          </group>
        )
      })}
      <AsteroidBelt reduction={quality === 'low' ? 0.35 : quality === 'balanced' ? 0.7 : 1} />
      <CameraDirector
        focus={focusPlanet || 'overview'}
        scaleMode={scaleMode}
        resetToken={resetToken}
        controlsRef={controls}
      />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        dampingFactor={0.055}
        enablePan
        minDistance={0.2}
        maxDistance={150}
        autoRotate={autoRotate}
        autoRotateSpeed={0.12}
      />
    </>
  )
}

function FocusScene({
  planetId,
  quality,
  earthLayers,
  resetToken,
  autoRotate,
  reducedMotion,
}: {
  planetId: string
  quality: Quality
  earthLayers: EarthLayerState
  resetToken: number
  autoRotate: boolean
  reducedMotion: boolean
}) {
  const controls = useRef<any>(null)
  const planet = planetById(planetId)
  const moonOrbit = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (moonOrbit.current) moonOrbit.current.rotation.y += delta * 0.09
  })
  const radius = planetId === 'earth' ? 2.45 : 2.35
  return (
    <>
      <SceneLights sunPosition={[-11, 5, 5]} />
      <Starfield count={quality === 'high' ? 9000 : quality === 'balanced' ? 6500 : 3200} />
      <NebulaField intensity={quality === 'low' ? 0.4 : 0.8} />
      <Sun radius={1.2} position={[-9.4, 3.4, -8]} quality={quality} />
      {planetId === 'earth' ? (
        <group position={[0.55, 0, 0]}>
          <EarthBody
            radius={radius}
            clouds={earthLayers.clouds}
            night={earthLayers.night}
            autoRotate={!reducedMotion}
            quality={quality}
          />
          <group rotation={[1.09, 0.3, -0.2]}>
            <group ref={moonOrbit}>
              <MoonBody radius={0.12} position={[4.2, 0, 0]} />
            </group>
            <OrbitLine radius={4.2} color="#6fa9dd" opacity={0.22} detail={200} />
          </group>
          <PlanetLabel name="EARTH" meta="ORBITAL VIEW" position={[1.4, 2.55, 0]} />
        </group>
      ) : (
        <group position={[0.55, 0, 0]}>
          <PlanetBody
            planet={planet}
            radius={radius}
            rotationSpeed={0.035}
            quality={quality}
          />
          <group rotation={[1.05, 0.2, 0.15]}>
            <group ref={moonOrbit}>
              <MoonBody radius={0.045} position={[3.2, 0, 0]} color="#a99a8e" mapPath="/textures/moon.jpg" />
              <MoonBody radius={0.032} position={[-3.8, 0, 0]} color="#8d837c" mapPath="/textures/moon.jpg" />
            </group>
            <OrbitLine radius={3.2} color="#b97658" opacity={0.22} detail={160} />
            <OrbitLine radius={3.8} color="#b97658" opacity={0.14} detail={160} />
          </group>
          <PlanetLabel name="MARS" meta="SURFACE VIEW" position={[1.5, 2.5, 0]} />
        </group>
      )}
      <FocusCamera resetToken={resetToken} controlsRef={controls} autoRotate={autoRotate && !reducedMotion} />
    </>
  )
}

function ExoStar({ temperature }: { temperature: number | null }) {
  const texture = useMemo(() => makeRadialTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])
  const color = !temperature ? '#d9e9ff' : temperature > 6500 ? '#bcd8ff' : temperature > 4500 ? '#fff1cf' : '#ffb88c'
  return (
    <group position={[-7.6, 3.6, -13]}>
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial map={texture} color={color} transparent opacity={0.65} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <mesh>
        <sphereGeometry args={[0.36, 32, 32]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <pointLight color={color} intensity={5} distance={30} />
    </group>
  )
}

function ExoplanetScene({
  planet,
  quality,
  resetToken,
  autoRotate,
}: {
  planet: Exoplanet | null
  quality: Quality
  resetToken: number
  autoRotate: boolean
}) {
  const controls = useRef<any>(null)
  return (
    <>
      <SceneLights sunPosition={[-8, 4, 4]} />
      <Starfield count={quality === 'high' ? 10000 : quality === 'balanced' ? 6800 : 3300} />
      <NebulaField intensity={0.8} />
      <ExoStar temperature={planet?.starTempK ?? null} />
      <group position={[0.65, 0, 0]}>
        <ExoplanetBody planet={planet} radius={2.15} />
        <group rotation={[1.1, 0, 0.1]}>
          <OrbitLine radius={3.45} color="#4fa6d8" opacity={0.2} detail={160} />
        </group>
        <PlanetLabel
          name={planet?.name?.toUpperCase() || 'EXOPLANET'}
          meta={planet ? `${planet.host} HOST STAR` : 'NASA ARCHIVE'}
          position={[0, 2.55, 0]}
        />
      </group>
      <FocusCamera resetToken={resetToken} controlsRef={controls} autoRotate={autoRotate} targetX={0.65} />
    </>
  )
}

function DeepFieldScene({
  quality,
  object,
  resetToken,
  autoRotate,
}: {
  quality: Quality
  object: DeepSpaceObject | null
  resetToken: number
  autoRotate: boolean
}) {
  const controls = useRef<any>(null)
  return (
    <>
      <Starfield count={quality === 'high' ? 8500 : quality === 'balanced' ? 5500 : 2800} dim />
      <NebulaField intensity={1.15} />
      <DeepFieldPlane image={object?.image ?? 'images/pillars.jpg'} />
      <ambientLight intensity={0.3} />
      <FocusCamera resetToken={resetToken} controlsRef={controls} autoRotate={autoRotate && false} targetX={0} />
    </>
  )
}

function QuietSpace({
  quality,
  image,
  resetToken,
}: {
  quality: Quality
  image?: string
  resetToken: number
}) {
  const controls = useRef<any>(null)
  return (
    <>
      <Starfield count={quality === 'high' ? 7000 : quality === 'balanced' ? 4800 : 2500} dim />
      <NebulaField intensity={0.55} />
      {image && <DeepFieldPlane image={image} />}
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping
        enablePan={false}
        minDistance={4}
        maxDistance={18}
        target={[0, 0, 0]}
      />
      <ResetCamera resetToken={resetToken} controlsRef={controls} />
    </>
  )
}

function ResetCamera({
  resetToken,
  controlsRef,
}: {
  resetToken: number
  controlsRef: React.RefObject<any>
}) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    if (!controlsRef.current) return
    camera.position.set(0, 0, 9)
    controlsRef.current.target.set(0, 0, 0)
    controlsRef.current.update()
  }, [resetToken, camera, controlsRef])
  return null
}

function Effects({ quality }: { quality: Quality }) {
  if (quality === 'low') return null
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom
        intensity={quality === 'high' ? 0.85 : 0.6}
        luminanceThreshold={0.32}
        luminanceSmoothing={0.55}
        mipmapBlur
      />
    </EffectComposer>
  )
}

export function SpaceCanvas({
  section,
  selectedPlanet,
  focusPlanet,
  selectedExoplanet,
  selectedDeepObject,
  earthLayers,
  scaleMode,
  quality,
  reducedMotion,
  resetToken,
  autoRotate,
  onSelectPlanet,
}: SpaceCanvasProps) {
  const dpr: [number, number] =
    quality === 'high' ? [1, 1.75] : quality === 'balanced' ? [1, 1.35] : [0.8, 1]
  const cameraPosition: [number, number, number] =
    section === 'solar'
      ? scaleMode === 'scientific'
        ? [0, 42, 86]
        : [0, 34, 57]
      : section === 'universe'
        ? [0.25, 0.15, 8.85]
        : [0.55, 0.15, 7.4]

  return (
    <div className={`space-canvas ${section !== 'universe' ? 'is-inner' : ''}`} aria-hidden="true">
      <Canvas
        dpr={dpr}
        camera={{ position: cameraPosition, fov: 42, near: 0.01, far: 260 }}
        gl={{
          antialias: quality !== 'low',
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
          depth: true,
        }}
        performance={{ min: 0.45 }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.02
        }}
      >
        <color attach="background" args={['#03040A']} />
        <Suspense fallback={null}>
          {section === 'universe' && (
            <HeroScene
              quality={quality}
              earthLayers={earthLayers}
              resetToken={resetToken}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
            />
          )}
          {section === 'solar' && (
            <SolarScene
              selectedPlanet={selectedPlanet}
              focusPlanet={focusPlanet}
              scaleMode={scaleMode}
              quality={quality}
              resetToken={resetToken}
              autoRotate={autoRotate}
              onSelectPlanet={onSelectPlanet}
            />
          )}
          {section === 'earth' && (
            <FocusScene
              planetId="earth"
              quality={quality}
              earthLayers={earthLayers}
              resetToken={resetToken}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
            />
          )}
          {section === 'mars' && (
            <FocusScene
              planetId="mars"
              quality={quality}
              earthLayers={earthLayers}
              resetToken={resetToken}
              autoRotate={autoRotate}
              reducedMotion={reducedMotion}
            />
          )}
          {section === 'exoplanets' && (
            <ExoplanetScene
              planet={selectedExoplanet}
              quality={quality}
              resetToken={resetToken}
              autoRotate={autoRotate}
            />
          )}
          {section === 'deep-space' && (
            <DeepFieldScene
              quality={quality}
              object={selectedDeepObject}
              resetToken={resetToken}
              autoRotate={autoRotate}
            />
          )}
          {(section === 'spacecraft' ||
            section === 'observatory' ||
            section === 'mission-control') && (
            <QuietSpace
              quality={quality}
              image={
                section === 'observatory'
                  ? 'images/m87.jpg'
                  : section === 'mission-control'
                    ? 'images/andromeda.jpg'
                    : undefined
              }
              resetToken={resetToken}
            />
          )}
          <Effects quality={quality} />
        </Suspense>
        <AdaptiveDpr pixelated={false} />
      </Canvas>
    </div>
  )
}
