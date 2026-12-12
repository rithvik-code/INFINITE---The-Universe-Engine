import { mkdir, writeFile } from 'node:fs/promises'

const PORT = Number(process.env.CDP_PORT || 9223)
const OUT = process.env.SHOT_DIR || '/tmp/infinite-check/shots'
const BASE = process.env.APP_URL || 'http://127.0.0.1:5175/'
await mkdir(OUT, { recursive: true })

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
let targets = []
for (let attempt = 0; attempt < 30; attempt += 1) {
  try {
    targets = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((response) => response.json())
    if (targets.length) break
  } catch {
    /* browser is still starting */
  }
  await wait(400)
}
const target = targets.find((item) => item.type === 'page')
if (!target) throw new Error('No CDP page target found')

const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true })
  ws.addEventListener('error', reject, { once: true })
})

let nextId = 1
const pending = new Map()
const errors = []
ws.addEventListener('message', (event) => {
  const message = JSON.parse(event.data)
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id)
    pending.delete(message.id)
    if (message.error) reject(new Error(message.error.message))
    else resolve(message.result)
    return
  }
  if (message.method === 'Runtime.exceptionThrown') {
    const detail = message.params?.exceptionDetails
    errors.push(`EXCEPTION: ${detail?.text} ${detail?.exception?.description ?? ''}`)
  }
  if (message.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(message.params?.type)) {
    const text = (message.params.args || []).map((arg) => arg.value ?? arg.description ?? '').join(' ')
    errors.push(`${message.params.type.toUpperCase()}: ${text}`)
  }
  if (message.method === 'Log.entryAdded' && ['error', 'warning'].includes(message.params?.entry?.level)) {
    errors.push(`${message.params.entry.level.toUpperCase()}: ${message.params.entry.text}`)
  }
  if (message.method === 'Network.loadingFailed' && !message.params?.canceled) {
    errors.push(`NETWORK: ${message.params?.errorText}`)
  }
})

const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const id = nextId++
    pending.set(id, { resolve, reject })
    ws.send(JSON.stringify({ id, method, params }))
  })

await send('Page.enable')
await send('Runtime.enable')
await send('Log.enable')
await send('Network.enable')
await send('Emulation.setDeviceMetricsOverride', {
  width: 1440,
  height: 900,
  deviceScaleFactor: 1,
  mobile: false,
})

await send('Page.navigate', { url: `${BASE}#universe` })
await wait(8000)

const shots = [
  ['universe', 800],
  ['solar', 2500],
  ['exoplanets', 3000],
  ['earth', 2500],
  ['mars', 2500],
  ['spacecraft', 6500],
  ['deep-space', 2500],
  ['observatory', 4000],
  ['mission-control', 2500],
]

for (const [section, delay] of shots) {
  if (section !== 'universe') {
    await send('Runtime.evaluate', { expression: `window.location.hash='#${section}'` })
  }
  await wait(delay)
  const capture = await send('Page.captureScreenshot', { format: 'png' })
  await writeFile(`${OUT}/${section}.png`, Buffer.from(capture.data, 'base64'))
  console.log(`captured ${section}`)
}

await send('Emulation.setDeviceMetricsOverride', {
  width: 390,
  height: 844,
  deviceScaleFactor: 1,
  mobile: true,
})
await send('Runtime.evaluate', { expression: `window.location.hash='#universe'` })
await wait(2000)
const mobile = await send('Page.captureScreenshot', { format: 'png' })
await writeFile(`${OUT}/mobile-universe.png`, Buffer.from(mobile.data, 'base64'))
console.log('captured mobile-universe')

if (errors.length) {
  console.log('\nBROWSER ISSUES:')
  console.log([...new Set(errors)].join('\n'))
} else {
  console.log('\nNo browser errors captured.')
}
ws.close()
