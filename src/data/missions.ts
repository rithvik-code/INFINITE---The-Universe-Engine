import type { Mission, SpacecraftModel } from '../types'

export const MISSIONS: Mission[] = [
  {
    id: 'hubble',
    name: 'Hubble Space Telescope',
    agency: 'NASA / ESA',
    status: 'Active',
    destination: 'Low Earth orbit',
    launch: '1990-04-24',
    description:
      'Hubble observes the universe in visible, ultraviolet and near-infrared light from above Earth’s atmosphere. Its data have shaped modern astronomy.',
    objectives: [
      'Measure the expansion rate of the universe',
      'Observe the formation and evolution of galaxies',
      'Study star birth, death and exoplanet atmospheres',
    ],
    image: 'images/pillars.jpg',
    imageCredit: 'NASA, ESA, CSA, STScI',
    source: 'https://science.nasa.gov/mission/hubble/',
    timeline: [
      { date: '1990-04-24', event: 'Launched aboard Space Shuttle Discovery.' },
      { date: '1993-12', event: 'First servicing mission corrected the primary mirror.' },
      { date: '1995-11', event: 'Pillars of Creation image released.' },
      { date: '2020-04-24', event: 'Thirty years of science operations.' },
    ],
  },
  {
    id: 'jwst',
    name: 'James Webb Space Telescope',
    agency: 'NASA / ESA / CSA',
    status: 'Active',
    destination: 'Sun–Earth L2',
    launch: '2021-12-25',
    description:
      'Webb is the largest infrared space telescope ever launched. It studies the early universe, galaxy evolution, star formation and exoplanet atmospheres.',
    objectives: [
      'Observe the first galaxies after the Big Bang',
      'Analyse exoplanet atmospheres',
      'Study star and planet formation in dust clouds',
    ],
    image: 'images/carina-cliffs.jpg',
    imageCredit: 'NASA, ESA, CSA, STScI',
    source: 'https://science.nasa.gov/mission/webb/',
    timeline: [
      { date: '2021-12-25', event: 'Launched from French Guiana.' },
      { date: '2022-01-24', event: 'Reached its orbit around Sun–Earth L2.' },
      { date: '2022-07-12', event: 'First full-colour images released.' },
    ],
  },
  {
    id: 'perseverance',
    name: 'Perseverance Rover',
    agency: 'NASA / JPL-Caltech',
    status: 'Active',
    destination: 'Jezero Crater, Mars',
    launch: '2020-07-30',
    description:
      'Perseverance explores an ancient river delta, collects rock cores for future return and tests technology for human exploration.',
    objectives: [
      'Seek signs of ancient microbial life',
      'Collect and cache rock and regolith samples',
      'Test oxygen production and helicopter flight on Mars',
    ],
    image: 'images/jezero-crater.jpg',
    imageCredit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
    timeline: [
      { date: '2020-07-30', event: 'Launched from Cape Canaveral.' },
      { date: '2021-02-18', event: 'Landed in Jezero Crater.' },
      { date: '2021-04-19', event: 'Ingenuity performed the first powered flight on another world.' },
      { date: '2021-09', event: 'First rock sample collected.' },
    ],
  },
  {
    id: 'curiosity',
    name: 'Curiosity Rover',
    agency: 'NASA / JPL-Caltech',
    status: 'Active',
    destination: 'Gale Crater, Mars',
    launch: '2011-11-26',
    description:
      'Curiosity studies whether ancient Mars had environments capable of supporting microbial life. It carries a laboratory for analysing rocks and soil.',
    objectives: [
      'Assess past habitability of Gale Crater',
      'Study the role of water and atmospheric evolution',
      'Characterise radiation and surface conditions',
    ],
    image: 'images/curiosity-selfie.jpg',
    imageCredit: 'NASA/JPL-Caltech/MSSS',
    source: 'https://science.nasa.gov/mission/msl-curiosity/',
    timeline: [
      { date: '2011-11-26', event: 'Launched from Cape Canaveral.' },
      { date: '2012-08-06', event: 'Landed in Gale Crater.' },
      { date: '2013-03', event: 'Found evidence of an ancient freshwater lake.' },
      { date: '2015-01', event: 'Detected organic molecules in rock samples.' },
    ],
  },
  {
    id: 'voyager-1',
    name: 'Voyager 1',
    agency: 'NASA / JPL-Caltech',
    status: 'Active',
    destination: 'Interstellar space',
    launch: '1977-09-05',
    description:
      'Voyager 1 flew past Jupiter and Saturn, then crossed the heliopause. It is now the most distant human-made object and still returns data.',
    objectives: [
      'Explore the outer planets and their moons',
      'Study the heliosphere and interstellar space',
      'Carry the Golden Record as a record of Earth',
    ],
    image: 'images/whirlpool.jpg',
    imageCredit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/mission/voyager/',
    timeline: [
      { date: '1977-09-05', event: 'Launched from Cape Canaveral.' },
      { date: '1979-03-05', event: 'Jupiter flyby.' },
      { date: '1980-11-12', event: 'Saturn flyby.' },
      { date: '2012-08-25', event: 'Crossed the heliopause.' },
    ],
  },
  {
    id: 'juno',
    name: 'Juno',
    agency: 'NASA / JPL-Caltech',
    status: 'Active',
    destination: 'Jupiter',
    launch: '2011-08-05',
    description:
      'Juno studies Jupiter’s gravity, magnetic field, deep atmosphere and interior. Its polar orbit gives new views of the giant planet.',
    objectives: [
      'Map Jupiter’s gravity and magnetic fields',
      'Measure atmospheric water and ammonia',
      'Observe auroras and polar storms',
    ],
    image: 'images/andromeda.jpg',
    imageCredit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/mission/juno/',
    timeline: [
      { date: '2011-08-05', event: 'Launched from Cape Canaveral.' },
      { date: '2016-07-04', event: 'Entered Jupiter orbit.' },
      { date: '2021-06', event: 'Extended mission began.' },
    ],
  },
  {
    id: 'new-horizons',
    name: 'New Horizons',
    agency: 'NASA / JHUAPL',
    status: 'Active',
    destination: 'Kuiper Belt',
    launch: '2006-01-19',
    description:
      'New Horizons flew past Pluto in 2015 and later visited the Kuiper Belt object Arrokoth. It continues to study the distant solar system.',
    objectives: [
      'Characterise Pluto and its moons',
      'Study Kuiper Belt objects',
      'Measure the outer heliosphere',
    ],
    image: 'images/cassiopeia.jpg',
    imageCredit: 'NASA/JHUAPL/SwRI',
    source: 'https://science.nasa.gov/mission/new-horizons/',
    timeline: [
      { date: '2006-01-19', event: 'Launched from Cape Canaveral.' },
      { date: '2015-07-14', event: 'Pluto flyby.' },
      { date: '2019-01-01', event: 'Arrokoth flyby.' },
    ],
  },
  {
    id: 'cassini',
    name: 'Cassini–Huygens',
    agency: 'NASA / ESA / ASI',
    status: 'Completed',
    destination: 'Saturn system',
    launch: '1997-10-15',
    description:
      'Cassini orbited Saturn for 13 years. The Huygens probe landed on Titan, and Cassini ended its mission in Saturn’s atmosphere in 2017.',
    objectives: [
      'Study Saturn, its rings and magnetosphere',
      'Explore Titan and Enceladus',
      'Deliver the Huygens probe to Titan',
    ],
    image: 'images/globular.jpg',
    imageCredit: 'NASA/JPL-Caltech/SSI',
    source: 'https://science.nasa.gov/mission/cassini/',
    timeline: [
      { date: '1997-10-15', event: 'Launched from Cape Canaveral.' },
      { date: '2004-07-01', event: 'Entered Saturn orbit.' },
      { date: '2005-01-14', event: 'Huygens landed on Titan.' },
      { date: '2017-09-15', event: 'Mission ended in Saturn’s atmosphere.' },
    ],
  },
  {
    id: 'insight',
    name: 'InSight',
    agency: 'NASA / JPL-Caltech',
    status: 'Completed',
    destination: 'Elysium Planitia, Mars',
    launch: '2018-05-05',
    description:
      'InSight studied the interior of Mars with a seismometer and heat probe. Its data helped reveal the planet’s layered structure and seismic activity.',
    objectives: [
      'Measure marsquakes',
      'Determine the size and state of the Martian core',
      'Study the crust and mantle structure',
    ],
    image: 'images/mars-panorama.jpg',
    imageCredit: 'NASA/JPL-Caltech',
    source: 'https://science.nasa.gov/mission/insight/',
    timeline: [
      { date: '2018-05-05', event: 'Launched from Vandenberg Air Force Base.' },
      { date: '2018-11-26', event: 'Landed on Mars.' },
      { date: '2022-12-21', event: 'Mission operations ended.' },
    ],
  },
  {
    id: 'dragonfly',
    name: 'Dragonfly',
    agency: 'NASA / JHUAPL',
    status: 'Planned',
    destination: 'Titan',
    launch: '2028 (planned)',
    description:
      'Dragonfly is a rotorcraft lander designed to explore Titan’s chemistry and habitability across multiple sites on the moon’s surface.',
    objectives: [
      'Study organic chemistry on Titan',
      'Investigate the potential for water-based and hydrocarbon-based life',
      'Characterise the atmosphere and surface',
    ],
    image: 'images/mars-panorama.jpg',
    imageCredit: 'NASA/JHUAPL',
    source: 'https://science.nasa.gov/mission/dragonfly/',
    timeline: [
      { date: '2019-06', event: 'Selected for NASA’s New Frontiers program.' },
      { date: '2028 (planned)', event: 'Launch window opens.' },
    ],
  },
]

export const SPACECRAFT: SpacecraftModel[] = [
  {
    id: 'cassini',
    name: 'Cassini',
    type: 'Orbiter',
    model: 'models/cassini.glb',
    mission: 'Saturn system, 2004–2017',
    launched: '1997-10-15',
    description:
      'NASA’s Cassini orbiter studied Saturn, its rings and moons for 13 years. This official NASA 3D model represents the orbiter without the Huygens probe attached.',
    credit: 'NASA/JPL/Solar System Simulator · Michael Oberle',
    source: 'https://science.nasa.gov/resource/cassini-3d-model/',
    stats: [
      { label: 'Dry mass', value: '2,125 kg' },
      { label: 'Instruments', value: '12' },
      { label: 'Orbit insert', value: '1 July 2004' },
    ],
  },
  {
    id: 'hubble',
    name: 'Hubble Space Telescope',
    type: 'Space telescope',
    model: 'models/hubble.glb',
    mission: 'Low Earth orbit, 1990–present',
    launched: '1990-04-24',
    description:
      'This official NASA model shows the Hubble Space Telescope, including its solar arrays and main mirror housing. Hubble is still operating in low Earth orbit.',
    credit: 'NASA Visualization Technology Applications and Development',
    source: 'https://science.nasa.gov/resource/hubble-space-telescope-3d-model/',
    stats: [
      { label: 'Mirror', value: '2.4 m' },
      { label: 'Orbit', value: '≈ 540 km' },
      { label: 'Mass at launch', value: '11,110 kg' },
    ],
  },
  {
    id: 'new-horizons',
    name: 'New Horizons',
    type: 'Flyby probe',
    model: 'models/new-horizons.glb',
    mission: 'Pluto / Kuiper Belt, 2006–present',
    launched: '2006-01-19',
    description:
      'New Horizons carried cameras and spectrometers to Pluto and beyond. This official NASA model shows the spacecraft and its power source.',
    credit: 'NASA Visualization Technology Applications and Development',
    source: 'https://science.nasa.gov/resource/new-horizons-3d-model/',
    stats: [
      { label: 'Launch mass', value: '478 kg' },
      { label: 'Power source', value: 'RTG' },
      { label: 'Closest Pluto approach', value: '12,500 km' },
    ],
  },
]

export const missionById = (id: string) =>
  MISSIONS.find((mission) => mission.id === id) ?? MISSIONS[0]
