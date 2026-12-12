export interface TimelineEvent {
  date: string
  title: string
  description: string
  category: 'Telescope' | 'Mission' | 'Discovery' | 'Landing'
  source: string
}

export const TIMELINE: TimelineEvent[] = [
  {
    date: '1990-04-24',
    title: 'Hubble enters orbit',
    description: 'Space Shuttle Discovery launches the Hubble Space Telescope.',
    category: 'Telescope',
    source: 'https://science.nasa.gov/mission/hubble/',
  },
  {
    date: '1995-11-02',
    title: 'Pillars of Creation',
    description: 'Hubble releases an iconic view of star-forming columns in the Eagle Nebula.',
    category: 'Telescope',
    source: 'https://science.nasa.gov/mission/hubble/',
  },
  {
    date: '1997-10-15',
    title: 'Cassini launches',
    description: 'Cassini begins its journey to Saturn, carrying the Huygens probe.',
    category: 'Mission',
    source: 'https://science.nasa.gov/mission/cassini/',
  },
  {
    date: '2004-03-02',
    title: 'Evidence of ancient water on Mars',
    description: 'NASA announces that Opportunity found evidence of a watery past at Meridiani Planum.',
    category: 'Discovery',
    source: 'https://science.nasa.gov/mission/mer-opportunity/',
  },
  {
    date: '2012-08-06',
    title: 'Curiosity lands',
    description: 'The Curiosity rover touches down in Gale Crater.',
    category: 'Landing',
    source: 'https://science.nasa.gov/mission/msl-curiosity/',
  },
  {
    date: '2015-07-14',
    title: 'Pluto flyby',
    description: 'New Horizons passes Pluto and sends the first close-up views of the dwarf planet.',
    category: 'Mission',
    source: 'https://science.nasa.gov/mission/new-horizons/',
  },
  {
    date: '2021-02-18',
    title: 'Perseverance lands',
    description: 'Perseverance and Ingenuity arrive in Jezero Crater.',
    category: 'Landing',
    source: 'https://science.nasa.gov/mission/mars-2020-perseverance/',
  },
  {
    date: '2021-12-25',
    title: 'Webb launches',
    description: 'The James Webb Space Telescope begins its journey to Sun–Earth L2.',
    category: 'Telescope',
    source: 'https://science.nasa.gov/mission/webb/',
  },
  {
    date: '2022-07-12',
    title: 'Webb’s first images',
    description: 'NASA releases the first full-colour science images from Webb.',
    category: 'Telescope',
    source: 'https://science.nasa.gov/mission/webb/',
  },
  {
    date: '2024-10-14',
    title: 'Europa Clipper launches',
    description: 'The mission begins its journey to investigate Europa’s habitability.',
    category: 'Mission',
    source: 'https://science.nasa.gov/mission/europa-clipper/',
  },
]
