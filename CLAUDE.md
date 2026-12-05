## 💻 Le chat du jour (cat-lover)

Projet perso : chaque matin, un bot Telegram envoie des photos et GIF de chat à Baptiste, qui les transfère à la main vers une Chaîne WhatsApp suivie par sa famille (4 personnes). Brief complet et décisions validées dans `docs/brief.md` (section 7).

### Stack technique

- **Langage** : TypeScript strict (modules ES, fonctions fléchées)
- **Runtime / Package manager** : Node.js ≥ 20.6 + pnpm, exécution via `tsx`
- **Déploiement** : Raspberry Pi avec PM2 _(à venir)_

### Architecture

`src/post.ts` (TheCatAPI : 1 photo filtrée par race + 2 GIF, puis envoi), `src/telegram.ts` (Bot API : photo, GIF, texte), `src/send-once.ts` (envoi manuel : `pnpm send-once`), `src/bot.ts` (écoute la commande `/chat` dans Telegram : `pnpm bot`), `src/get-chat-id.ts` (récupère le `chat_id`), `src/bench.ts` + `bench/` (banc d'essai des API d'images, résultats dans `docs/bench.md`).

### Conventions importantes

- `fetch` natif uniquement (jamais Axios), aucune dépendance superflue, pas de dotenv : `.env` chargé via `tsx --env-file=.env`.
- Imports locaux avec l'extension `.ts` (`allowImportingTsExtensions` dans `tsconfig.json`).
- Chaque appel réseau a un timeout (`AbortSignal.timeout`) ; les sources externes sont isolées dans une fonction remplaçable.
- Vérification : `pnpm typecheck` ; test réel : `pnpm send-once`.
