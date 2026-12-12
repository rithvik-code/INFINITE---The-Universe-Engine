import { writeFile, mkdir } from 'node:fs/promises'

const deepQueries = [
  ['carina-cliffs', 'Carina Nebula Cosmic Cliffs Webb', 'Nebulae', 'Webb’s infrared view of the Cosmic Cliffs in the Carina Nebula.'],
  ['andromeda', 'Andromeda galaxy', 'Galaxies', 'The Andromeda Galaxy, the nearest large spiral galaxy to the Milky Way.'],
  ['pillars', 'Pillars of Creation Webb', 'Nebulae', 'Towers of gas and dust in the Eagle Nebula, observed in infrared light.'],
  ['m87', 'M87 black hole', 'Black Holes', 'Imaging data and visualizations of the supermassive black hole in M87.'],
  ['cassiopeia', 'Cassiopeia A supernova remnant', 'Supernovae', 'The expanding remains of a massive star that exploded.'],
  ['globular', 'globular cluster', 'Star Clusters', 'A dense, gravitationally bound group of ancient stars.'],
  ['whirlpool', 'Whirlpool galaxy M51', 'Galaxies', 'A classic face-on spiral galaxy interacting with a smaller companion.'],
  ['deep-field', 'Webb deep field SMACS 0723', 'Cosmic Structures', 'Thousands of galaxies in a deep-field observation of the early universe.'],
]

const marsQueries = [
  ['curiosity-selfie', 'Curiosity rover selfie Mars', 'Curiosity'],
  ['perseverance-selfie', 'Perseverance rover selfie Mars', 'Perseverance'],
  ['mars-panorama', 'Mars panorama Curiosity', 'Curiosity'],
  ['gale-crater', 'Gale Crater Mars', 'Curiosity'],
  ['jezero-crater', 'Jezero Crater Mars', 'Perseverance'],
  ['ingenuity', 'Ingenuity helicopter Mars', 'Perseverance'],
]

async function getItem(query) {
  const url = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=10`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Search failed ${res.status}: ${query}`)
  const json = await res.json()
  const items = json.collection?.items ?? []
  const valid = items.find((item) => item.links?.[0]?.href && item.data?.[0]?.nasa_id)
  if (!valid) throw new Error(`No image found: ${query}`)
  return valid
}

async function getAsset(nasaId) {
  const res = await fetch(`https://images-assets.nasa.gov/image/${nasaId}/collection.json`)
  if (!res.ok) throw new Error(`Asset failed ${nasaId}`)
  const assets = await res.json()
  return (
    assets.find((a) => a.endsWith('~medium.jpg')) ??
    assets.find((a) => a.endsWith('~large.jpg')) ??
    assets.find((a) => a.endsWith('~orig.jpg')) ??
    assets.find((a) => a.endsWith('.jpg'))
  )
}

async function download(url, path) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Download failed ${url}`)
  const buf = Buffer.from(await res.arrayBuffer())
  await writeFile(path, buf)
  return buf.length
}

await mkdir('public/images', { recursive: true })

const deep = []
for (const [slug, query, category, note] of deepQueries) {
  try {
    const item = await getItem(query)
    const data = item.data[0]
    const asset = await getAsset(data.nasa_id)
    if (!asset) throw new Error('No jpg asset')
    const path = `public/images/${slug}.jpg`
    const bytes = await download(asset, path)
    deep.push({
      id: slug,
      title: data.title?.trim() || query,
      category,
      image: `images/${slug}.jpg`,
      description: note,
      sourceDescription: (data.description || '').replace(/\s+/g, ' ').trim().slice(0, 450),
      date: (data.date_created || '').slice(0, 10) || 'Unknown',
      center: data.center || 'NASA',
      nasaId: data.nasa_id,
      source: `https://images.nasa.gov/details/${data.nasa_id}`,
      bytes,
    })
    console.log(`deep ${slug}: ${(bytes / 1024).toFixed(0)} KB`)
  } catch (error) {
    console.error(`deep ${slug} failed:`, error.message)
  }
}

const mars = []
for (const [slug, query, rover] of marsQueries) {
  try {
    const item = await getItem(query)
    const data = item.data[0]
    const asset = await getAsset(data.nasa_id)
    if (!asset) throw new Error('No jpg asset')
    const path = `public/images/${slug}.jpg`
    const bytes = await download(asset, path)
    mars.push({
      id: slug,
      title: data.title?.trim() || query,
      rover,
      image: `images/${slug}.jpg`,
      description: (data.description || '').replace(/\s+/g, ' ').trim().slice(0, 500),
      date: (data.date_created || '').slice(0, 10) || 'Unknown',
      center: data.center || 'NASA/JPL-Caltech',
      nasaId: data.nasa_id,
      source: `https://images.nasa.gov/details/${data.nasa_id}`,
      bytes,
    })
    console.log(`mars ${slug}: ${(bytes / 1024).toFixed(0)} KB`)
  } catch (error) {
    console.error(`mars ${slug} failed:`, error.message)
  }
}

await writeFile(
  'src/data/media.json',
  JSON.stringify({ deepSpace: deep, mars }, null, 2) + '\n',
)
console.log(`Wrote ${deep.length} deep-space and ${mars.length} Mars records`)
