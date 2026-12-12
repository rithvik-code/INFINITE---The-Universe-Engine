import { useEffect, useMemo, useState } from 'react'
import { Intro } from './components/Intro'
import { Header } from './components/Header'
import { NavRail } from './components/NavRail'
import { StatusBar } from './components/StatusBar'
import { PlanetDock, MobileNavButton } from './components/PlanetDock'
import { Inspector } from './components/Inspector'
import { SearchOverlay } from './components/SearchOverlay'
import { SettingsPanel } from './components/SettingsPanel'
import { CompareModal } from './components/CompareModal'
import { ErrorBoundary } from './components/ErrorBoundary'
import { SpaceCanvas } from './scenes/SpaceCanvas'
import { HomeOverlay, SolarOverlay } from './sections/HomeOverlay'
import { ExoplanetsSection } from './sections/ExoplanetsSection'
import { EarthSection } from './sections/EarthSection'
import { MarsSection } from './sections/MarsSection'
import { SpacecraftSection } from './sections/SpacecraftSection'
import { DeepSpaceSection } from './sections/DeepSpaceSection'
import { ObservatorySection } from './sections/ObservatorySection'
import { MissionControlSection } from './sections/MissionControlSection'
import { PLANETS, planetById } from './data/solarSystem'
import { MISSIONS, SPACECRAFT } from './data/missions'
import {
  DEEP_SPACE,
  LOCAL_EXOPLANETS,
  MARS_PHOTOS,
  fetchEpicLatest,
  type EpicImage,
  formatValue,
  exoplanetColor,
} from './lib/api'
import { ambientAudio } from './lib/audio'
import { usePersistentState } from './hooks/usePersistentState'
import type {
  Exoplanet,
  Quality,
  SearchEntry,
  SectionId,
  UiMode,
} from './types'

const SECTION_KEYS: Record<string, SectionId> = {
  '1': 'universe',
  '2': 'solar',
  '3': 'exoplanets',
  '4': 'earth',
  '5': 'mars',
  '6': 'spacecraft',
  '7': 'deep-space',
  '8': 'observatory',
  '9': 'mission-control',
}

const defaultPlanet = planetById('earth')
const defaultExoplanet =
  LOCAL_EXOPLANETS.find(
    (planet) =>
      planet.radiusEarth !== null &&
      planet.radiusEarth > 0.7 &&
      planet.radiusEarth < 2.4 &&
      planet.equilibriumTempK !== null &&
      planet.equilibriumTempK > 180 &&
      planet.equilibriumTempK < 500,
  ) ??
  LOCAL_EXOPLANETS[0]

export function App() {
  const initialHash = typeof window !== 'undefined' ? window.location.hash.replace('#', '') : ''
  const [introDone, setIntroDone] = useState(false)
  const [section, setSection] = useState<SectionId>(() =>
    initialHash && ['universe', 'solar', 'exoplanets', 'earth', 'mars', 'spacecraft', 'deep-space', 'observatory', 'mission-control'].includes(initialHash)
      ? (initialHash as SectionId)
      : 'universe',
  )
  const [selectedPlanet, setSelectedPlanet] = useState('earth')
  const [solarFocus, setSolarFocus] = useState('overview')
  const [scaleMode, setScaleMode] = useState<'visual' | 'scientific'>('visual')
  const [resetToken, setResetToken] = useState(0)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [compareOpen, setCompareOpen] = useState(false)
  const [earthLayers, setEarthLayers] = useState({ clouds: true, night: true })
  const [exoplanets, setExoplanets] = useState<Exoplanet[]>(LOCAL_EXOPLANETS)
  const [selectedExoplanet, setSelectedExoplanet] = useState<Exoplanet | null>(defaultExoplanet)
  const [selectedDeep, setSelectedDeep] = useState(DEEP_SPACE[0])
  const [epic, setEpic] = useState<EpicImage | null>(null)
  const [missionFocus, setMissionFocus] = useState<string | undefined>()
  const [spacecraftFocus, setSpacecraftFocus] = useState<string | undefined>()
  const [frame, setFrame] = useState(318)
  const [history, setHistory] = usePersistentState<string[]>('infinite.search-history', [])

  const [uiMode, setUiMode] = usePersistentState<UiMode>('infinite.interface-mode', 'cinematic')
  const [quality, setQuality] = usePersistentState<Quality>('infinite.quality', 'auto')
  const [reducedMotion, setReducedMotion] = usePersistentState(
    'infinite.reduced-motion',
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [autoRotate, setAutoRotate] = usePersistentState('infinite.auto-rotate', true)
  const [soundOn, setSoundOn] = usePersistentState('infinite.sound', false)

  useEffect(() => {
    fetchEpicLatest().then(setEpic).catch(() => setEpic(null))
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace('#', '') as SectionId
      if (['universe', 'solar', 'exoplanets', 'earth', 'mars', 'spacecraft', 'deep-space', 'observatory', 'mission-control'].includes(next)) {
        setSection(next)
        setMobileNavOpen(false)
        setSearchOpen(false)
        setResetToken((token) => token + 1)
      }
    }
    if (!window.location.hash) window.history.replaceState(null, '', '#universe')
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => setFrame((value) => (value + 1) % 10000), 800)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (soundOn) void ambientAudio.start()
    else ambientAudio.stop()
  }, [soundOn])

  const effectiveQuality: 'high' | 'balanced' | 'low' = useMemo(() => {
    if (uiMode === 'performance') return 'low'
    if (quality === 'auto') {
      const cores = navigator.hardwareConcurrency ?? 8
      const ratio = window.devicePixelRatio || 1
      if (cores <= 4 || ratio > 2.5) return 'low'
      return cores <= 8 ? 'balanced' : 'high'
    }
    if (quality === 'high') return 'high'
    if (quality === 'low') return 'low'
    return 'balanced'
  }, [quality, uiMode])

  const navigate = (next: SectionId) => {
    setSection(next)
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`)
    }
    setMobileNavOpen(false)
    setSearchOpen(false)
    setSettingsOpen(false)
    setResetToken((token) => token + 1)
    if (next === 'earth') setSelectedPlanet('earth')
    if (next === 'mars') setSelectedPlanet('mars')
    if (next === 'solar') setSolarFocus('overview')
  }

  const openPlanet = (id: string) => {
    setSelectedPlanet(id)
    if (id === 'earth') navigate('earth')
    else if (id === 'mars') navigate('mars')
    else {
      navigate('solar')
      setSolarFocus(id)
    }
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable
      if (event.key === 'Escape') {
        setSearchOpen(false)
        setSettingsOpen(false)
        setCompareOpen(false)
        setMobileNavOpen(false)
        return
      }
      if ((event.key === '/' || (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))) && !typing) {
        event.preventDefault()
        setSearchOpen(true)
        return
      }
      if (typing) return
      if (SECTION_KEYS[event.key]) navigate(SECTION_KEYS[event.key])
      if (event.key.toLowerCase() === 'r') setResetToken((token) => token + 1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const searchEntries: SearchEntry[] = useMemo(() => {
    const planets: SearchEntry[] = PLANETS.map((planet) => ({
      id: `planet-${planet.id}`,
      name: planet.name,
      category: 'Planet',
      subtitle: `${planet.subtitle} · ${planet.distanceAU.toFixed(2)} AU`,
      section: planet.id === 'earth' ? 'earth' : planet.id === 'mars' ? 'mars' : 'solar',
      planetId: planet.id,
    }))
    const moons: SearchEntry[] = PLANETS.flatMap((planet) =>
      planet.moons.map((moon) => ({
        id: `moon-${moon.name}`,
        name: moon.name,
        category: 'Moon',
        subtitle: `Moon of ${planet.name} · ${moon.radiusKm.toLocaleString()} km radius`,
        section: 'solar',
        planetId: planet.id,
      })),
    )
    const exos: SearchEntry[] = exoplanets.slice(0, 180).map((planet) => ({
      id: `exo-${planet.name}`,
      name: planet.name,
      category: 'Exoplanet',
      subtitle: `${planet.host} · ${formatValue(planet.radiusEarth, 'R⊕')}`,
      section: 'exoplanets',
      exoplanet: planet,
    }))
    const missions: SearchEntry[] = MISSIONS.map((mission) => ({
      id: `mission-${mission.id}`,
      name: mission.name,
      category: 'Mission',
      subtitle: `${mission.status} · ${mission.destination}`,
      section: 'mission-control',
      missionId: mission.id,
    }))
    const spacecraft: SearchEntry[] = SPACECRAFT.map((model) => ({
      id: `spacecraft-${model.id}`,
      name: model.name,
      category: 'Spacecraft',
      subtitle: `${model.type} · official NASA model`,
      section: 'spacecraft',
      spacecraftId: model.id,
    }))
    const deep: SearchEntry[] = DEEP_SPACE.map((object) => ({
      id: `deep-${object.id}`,
      name: object.title,
      category: 'Deep Space',
      subtitle: `${object.category} · ${object.date}`,
      section: 'deep-space',
      objectId: object.id,
    }))
    return [...planets, ...moons, ...exos, ...missions, ...spacecraft, ...deep]
  }, [exoplanets])

  const selectSearchEntry = (entry: SearchEntry) => {
    if (entry.planetId) {
      setSelectedPlanet(entry.planetId)
      setSolarFocus(entry.planetId)
    }
    if (entry.exoplanet) setSelectedExoplanet(entry.exoplanet)
    if (entry.objectId) {
      const object = DEEP_SPACE.find((item) => item.id === entry.objectId)
      if (object) setSelectedDeep(object)
    }
    if (entry.missionId) setMissionFocus(entry.missionId)
    if (entry.spacecraftId) setSpacecraftFocus(entry.spacecraftId)
    navigate(entry.section)
  }

  const addHistory = (term: string) => {
    if (!term) return
    setHistory((current) => [term, ...current.filter((item) => item !== term)].slice(0, 6))
  }

  const toggleEarthLayer = (layer: 'clouds' | 'night') => {
    setEarthLayers((current) => ({ ...current, [layer]: !current[layer] }))
  }

  const resetPreferences = () => {
    setUiMode('cinematic')
    setQuality('auto')
    setReducedMotion(false)
    setAutoRotate(true)
    setSoundOn(false)
    setScaleMode('visual')
  }

  const showInspector = ['universe', 'solar', 'earth', 'mars'].includes(section)
  const showDock = section === 'universe' || section === 'solar'
  const activePlanet = planetById(selectedPlanet)

  return (
    <div
      className={`app mode-${uiMode} quality-${effectiveQuality} ${reducedMotion ? 'reduce-motion' : ''} ${collapsed ? 'rail-collapsed' : ''} section-${section}`}
    >
      <Intro onDone={() => setIntroDone(true)} />

      <ErrorBoundary
        fallback={
          <div className="canvas-fallback">
            <span className="mono">3D ENGINE OFFLINE</span>
            <p>WebGL could not start. All data sections remain accessible.</p>
          </div>
        }
      >
        <SpaceCanvas
          section={section}
          selectedPlanet={selectedPlanet}
          focusPlanet={solarFocus}
          selectedExoplanet={selectedExoplanet}
          selectedDeepObject={selectedDeep}
          earthLayers={earthLayers}
          scaleMode={scaleMode}
          quality={effectiveQuality}
          reducedMotion={reducedMotion}
          resetToken={resetToken}
          autoRotate={autoRotate}
          onSelectPlanet={(id) => {
            setSelectedPlanet(id)
            setSolarFocus(id)
          }}
        />
      </ErrorBoundary>
      <div className="space-vignette" aria-hidden="true" />
      <div className="space-scanlines" aria-hidden="true" />

      <Header
        onSearch={() => setSearchOpen(true)}
        onSettings={() => setSettingsOpen(true)}
        soundOn={soundOn}
        onToggleSound={() => setSoundOn(!soundOn)}
        mode={uiMode}
      />

      <NavRail
        active={section}
        onNavigate={navigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((value) => !value)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <MobileNavButton onClick={() => setMobileNavOpen(true)} />

      <main className={`section-layer section-layer-${section} ${introDone ? 'is-ready' : ''}`}>
        {section === 'universe' && (
          <HomeOverlay
            onNavigate={navigate}
            onSearch={() => setSearchOpen(true)}
            scaleMode={scaleMode}
            onScaleMode={setScaleMode}
          />
        )}
        {section === 'solar' && (
          <SolarOverlay
            selected={selectedPlanet}
            onReset={() => {
              setSolarFocus('overview')
              setResetToken((token) => token + 1)
            }}
            autoRotate={autoRotate}
            onToggleAutoRotate={() => setAutoRotate(!autoRotate)}
            scaleMode={scaleMode}
            onScaleMode={setScaleMode}
            onCompare={() => setCompareOpen(true)}
          />
        )}
        {section === 'exoplanets' && (
          <ExoplanetsSection
            planets={exoplanets}
            onPlanets={setExoplanets}
            selected={selectedExoplanet}
            onSelect={setSelectedExoplanet}
          />
        )}
        {section === 'earth' && (
          <EarthSection
            epic={epic}
            earthLayers={earthLayers}
            onToggleEarthLayer={toggleEarthLayer}
            onOpenObservatory={() => navigate('observatory')}
          />
        )}
        {section === 'mars' && <MarsSection photos={MARS_PHOTOS} />}
        {section === 'spacecraft' && (
          <SpacecraftSection quality={effectiveQuality} initialModelId={spacecraftFocus} />
        )}
        {section === 'deep-space' && (
          <DeepSpaceSection
            objects={DEEP_SPACE}
            selected={selectedDeep}
            onSelect={setSelectedDeep}
          />
        )}
        {section === 'observatory' && <ObservatorySection />}
        {section === 'mission-control' && (
          <MissionControlSection initialMissionId={missionFocus} />
        )}
      </main>

      {showInspector && (
        <Inspector
          section={section}
          planet={activePlanet}
          onNavigate={navigate}
          onOpenPlanet={openPlanet}
          onCompare={() => setCompareOpen(true)}
          onOpenRovers={() => navigate('mars')}
          epic={epic}
          earthLayers={earthLayers}
          onToggleEarthLayer={toggleEarthLayer}
          scaleMode={scaleMode}
          onScaleMode={setScaleMode}
        />
      )}

      {showDock && (
        <PlanetDock
          selected={selectedPlanet}
          onSelect={(id) => {
            setSelectedPlanet(id)
            if (section !== 'solar') navigate('solar')
            setSolarFocus(id)
          }}
        />
      )}

      <StatusBar section={section} frame={frame} />

      <SearchOverlay
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        entries={searchEntries}
        onSelect={selectSearchEntry}
        history={history}
        onAddHistory={addHistory}
        onClearHistory={() => setHistory([])}
      />

      <SettingsPanel
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        mode={uiMode}
        onMode={setUiMode}
        quality={quality}
        onQuality={setQuality}
        reducedMotion={reducedMotion}
        onReducedMotion={setReducedMotion}
        autoRotate={autoRotate}
        onAutoRotate={setAutoRotate}
        soundOn={soundOn}
        onSound={setSoundOn}
        onReset={resetPreferences}
      />

      <CompareModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        initial={selectedPlanet}
      />
    </div>
  )
}

// Kept local to avoid importing Three.js colour objects into the UI bundle.
void exoplanetColor
