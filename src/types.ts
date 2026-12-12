export type SectionId =
  | 'universe'
  | 'solar'
  | 'exoplanets'
  | 'earth'
  | 'mars'
  | 'spacecraft'
  | 'deep-space'
  | 'observatory'
  | 'mission-control'

export type UiMode = 'cinematic' | 'scientific' | 'performance'
export type Quality = 'auto' | 'high' | 'balanced' | 'low'

export interface Moon {
  name: string
  radiusKm: number
  orbitalPeriodDays: number
  note: string
}

export interface Planet {
  id: string
  name: string
  kind: 'star' | 'planet' | 'dwarf'
  subtitle: string
  radiusKm: number
  massKg: number
  massEarth: number
  gravity: number
  orbitalPeriodDays: number
  rotationPeriodHours: number
  avgTempC: number
  distanceAU: number
  distanceKm: number
  composition: string
  atmosphere: string
  description: string
  fact: string
  color: string
  accent: string
  texture: string
  ring?: { texture: string; inner: number; outer: number }
  moons: Moon[]
  orbitRadius: number
  angle: number
  visualRadius: number
  tilt: number
  facts: { label: string; value: string }[]
}

export interface Exoplanet {
  name: string
  host: string
  orbitalPeriodDays: number | null
  radiusEarth: number | null
  massEarth: number | null
  equilibriumTempK: number | null
  discoveryYear: number | null
  discoveryMethod: string
  distanceParsecs: number | null
  starTempK: number | null
  starRadiusSun: number | null
  starMassSun: number | null
  semiMajorAxisAU: number | null
  eccentricity: number | null
  insolationEarth: number | null
}

export interface DeepSpaceObject {
  id: string
  title: string
  category: string
  image: string
  description: string
  sourceDescription: string
  date: string
  center: string
  nasaId: string
  source: string
  bytes: number
  mediaKind?: string
}

export interface MarsPhoto {
  id: string
  title: string
  rover: 'Curiosity' | 'Perseverance'
  image: string
  description: string
  date: string
  center: string
  nasaId: string
  source: string
  bytes: number
}

export interface Mission {
  id: string
  name: string
  agency: string
  status: 'Active' | 'Completed' | 'Planned'
  destination: string
  launch: string
  description: string
  objectives: string[]
  image: string
  imageCredit: string
  source: string
  timeline: { date: string; event: string }[]
}

export interface SpacecraftModel {
  id: string
  name: string
  type: string
  model: string
  mission: string
  launched: string
  description: string
  credit: string
  source: string
  stats: { label: string; value: string }[]
}

export interface ApodEntry {
  date: string
  title: string
  explanation: string
  url: string
  hdurl?: string
  media_type: string
  credit?: string
  copyright?: string
  alt?: string
  permalink?: string
}

export interface SearchEntry {
  id: string
  name: string
  category: string
  subtitle: string
  section: SectionId
  planetId?: string
  exoplanet?: Exoplanet
  objectId?: string
  missionId?: string
  spacecraftId?: string
}
