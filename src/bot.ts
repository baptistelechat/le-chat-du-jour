// Bot à l'écoute : envoie /chat dans Telegram pour recevoir 1 photo + 2 GIF. Lancement : pnpm bot
import { sendPost } from "./post.ts";
import { scheduleDaily } from "./schedule.ts";
import { callTelegram, env, sendText } from "./telegram.ts";

interface Update {
  update_id: number;
  message?: { chat: { id: number }; text?: string };
}

const CHAT_ID = env("TELEGRAM_CHAT_ID");
const POST_TIME = process.env.POST_TIME ?? "08:00";

const runPost = async (origin: string): Promise<void> => {
  try {
    console.log(`✅ ${origin} → ${await sendPost()}`);
  } catch (e) {
    const reason = e instanceof Error ? e.message : String(e);
    console.error(`❌ ${origin} : ${reason}`);
    await sendText(`😿 Échec de l'envoi : ${reason}`).catch(() => {});
  }
};

const handle = async (update: Update): Promise<void> => {
  const msg = update.message;
  // Seul le chat de Baptiste peut déclencher un envoi
  if (!msg || String(msg.chat.id) !== CHAT_ID) return;
  if (!msg.text?.startsWith("/chat")) return;
  await runPost("/chat");
};

await callTelegram("setMyCommands", {
  commands: [{ command: "chat", description: "1 photo + 2 GIF de chat" }],
});

// On ignore les messages reçus pendant que le bot était arrêté
const [last] = await callTelegram<Update[]>("getUpdates", { offset: -1 });
let offset = last ? last.update_id + 1 : 0;
console.log("🐱 Bot prêt : envoie /chat dans Telegram (Ctrl+C pour arrêter)");
scheduleDaily(POST_TIME, () => runPost(`envoi auto ${POST_TIME}`));

for (;;) {
  try {
    const updates = await callTelegram<Update[]>(
      "getUpdates",
      { offset, timeout: 50 },
      60_000,
    );
    for (const update of updates) {
      offset = update.update_id + 1;
      await handle(update);
    }
  } catch (e) {
    console.error(
      `⚠️ getUpdates : ${e instanceof Error ? e.message : String(e)}, nouvel essai dans 5 s`,
    );
    await new Promise((r) => setTimeout(r, 5_000));
  }
}
