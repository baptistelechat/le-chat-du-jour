// Envoi manuel depuis le terminal : pnpm send-once
import { sendPost } from "./post.ts";

console.log(`✅ Envoyé : ${await sendPost()}`);
