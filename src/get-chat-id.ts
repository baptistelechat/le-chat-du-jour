import { callTelegram } from './telegram.ts'

interface Update {
  message?: { chat: { id: number; first_name?: string; username?: string }; text?: string }
}

const updates = await callTelegram<Update[]>('getUpdates')
const chats = new Map(updates.flatMap((u) => (u.message ? [[u.message.chat.id, u.message.chat] as const] : [])))

if (chats.size === 0) {
  console.log('Aucun message reçu. Envoie « coucou » à ton bot sur Telegram, puis relance pnpm chat-id.')
} else {
  for (const [id, chat] of chats) console.log(`TELEGRAM_CHAT_ID=${id}   (${chat.first_name ?? ''} @${chat.username ?? '?'})`)
}
