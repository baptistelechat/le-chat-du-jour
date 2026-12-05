import { sendCaption, sendPhoto } from './telegram.ts'

interface CatImage {
  buffer: Buffer
  filename: string
  mimeType: string
}

// ponytail: source provisoire, remplacée par l'API retenue après le bench
const fetchCatImage = async (): Promise<CatImage> => {
  const res = await fetch('https://api.thecatapi.com/v1/images/search', { signal: AbortSignal.timeout(5_000) })
  if (!res.ok) throw new Error(`TheCatAPI : HTTP ${res.status}`)
  const [first] = (await res.json()) as { id: string; url: string }[]
  if (!first) throw new Error('TheCatAPI : aucune image')

  const img = await fetch(first.url, { signal: AbortSignal.timeout(15_000) })
  const mimeType = img.headers.get('content-type') ?? ''
  if (!img.ok || !mimeType.startsWith('image/')) throw new Error(`Image invalide : HTTP ${img.status}, ${mimeType}`)
  const buffer = Buffer.from(await img.arrayBuffer())
  if (buffer.length === 0) throw new Error('Image vide')

  return { buffer, filename: first.url.split('/').pop() ?? `${first.id}.jpg`, mimeType }
}

const fetchFunFact = async (): Promise<string | undefined> => {
  try {
    const res = await fetch('https://meowfacts.herokuapp.com/?lang=fra', { signal: AbortSignal.timeout(5_000) })
    const { data } = (await res.json()) as { data?: string[] }
    return data?.[0]
  } catch {
    return undefined
  }
}

const today = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  timeZone: 'Europe/Paris',
}).format(new Date())

const [image, fact] = await Promise.all([fetchCatImage(), fetchFunFact()])
const caption = [`🐱 Le chat du jour, ${today}`, fact && `💡 ${fact}`].filter(Boolean).join('\n\n')

await sendPhoto(image.buffer, image.filename, image.mimeType)
await sendCaption(caption)
console.log(`✅ Envoyé : ${image.filename} (${image.buffer.length} octets)\n${caption}`)
