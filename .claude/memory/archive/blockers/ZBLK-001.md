---
id: ZBLK-001
type: blocker
date: 2026-12-05
summary: "Premier message au bot absent de getUpdates"
tags: [telegram, getupdates, chat-id, bot-api, onboarding]
status: résolu
---

# ZBLK-001 — Premier message au bot absent de getUpdates

**Friction** : après `/start` et « coucou » envoyés au bot, `pnpm chat-id` (`getUpdates`) ne renvoyait rien, même relancé après le message.

**Cause réelle** : non élucidée. Le token était le bon (`getMe`), aucun webhook (`getWebhookInfo` : `url` vide, `pending_update_count: 0`) : les premiers messages n'étaient simplement plus en attente côté serveur.

**Solution** : renvoyer un nouveau message au bot pendant qu'une boucle relance `pnpm chat-id` toutes les 5 s ; le `chat_id` est apparu immédiatement.
