import { Html, OrbitControls, useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import type { Planet } from '../types'
import { exoplanetColor } from '../lib/api'
import type { Exoplanet } from '../types'

const srgb = (texture: THREE.Texture) => {
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function makeRadialTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgba(255,255,255,1)')
  gradient.addColorStop(0.16, 'rgba(255,255,255,0.9)')
  gradient.addColorStop(0.4, 'rgba(255,255,255,0.25)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

interface StarfieldProps {
  count?: number
  radius?: number
  dim?: boolean
}

export function Starfield({ count = 9000, radius = 130, dim = false }: StarfieldProps) {
  const material = useRef<THREE.ShaderMaterial>(null)
  const geometry = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const sizes = new Float32Array(count)
    const phases = new Float32Array(count)
    const palette = ['#d9efff', '#ffffff', '#a9c8ff', '#ffe0b5', '#bda8ff']
    for (let i = 0; i < count; i += 1) {
      const r = radius * (0.55 + Math.random() * 0.45)
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.cos(phi)
      positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta)
      const color = new THREE.Color(palette[Math.floor(Math.random() * palette.length)])
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
      sizes[i] = Math.random() < 0.965 ? 0.4 + Math.random() * 1.4 : 2 + Math.random() * 2.4
      phases[i] = Math.random() * Math.PI * 2
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
    return geo
  }, [count, radius])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexColors
        uniforms={{
          uTime: { value: 0 },
          uOpacity: { value: dim ? 0.55 : 0.9 },
        }}
        vertexShader={`
          attribute float aSize;
          attribute float aPhase;
          uniform float uTime;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            vColor = color;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * (260.0 / max(1.0, -mv.z));
            gl_Position = projectionMatrix * mv;
            vAlpha = 0.58 + 0.42 * sin(uTime * 0.7 + aPhase);
          }
        `}
        fragmentShader={`
          uniform float uOpacity;
          varying vec3 vColor;
          varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float glow = smoothstep(0.5, 0.02, d);
            gl_FragColor = vec4(vColor, glow * vAlpha * uOpacity);
          }
        `}
      />
    </points>
  )
}

interface NebulaFieldProps {
  intensity?: number
  violet?: boolean
}

export function NebulaField({ intensity = 1, violet = true }: NebulaFieldProps) {
  const texture = useMemo(() => makeRadialTexture(), [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group>
      <sprite position={[-25, 9, -52]} scale={[48, 30, 1]}>
        <spriteMaterial
          map={texture}
          color={violet ? '#5b35a8' : '#214f89'}
          transparent
          opacity={0.18 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <sprite position={[16, -12, -46]} scale={[38, 24, 1]}>
        <spriteMaterial
          map={texture}
          color="#0c5d80"
          transparent
          opacity={0.12 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <sprite position={[2, 18, -68]} scale={[52, 30, 1]}>
        <spriteMaterial
          map={texture}
          color="#263d8f"
          transparent
          opacity={0.13 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <sprite position={[30, 5, -30]} scale={[20, 15, 1]}>
        <spriteMaterial
          map={texture}
          color="#6b3a98"
          transparent
          opacity={0.09 * intensity}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  )
}

export function OrbitLine({
  radius,
  color = '#4bb8e8',
  opacity = 0.18,
  detail = 180,
  tilt = 0,
  dash = false,
}: {
  radius: number
  color?: string
  opacity?: number
  detail?: number
  tilt?: number
  dash?: boolean
}) {
  const positions = useMemo(() => {
    const values = new Float32Array((detail + 1) * 3)
    for (let i = 0; i <= detail; i += 1) {
      const angle = (i / detail) * Math.PI * 2
      values[i * 3] = Math.cos(angle) * radius
      values[i * 3 + 1] = 0
      values[i * 3 + 2] = Math.sin(angle) * radius
    }
    return values
  }, [detail, radius])

  return (
    <group rotation={[0, 0, tilt]}>
      <line>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={color}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </line>
    </group>
  )
}

function Atmosphere({
  radius,
  color,
  strength = 0.55,
}: {
  radius: number
  color: string
  strength?: number
}) {
  return (
    <mesh scale={1.045}>
      <sphereGeometry args={[radius, 48, 48]} />
      <shaderMaterial
        transparent
        side={THREE.BackSide}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        uniforms={{ uColor: { value: new THREE.Color(color) }, uStrength: { value: strength } }}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vWorld;
          void main() {
            vNormal = normalize(mat3(modelMatrix) * normal);
            vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
          }
        `}
        fragmentShader={`
          uniform vec3 uColor;
          uniform float uStrength;
          varying vec3 vNormal;
          varying vec3 vWorld;
          void main() {
            vec3 viewDir = normalize(cameraPosition - vWorld);
            float rim = pow(1.0 - abs(dot(vNormal, viewDir)), 2.8);
            gl_FragColor = vec4(uColor, rim * uStrength);
          }
        `}
      />
    </mesh>
  )
}

export function PlanetBody({
  planet,
  radius,
  position = [0, 0, 0],
  rotationSpeed = 0.035,
  selected = false,
  onSelect,
  onHover,
  quality = 'balanced',
}: {
  planet: Planet
  radius: number
  position?: [number, number, number]
  rotationSpeed?: number
  selected?: boolean
  onSelect?: (id: string) => void
  onHover?: (id: string | null) => void
  quality?: 'high' | 'balanced' | 'low'
}) {
  const map = useTexture(planet.texture)
  const ringMap = useTexture(planet.ring?.texture ?? '/textures/saturn_ring.png')
  const sphere = useRef<THREE.Mesh>(null)
  const ring = useRef<THREE.Mesh>(null)
  const segments = quality === 'high' ? 64 : quality === 'balanced' ? 48 : 32

  useEffect(() => {
    srgb(map)
    srgb(ringMap)
  }, [map, ringMap])

  const ringGeometry = useMemo(() => {
    if (!planet.ring) return null
    const inner = radius * planet.ring.inner
    const outer = radius * planet.ring.outer
    const geo = new THREE.RingGeometry(inner, outer, 160, 2)
    const positionAttr = geo.attributes.position
    const uv = geo.attributes.uv
    const vector = new THREE.Vector3()
    for (let i = 0; i < positionAttr.count; i += 1) {
      vector.fromBufferAttribute(positionAttr, i)
      const normalized = (vector.length() - inner) / Math.max(outer - inner, 0.0001)
      uv.setXY(i, normalized, 0.5)
    }
    return geo
  }, [planet.ring, radius])

  useEffect(() => () => ringGeometry?.dispose(), [ringGeometry])

  useFrame((_, delta) => {
    if (sphere.current) sphere.current.rotation.y += delta * rotationSpeed
    if (ring.current) ring.current.rotation.z += delta * 0.002
  })

  return (
    <group position={position}>
      <mesh
        ref={sphere}
        rotation={[0, 0, planet.tilt]}
        onClick={(event) => {
          event.stopPropagation()
          onSelect?.(planet.id)
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          onHover?.(planet.id)
          if (onSelect) document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          onHover?.(null)
          if (onSelect) document.body.style.cursor = 'default'
        }}
      >
        <sphereGeometry args={[radius, segments, segments]} />
        <meshStandardMaterial
          map={map}
          roughness={planet.kind === 'star' ? 0.8 : 0.84}
          metalness={planet.kind === 'star' ? 0 : 0.02}
          emissive={planet.kind === 'star' ? new THREE.Color(planet.color) : new THREE.Color('#000000')}
          emissiveIntensity={planet.kind === 'star' ? 0.7 : 0}
        />
      </mesh>
      {selected && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[radius * 1.32, radius * 1.345, 96]} />
          <meshBasicMaterial
            color={planet.accent}
            transparent
            opacity={0.7}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      )}
      {planet.ring && ringGeometry && (
        <mesh ref={ring} geometry={ringGeometry} rotation={[Math.PI / 2.1, 0, 0.16]}>
          <meshBasicMaterial
            map={ringMap}
            side={THREE.DoubleSide}
            transparent
            opacity={0.86}
            depthWrite={false}
            color="#f4e3bd"
          />
        </mesh>
      )}
      {planet.kind === 'planet' && <Atmosphere radius={radius} color={planet.accent} />}
    </group>
  )
}

export function EarthBody({
  radius = 2.15,
  position = [0, 0, 0],
  clouds = true,
  night = true,
  autoRotate = true,
  quality = 'balanced',
}: {
  radius?: number
  position?: [number, number, number]
  clouds?: boolean
  night?: boolean
  autoRotate?: boolean
  quality?: 'high' | 'balanced' | 'low'
}) {
  const [dayMap, nightMap, cloudMap] = useTexture([
    '/textures/earth_daymap.jpg',
    '/textures/earth_nightmap.jpg',
    '/textures/earth_clouds.jpg',
  ])
  const earth = useRef<THREE.Mesh>(null)
  const cloudMesh = useRef<THREE.Mesh>(null)
  const segments = quality === 'high' ? 96 : quality === 'balanced' ? 72 : 48

  useEffect(() => {
    srgb(dayMap)
    srgb(nightMap)
    srgb(cloudMap)
  }, [dayMap, nightMap, cloudMap])

  const uniforms = useMemo(
    () => ({
      uDay: { value: dayMap },
      uNight: { value: nightMap },
      uNightOn: { value: night ? 1 : 0.15 },
      uSun: { value: new THREE.Vector3(-0.72, 0.35, 0.6).normalize() },
    }),
    [dayMap, nightMap, night],
  )

  useFrame((_, delta) => {
    if (earth.current && autoRotate) earth.current.rotation.y += delta * 0.026
    if (cloudMesh.current && autoRotate) cloudMesh.current.rotation.y += delta * 0.033
  })

  return (
    <group position={position}>
      <mesh ref={earth} rotation={[0, -1.85, 0.41]}>
        <sphereGeometry args={[radius, segments, segments]} />
        <shaderMaterial
          uniforms={uniforms}
          vertexShader={`
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vWorld;
            void main() {
              vUv = uv;
              vNormal = normalize(mat3(modelMatrix) * normal);
              vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
            }
          `}
          fragmentShader={`
            uniform sampler2D uDay;
            uniform sampler2D uNight;
            uniform float uNightOn;
            uniform vec3 uSun;
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vWorld;
            void main() {
              vec3 normal = normalize(vNormal);
              float sunDot = dot(normal, normalize(uSun));
              float daylight = smoothstep(-0.18, 0.3, sunDot);
              vec3 day = texture2D(uDay, vUv).rgb;
              vec3 night = texture2D(uNight, vUv).rgb;
              day *= 0.32 + max(sunDot, 0.0) * 1.25;
              night *= uNightOn * 1.9;
              vec3 viewDir = normalize(cameraPosition - vWorld);
              float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 2.0);
              vec3 color = mix(night, day, daylight) + vec3(0.08, 0.34, 0.6) * rim * 0.35;
              gl_FragColor = vec4(color, 1.0);
            }
          `}
        />
      </mesh>
      {clouds && (
        <mesh ref={cloudMesh} scale={1.006} rotation={[0, -1.2, 0.41]}>
          <sphereGeometry args={[radius, segments, segments]} />
          <meshBasicMaterial
            map={cloudMap}
            transparent
            opacity={0.34}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
      <mesh scale={1.045}>
        <sphereGeometry args={[radius, 64, 64]} />
        <shaderMaterial
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={{ uColor: { value: new THREE.Color('#54b6ff') } }}
          vertexShader={`
            varying vec3 vNormal;
            varying vec3 vWorld;
            void main() {
              vNormal = normalize(mat3(modelMatrix) * normal);
              vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            varying vec3 vNormal;
            varying vec3 vWorld;
            void main() {
              vec3 viewDir = normalize(cameraPosition - vWorld);
              float rim = pow(1.0 - abs(dot(vNormal, viewDir)), 2.3);
              gl_FragColor = vec4(uColor, rim * 0.9);
            }
          `}
        />
      </mesh>
    </group>
  )
}

export function Sun({
  radius = 2.2,
  position = [0, 0, 0],
  quality = 'balanced',
}: {
  radius?: number
  position?: [number, number, number]
  quality?: 'high' | 'balanced' | 'low'
}) {
  const map = useTexture('/textures/sun.jpg')
  const sun = useRef<THREE.Mesh>(null)
  const texture = useMemo(() => makeRadialTexture(), [])
  useEffect(() => {
    srgb(map)
  }, [map])
  useEffect(() => () => texture.dispose(), [texture])
  useFrame((_, delta) => {
    if (sun.current) sun.current.rotation.y += delta * 0.015
  })
  return (
    <group position={position}>
      <mesh ref={sun}>
        <sphereGeometry args={[radius, quality === 'low' ? 32 : 64, quality === 'low' ? 32 : 64]} />
        <meshBasicMaterial map={map} color="#ffcf8f" toneMapped={false} />
      </mesh>
      <sprite scale={[radius * 6.8, radius * 6.8, 1]}>
        <spriteMaterial
          map={texture}
          color="#ff9d42"
          transparent
          opacity={0.5}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <sprite scale={[radius * 3.7, radius * 3.7, 1]}>
        <spriteMaterial
          map={texture}
          color="#fff2c9"
          transparent
          opacity={0.65}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
      <pointLight color="#ffe1ae" intensity={radius * 5.2} distance={100} decay={1.25} />
    </group>
  )
}

export function MoonBody({
  radius = 0.1,
  position,
  color = '#cfc8be',
  mapPath = '/textures/moon.jpg',
}: {
  radius?: number
  position?: [number, number, number]
  color?: string
  mapPath?: string
}) {
  const map = useTexture(mapPath)
  const moon = useRef<THREE.Mesh>(null)
  useEffect(() => {
    srgb(map)
  }, [map])
  useFrame((_, delta) => {
    if (moon.current) moon.current.rotation.y += delta * 0.05
  })
  return (
    <mesh ref={moon} position={position} scale={radius}>
      <sphereGeometry args={[1, 28, 28]} />
      <meshStandardMaterial map={map} color={color} roughness={1} />
    </mesh>
  )
}

export function ExoplanetBody({
  planet,
  radius = 2.15,
  position = [0, 0, 0],
}: {
  planet: Exoplanet | null
  radius?: number
  position?: [number, number, number]
}) {
  const color = exoplanetColor(planet?.equilibriumTempK ?? null, planet?.radiusEarth ?? null)
  const material = useRef<THREE.ShaderMaterial>(null)
  const mesh = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(color) },
      uTime: { value: 0 },
      uBands: { value: planet && planet.radiusEarth && planet.radiusEarth > 4 ? 1 : 0.3 },
    }),
    [color, planet],
  )

  useFrame((state, delta) => {
    if (material.current) material.current.uniforms.uTime.value = state.clock.elapsedTime
    if (mesh.current) mesh.current.rotation.y += delta * 0.03
  })

  return (
    <group position={position}>
      <mesh ref={mesh} rotation={[0.16, 0, -0.1]}>
        <sphereGeometry args={[radius, 96, 96]} />
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={`
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vWorld;
            void main() {
              vUv = uv;
              vNormal = normalize(mat3(modelMatrix) * normal);
              vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
            }
          `}
          fragmentShader={`
            uniform vec3 uColor;
            uniform float uTime;
            uniform float uBands;
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vWorld;
            float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
            float noise(vec2 p) {
              vec2 i = floor(p); vec2 f = fract(p);
              vec2 u = f * f * (3.0 - 2.0 * f);
              return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
                         mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
            }
            float fbm(vec2 p) {
              float v = 0.0; float a = 0.55;
              for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
              return v;
            }
            void main() {
              vec2 flow = vUv * vec2(7.0, 20.0);
              flow.x += uTime * 0.012;
              float clouds = fbm(flow + fbm(vUv * 5.0));
              float bands = sin(vUv.y * 42.0 + clouds * 6.0) * 0.5 + 0.5;
              float texture = mix(0.35 + clouds * 0.9, bands, uBands * 0.7);
              vec3 color = mix(uColor * 0.32, uColor * 1.45, texture);
              float light = dot(normalize(vNormal), normalize(vec3(-0.45, 0.55, 0.75))) * 0.7 + 0.3;
              vec3 viewDir = normalize(cameraPosition - vWorld);
              float rim = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.8);
              color = color * light + vec3(0.22, 0.55, 1.0) * rim * 0.8;
              gl_FragColor = vec4(color, 1.0);
            }
          `}
        />
      </mesh>
      <mesh scale={1.06}>
        <sphereGeometry args={[radius, 48, 48]} />
        <shaderMaterial
          transparent
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          uniforms={{ uColor: { value: new THREE.Color(color) } }}
          vertexShader={`
            varying vec3 vNormal; varying vec3 vWorld;
            void main() {
              vNormal = normalize(mat3(modelMatrix) * normal);
              vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
              gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
            }
          `}
          fragmentShader={`
            uniform vec3 uColor; varying vec3 vNormal; varying vec3 vWorld;
            void main() {
              vec3 viewDir = normalize(cameraPosition - vWorld);
              float rim = pow(1.0 - abs(dot(vNormal, viewDir)), 2.5);
              gl_FragColor = vec4(uColor, rim * 0.7);
            }
          `}
        />
      </mesh>
    </group>
  )
}

export function PlanetLabel({
  name,
  meta,
  position,
  active,
  onClick,
}: {
  name: string
  meta?: string
  position: [number, number, number]
  active?: boolean
  onClick?: () => void
}) {
  return (
    <Html position={position} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
      <div className={`three-planet-label ${active ? 'is-active' : ''}`} onClick={onClick}>
        <span className="three-planet-dot" />
        <span className="three-planet-name">{name}</span>
        {meta && <span className="three-planet-meta">{meta}</span>}
      </div>
    </Html>
  )
}

export function SceneLights({ sunPosition = [-7, 4, 2] }: { sunPosition?: [number, number, number] }) {
  return (
    <>
      <ambientLight intensity={0.14} color="#8fb4ff" />
      <directionalLight position={sunPosition} intensity={2.35} color="#fff2dd" />
      <directionalLight position={[5, -3, -4]} intensity={0.2} color="#5b70ff" />
    </>
  )
}

export function DeepFieldPlane({ image }: { image: string | null }) {
  const texture = useTexture(
    image ? (image.startsWith('http') ? image : `/${image}`) : '/textures/earth_nightmap.jpg',
  )
  const { viewport } = useThree()
  useEffect(() => {
    if (texture) srgb(texture)
  }, [texture])
  if (!image) return null
  return (
    <mesh position={[0, 0, -18]} scale={[viewport.width * 1.8, viewport.height * 1.8, 1]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={texture} transparent opacity={0.28} depthWrite={false} />
    </mesh>
  )
}

export function ResetOrbitControls({
  resetToken,
  position,
  target,
  controlsRef,
}: {
  resetToken: number
  position: [number, number, number]
  target: [number, number, number]
  controlsRef: React.RefObject<any>
}) {
  const camera = useThree((state) => state.camera)
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return
    camera.position.set(...position)
    controls.target.set(...target)
    controls.update()
  }, [resetToken, camera, position, target, controlsRef])
  return null
}

export { OrbitControls }
