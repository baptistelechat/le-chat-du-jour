const TIMEOUT_MS = 15_000

const env = (name: string): string => {
  const value = process.env[name]
  if (!value) throw new Error(`${name} manquant dans .env`)
  return value
}

interface TelegramResponse<T> {
  ok: boolean
  result?: T
  description?: string
}

export const callTelegram = async <T>(method: string, body?: FormData | Record<string, unknown>): Promise<T> => {
  const isForm = body instanceof FormData
  const res = await fetch(`https://api.telegram.org/bot${env('TELEGRAM_BOT_TOKEN')}/${method}`, {
    method: 'POST',
    headers: isForm || !body ? undefined : { 'content-type': 'application/json' },
    body: isForm ? body : body && JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })
  const data = (await res.json()) as TelegramResponse<T>
  // ponytail: on ne loggue jamais l'URL (elle contient le token)
  if (!data.ok) throw new Error(`Telegram ${method} : ${data.description ?? res.status}`)
  return data.result as T
}

export const sendPhoto = async (buffer: Buffer, filename: string, mimeType = 'image/jpeg'): Promise<void> => {
  const form = new FormData()
  form.append('chat_id', env('TELEGRAM_CHAT_ID'))
  form.append('photo', new Blob([new Uint8Array(buffer)], { type: mimeType }), filename)
  await callTelegram('sendPhoto', form)
}

const escapeHtml = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

// Format code : un appui dans Telegram copie tout le texte
export const sendCaption = async (text: string): Promise<void> => {
  await callTelegram('sendMessage', {
    chat_id: env('TELEGRAM_CHAT_ID'),
    text: `<code>${escapeHtml(text)}</code>`,
    parse_mode: 'HTML',
  })
}
