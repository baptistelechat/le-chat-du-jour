---
register: journal
---

## 2026-12-05

Initialisation du projet et POC d'envoi Telegram. Création de `package.json` (pnpm, ESM, scripts `typecheck`, `chat-id`, `send-once`), `tsconfig.json` strict, `src/telegram.ts` (`sendPhoto` multipart natif, `sendCaption` en `<code>`), `src/send-once.ts` (image TheCatAPI provisoire + fun fact MeowFacts). Bot `@chatdujour_bml_bot` créé par Baptiste ; premier envoi réel validé sur téléphone (photo + légende copiable). En parallèle, une autre session a construit le banc d'essai des API d'images (`src/bench.ts`). Prochaines étapes : choisir l'API après le bench, cron + délai aléatoire, historique, fallback, PM2 sur le Pi.

**Entrées clés :**

- [BDR-001](decisions/BDR-001.md) — Envoi via bot Telegram + transfert manuel
- [LRN-001](learnings/LRN-001.md) — Légende en message code séparé
- [ZBLK-001](archive/blockers/ZBLK-001.md) — Premier message absent de getUpdates

---

Banc d'essai des API d'images (phase 1) : `src/bench.ts` compare TheCatAPI (aléatoire, GIF, has_breeds), CATAAS (aléatoire, tag cute) et MeowFacts sur 20 appels chacun, produit `bench/report.json` et une galerie `bench/index.html`, synthèse dans `docs/bench.md`. Zéro erreur ou presque partout ; CATAAS plus rapide mais tags utilisateurs douteux, TheCatAPI modéré mais GIF petits. Baptiste a écarté les anecdotes, choisi TheCatAPI et 5 races ; une fois sa clé ajoutée, on a constaté que le filtre de race est ignoré sans clé et qu'aucun GIF n'existe pour ces races, d'où le filtre sur la photo seulement. Format final : en-tête daté en code, 1 photo de race, 2 GIF. Intégré au bot : `src/post.ts`, `pnpm send-once` et commande `/chat` via `src/bot.ts` (long polling), testés sur Telegram. Accrocs : galerie sans images en `file://` et dans le panneau Fichiers (serveur HTTP + bascule `onerror` vers l'URL distante), EBUSY Windows sur `bench/` servi par Python, et `docs/bench.md` écrasé par erreur puis réécrit. Commit `4842ffc`.

**Entrées clés :**

- [BDR-261205_2117-1](decisions/BDR-261205_2117-1.md) — Post : TheCatAPI, 1 photo de race + 2 GIF, sans anecdote
- [LRN-261205_2117-2](learnings/LRN-261205_2117-2.md) — TheCatAPI : filtre de race ignoré sans clé, 0 GIF par race
