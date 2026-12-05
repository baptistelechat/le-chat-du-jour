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

---

Mise en production sur le Raspberry Pi. Registres mémoire committés, puis ajout de l'envoi quotidien : un `setTimeout` réarmé dans le process du bot (`src/schedule.ts`), heure via `POST_TIME` (08:00 par défaut), sans `node-cron` contrairement au brief. Config PM2 `ecosystem.config.cjs`, clone dans `~/Documents/le-chat-du-jour`, `.env` copié par scp. Premier démarrage raté : PM2 lançait le shim shell `node_modules/.bin/tsx` avec Node (piège déjà en mémoire globale, GLRN-198, non cherché) ; corrigé en pointant `tsx/dist/cli.mjs`. Planif validée en réel avec `POST_TIME` à +3 min, puis remise à 08:00.

Retour de Baptiste : les GIF étaient corrects dans Telegram mais minuscules une fois partagés dans WhatsApp, qui n'agrandit pas les petits médias. Mesure sur 100 GIF TheCatAPI (médiane 430 px, max 640) ; sélection des GIF ≥ 480 px puis agrandissement en MP4 960 px par ffmpeg (présent sur le Pi), avec repli. Titre simplifié en « 🐱 Le chat du jour (🐾 race) », sans date, races en français, photo sans légende. Baptiste a demandé de valider le résultat avant tout commit sur ce dernier changement. Changelog et CLAUDE.md mis à jour. Premier envoi automatique prévu le 06/12 à 08:00.

**Entrées clés :**

- [BDR-261205_2227-1](decisions/BDR-261205_2227-1.md) — planif native dans le bot continu
- [LRN-261205_2227-2](learnings/LRN-261205_2227-2.md) — WhatsApp n'agrandit pas les petits médias
- [ZBLK-261205_2227-3](archive/blockers/ZBLK-261205_2227-3.md) — SyntaxError PM2 avec le shim tsx

---

Session identité visuelle avec `/brand-creator`. Le projet n'a pas de front : le moodboard UI (6 directions : Petit matin, Gazette féline, Pelote, Croquettes, Sieste au soleil, Album de famille) maquette donc la Chaîne WhatsApp et le bot Telegram plutôt qu'un site. Baptiste a inversé l'ordre (logo avant couleurs) : 18 logos `PawPrint` sur les palettes des 6 directions, dont 3 concepts sur-mesure, puis une itération 2 « fond Jour + tracé prune » en dégradés. Choix : V2 Aube, exporté dans `docs/design/logo/` (avatar 640 px carré plein), puis direction Petit matin. Les tokens (`tokens.css`) et `DESIGN.md` ont été écrits, mais l'artifact Design System a été supprimé : Baptiste voulait seulement un logo, le workflow est clôturé sur ce point. En parallèle, le titre du post reprend la date (« 🐱 Le chat du jour, sam. 5 déc. (🐾 Scottish Fold) »). Le blocker PM2 résolu est archivé. Commit `cfd8bac` poussé.

**Entrées clés :**

- [BDR-261205_2257-1](decisions/BDR-261205_2257-1.md) — Logo « Aube » et direction Petit matin
