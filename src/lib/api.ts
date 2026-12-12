import exoplanetSnapshot from '../data/exoplanets.json'
import media from '../data/media.json'
import type { ApodEntry, DeepSpaceObject, Exoplanet, MarsPhoto } from '../types'

type RawExoplanet = {
  pl_name: string
  hostname: string
  pl_orbper: number | null
  pl_rade: number | null
  pl_bmasse: number | null
  pl_eqt: number | null
  disc_year: number | null
  discoverymethod: string | null
  sy_dist: number | null
  st_teff: number | null
  st_rad: number | null
  st_mass: number | null
  pl_orbsmax: number | null
  pl_orbeccen: number | null
  pl_insol: number | null
}

export const ARCHIVE_SNAPSHOT_DATE = '2026-12-12'
export const ARCHIVE_SOURCE =
  'https://exoplanetarchive.ipac.caltech.edu/TAP/sync?query=select+top+180+pl_name,hostname,pl_orbper,pl_rade,pl_bmasse,pl_eqt,disc_year,discoverymethod,sy_dist,st_teff,st_rad,st_mass,pl_orbsmax,pl_orbeccen,pl_insol+from+pscomppars+order+by+disc_year+desc&format=json'

export const toExoplanet = (row: RawExoplanet): Exoplanet => ({
  name: row.pl_name,
  host: row.hostname,
  orbitalPeriodDays: row.pl_orbper,
  radiusEarth: row.pl_rade,
  massEarth: row.pl_bmasse,
  equilibriumTempK: row.pl_eqt,
  discoveryYear: row.disc_year,
  discoveryMethod: row.discoverymethod || 'Not available',
  distanceParsecs: row.sy_dist,
  starTempK: row.st_teff,
  starRadiusSun: row.st_rad,
  starMassSun: row.st_mass,
  semiMajorAxisAU: row.pl_orbsmax,
  eccentricity: row.pl_orbeccen,
  insolationEarth: row.pl_insol,
})

export const LOCAL_EXOPLANETS: Exoplanet[] = (exoplanetSnapshot as RawExoplanet[]).map(toExoplanet)

export const DEEP_SPACE: DeepSpaceObject[] = (
  media.deepSpace as Omit<DeepSpaceObject, 'mediaKind'>[]
).map((object) => ({
  ...object,
  mediaKind:
    object.category === 'Black Holes'
      ? 'Radio observation / reconstruction'
      : 'NASA observation / composite image',
}))

export const MARS_PHOTOS: MarsPhoto[] = media.mars as MarsPhoto[]

const EXO_FIELDS =
  'pl_name,hostname,pl_orbper,pl_rade,pl_bmasse,pl_eqt,disc_year,discoverymethod,sy_dist,st_teff,st_rad,st_mass,pl_orbsmax,pl_orbeccen,pl_insol'

const timeout = (ms: number) => {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), ms)
  return { signal: controller.signal, done: () => window.clearTimeout(timer) }
}

const cleanAdql = (value: string) => value.replace(/'/g, "''").replace(/[%_]/g, '')

export async function queryExoplanetArchive(search: string): Promise<Exoplanet[]> {
  const term = cleanAdql(search.toLowerCase().trim())
  const where = term
    ? ` where (lower(pl_name) like '%${term}%' or lower(hostname) like '%${term}%')`
    : ''
  const query = `select top 80 ${EXO_FIELDS} from pscomppars${where} order by disc_year desc`
  const t = timeout(12000)
  try {
    const response = await fetch(
      `/nasa-tap/sync?query=${encodeURIComponent(query)}&format=json`,
      { signal: t.signal },
    )
    if (!response.ok) throw new Error(`Archive returned ${response.status}`)
    const data = (await response.json()) as RawExoplanet[]
    if (!Array.isArray(data)) throw new Error('Unexpected archive response')
    return data.map(toExoplanet)
  } finally {
    t.done()
  }
}

export async function fetchApod(date?: string): Promise<ApodEntry | null> {
  let url = 'https://science.nasa.gov/wp-json/wp/v2/apod-basic?per_page=1'
  if (date) {
    if (date < '1995-06-16') return null
    const compact = date.replaceAll('-', '').slice(2)
    url = `https://science.nasa.gov/wp-json/wp/v2/apod-basic/${compact}`
  }
  const t = timeout(10000)
  try {
    const response = await fetch(url, { signal: t.signal })
    if (!response.ok) return null
    const data = await response.json()
    const item = Array.isArray(data) ? data[0] : data
    if (!item?.date) return null
    return {
      date: item.date,
      title: item.title || 'NASA Astronomy Picture of the Day',
      explanation: stripHtml(item.explanation || ''),
      url: item.url,
      hdurl: item.hdurl,
      media_type: item.media_type || 'image',
      credit: stripHtml(item.credit || ''),
      copyright: stripHtml(item.copyright || ''),
      alt: item.alt || '',
      permalink: item.permalink,
    }
  } catch {
    return null
  } finally {
    t.done()
  }
}

export interface EpicImage {
  identifier: string
  caption: string
  image: string
  date: string
}

export async function fetchEpicLatest(): Promise<EpicImage | null> {
  const t = timeout(10000)
  try {
    const response = await fetch('https://epic.gsfc.nasa.gov/api/natural', {
      signal: t.signal,
    })
    if (!response.ok) return null
    const data = await response.json()
    const item = data?.[0]
    if (!item?.image || !item?.date) return null
    const [date] = item.date.split(' ')
    const [year, month, day] = date.split('-')
    return {
      identifier: item.identifier,
      caption: item.caption || 'Earth from the DSCOVR satellite.',
      image: `https://epic.gsfc.nasa.gov/archive/natural/${year}/${month}/${day}/png/${item.image}.png`,
      date: item.date,
    }
  } catch {
    return null
  } finally {
    t.done()
  }
}

export async function searchNasaImages(search: string): Promise<DeepSpaceObject[]> {
  const t = timeout(12000)
  try {
    const response = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(search)}&media_type=image&page_size=9`,
      { signal: t.signal },
    )
    if (!response.ok) throw new Error('NASA image service unavailable')
    const result = await response.json()
    const items = result?.collection?.items ?? []
    return items
      .filter((item: any) => item.links?.[0]?.href && item.data?.[0]?.nasa_id)
      .map((item: any) => {
        const data = item.data[0]
        return {
          id: data.nasa_id,
          title: data.title || 'NASA image',
          category: 'Image library',
          image: item.links[0].href,
          description: data.description || 'NASA image library result.',
          sourceDescription: data.description || '',
          date: (data.date_created || '').slice(0, 10) || 'Not available',
          center: data.center || 'NASA',
          nasaId: data.nasa_id,
          source: `https://images.nasa.gov/details/${data.nasa_id}`,
          bytes: 0,
          mediaKind: 'NASA image library',
        } satisfies DeepSpaceObject
      })
  } catch {
    return []
  } finally {
    t.done()
  }
}

export function stripHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim()
}

export function formatValue(
  value: number | null | undefined,
  unit = '',
  digits = 2,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) return 'Not available'
  const absolute = Math.abs(value)
  const formatted =
    absolute >= 1_000_000
      ? value.toLocaleString(undefined, { maximumFractionDigits: 0 })
      : absolute >= 100
        ? value.toFixed(0)
        : absolute >= 10
          ? value.toFixed(1)
          : value.toFixed(digits)
  return `${formatted}${unit ? ` ${unit}` : ''}`
}

export function exoplanetColor(tempK: number | null, radius: number | null): string {
  if (tempK !== null) {
    if (tempK >= 1800) return '#ff8a5c'
    if (tempK >= 1000) return '#ffb45c'
    if (tempK >= 650) return '#e3c98d'
    if (tempK >= 400) return '#78bfff'
    return '#6d7cff'
  }
  if (radius !== null && radius > 8) return '#c9a77f'
  return '#5f8fbf'
}

export function distanceLightYears(parsecs: number | null) {
  return parsecs === null ? null : parsecs * 3.26156
}
