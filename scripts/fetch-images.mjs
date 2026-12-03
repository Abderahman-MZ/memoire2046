// Downloads freely licensed images from Wikimedia and converts them to WebP.
// Usage: pnpm images                  (only missing files)
//        pnpm images slug1 slug2      (re-download these)
//        pnpm images --force          (everything again)
import { access, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const UA = 'El-Tasfra/2.0 (student museum project) node-fetch'
const COMMONS = 'https://commons.wikimedia.org/w/api.php'
const WIKI = 'https://en.wikipedia.org/w/api.php'
const ARGS = process.argv.slice(2)
const FORCE = ARGS.includes('--force')

// [slug, { file: exact Commons file } | { page: Wikipedia article } | {}, Commons search fallback]
const TARGETS = [
  ['hilbert', { file: 'Hilbert.jpg' }, 'David Hilbert portrait'],
  ['first-black-hole-image', { file: 'Black hole - Messier 87 crop max res.jpg' }, 'Black hole Messier 87'],
  ['webb-first-light', { file: "Webb's First Deep Field.jpg" }, 'Webb First Deep Field'],
  ['paris-agreement', { file: 'COP21 participants - 30 Nov 2015 (23430273715).jpg' }, 'COP21 Paris 2015'],
  ['crispr-scissors', { page: 'CRISPR gene editing' }, 'CRISPR Cas9'],
  ['mrna-vaccines', { page: 'MRNA vaccine' }, 'mRNA vaccine vial'],
  ['higgs-boson', { page: 'Higgs boson' }, 'CMS Higgs event'],
  ['alphafold', { page: 'AlphaFold' }, 'AlphaFold protein structure'],
  ['gravitational-waves', { file: 'Aerial View Of LIGO Hanford.jpg' }, 'LIGO Hanford aerial'],
  ['nif-fusion-ignition', { page: 'National Ignition Facility' }, 'National Ignition Facility target chamber'],
  ['sahel-solar-commons', { page: 'Solar micro-grid' }, 'solar panels village Africa'],
  ['great-green-wall', { page: 'Great Green Wall (Africa)' }, 'Great Green Wall Sahel'],
  ['ips-cells', { page: 'Induced pluripotent stem cell' }, 'induced pluripotent stem cells colony'],
  ['malaria-vaccine', { page: 'RTS,S' }, 'malaria vaccine child'],
  ['mpesa-mobile-money', { page: 'M-Pesa' }, 'M-Pesa Kenya shop'],
  ['philae-comet', { page: 'Philae (spacecraft)' }, 'Philae lander comet'],
  ['artemis-ii', { page: 'Artemis II' }, 'Artemis II launch'],
  ['rwanda-blood-drones', { page: 'Zipline (drone delivery company)' }, 'Zipline drone Rwanda'],
  ['chile-miners', { page: '2010 Copiapó mining accident' }, 'Chile miners rescue 2010'],
  ['marrakesh-treaty', {}, 'braille reading hands'],
  ['blue-led', { page: 'Light-emitting diode' }, 'blue LED'],
  ['lithium-ion', { page: 'Lithium-ion battery' }, 'lithium-ion battery'],
  ['yinmn-blue', { page: 'YInMn Blue' }, 'YInMn blue pigment'],
  ['foldscope', { page: 'Foldscope' }, 'Foldscope microscope'],
  ['fifteen-minute-city', {}, 'cyclists Rue de Rivoli Paris'],
  ['seine-swimming', {}, 'Seine Pont Alexandre III Paris'],
  ['africa-polio-free', { page: 'Polio eradication' }, 'polio vaccination Africa child'],
  ['citizen-science', { page: 'Galaxy Zoo' }, 'Hubble spiral galaxy'],
  ['mushroom-walls', { page: 'Mycelium-based materials' }, 'mycelium brick'],
]

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const exists = (f) => access(f).then(() => true, () => false)

async function get(url) {
  let status = 0
  for (let i = 0; i < 6; i++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) })
    if (res.ok) return res
    status = res.status
    if (status !== 429 && status < 500) throw new Error(`HTTP ${status}`)
    const wait = Number(res.headers.get('retry-after')) || 10 * (i + 1)
    console.log(`      waiting ${wait}s (HTTP ${status})`)
    await sleep(wait * 1000)
  }
  throw new Error(`server busy, HTTP ${status}`)
}

const api = async (base, params) =>
  (await get(`${base}?${new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', ...params })}`)).json()

const INFO = { prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: '1280' }

async function fileInfo(name) {
  const data = await api(COMMONS, { ...INFO, titles: `File:${name}` })
  return data.query?.pages?.[0]?.imageinfo?.[0]
}

async function pageImage(title) {
  const data = await api(WIKI, { prop: 'pageimages', piprop: 'name', pilicense: 'free', redirects: '1', titles: title })
  const name = data.query?.pages?.[0]?.pageimage
  // logos, maps and diagrams (svg) are skipped
  return name && !/\.svg$|logo|map/i.test(name) ? fileInfo(name) : undefined
}

async function search(q) {
  const data = await api(COMMONS, { ...INFO, generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '5' })
  const pages = (data.query?.pages ?? []).sort((a, b) => a.index - b.index)
  return pages.map((p) => p.imageinfo?.[0]).find((i) => i && /jpeg|png|webp/.test(i.mime))
}

const clean = (s = '') => s.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim().slice(0, 100)

const creditsFile = 'src/data/credits.json'
const credits = JSON.parse(await readFile(creditsFile, 'utf8').catch(() => '{}'))
const done = []
const failed = []

for (const [slug, src, fallback] of TARGETS) {
  const out = slug === 'hilbert' ? 'public/images/hilbert/hilbert-1912.webp' : `public/images/exhibits/${slug}.webp`
  if (!FORCE && !ARGS.includes(slug) && (await exists(out))) continue
  try {
    let info = src.file ? await fileInfo(src.file) : src.page ? await pageImage(src.page) : undefined
    info ??= await search(fallback)
    if (!info) throw new Error('no free image found')
    const bytes = Buffer.from(await (await get(info.thumburl ?? info.url)).arrayBuffer())
    await mkdir(path.dirname(out), { recursive: true })
    await sharp(bytes).rotate().resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 82 }).toFile(out)
    const m = info.extmetadata ?? {}
    credits[slug] = {
      credit: clean(m.Artist?.value) || 'Wikimedia Commons',
      license: clean(m.LicenseShortName?.value) || 'see source',
      source: info.descriptionurl,
    }
    await writeFile(creditsFile, JSON.stringify(credits, null, 2) + '\n')
    done.push(slug)
    console.log(`OK    ${slug}  ->  ${info.descriptionurl}`)
  } catch (err) {
    failed.push(slug)
    console.log(`FAIL  ${slug}  (${err.message})`)
  }
  await sleep(5000)
}

// Remove old hand-written credits in museum.ts for replaced images, so the real ones show.
const museumFile = 'src/data/museum.ts'
let museum = await readFile(museumFile, 'utf8')
for (const slug of done) {
  const re = new RegExp(`(image: '/images/exhibits/${slug}\\.webp',)\\s*credit: '[^']*',\\s*license: '[^']*',`)
  museum = museum.replace(re, '$1')
}
await writeFile(museumFile, museum)

console.log(`\nDownloaded: ${done.length}   Failed: ${failed.length} ${failed.join(', ')}`)