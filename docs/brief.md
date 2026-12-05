# 🐱 Brief : « Le chat du jour »

> Une photo de chat envoyée automatiquement chaque matin dans un groupe WhatsApp familial de 4 personnes.
> Rédigé le 05/12/2026.

## 1. Objectif & contraintes

| Élément         | Valeur                                                                |
| --------------- | --------------------------------------------------------------------- |
| Destinataires   | 1 groupe WhatsApp existant, 4 personnes (Baptiste compris)            |
| Fréquence       | 1 message/jour (ex. 8h, heure de Paris)                               |
| Budget          | 0 € (projet fun)                                                      |
| Machine         | Raspberry Pi (8 Go), allumé 24h/24                                    |
| Compte WhatsApp | Numéro perso de Baptiste, branché en « appareil lié » (pas de 2e SIM) |
| Stack           | Node.js ≥ 20, TypeScript, pnpm, syntaxe `import x from 'x'`           |
| Priorité        | Limiter au maximum le risque de ban                                   |

## 2. Processus

```
⏰ node-cron (8h + délai aléatoire 0-15 min)
  → 🐱 source d'images choisie après le banc d'essai (phase 1)
  → 🐱 récupère une image (fallback sur une autre source si erreur)
  → 🔁 vérifie qu'elle n'a jamais été envoyée (historique JSON)
  → 💬 compose une légende (+ fun fact en français)
  → 📤 Baileys envoie l'image dans le groupe
  → 📝 enregistre l'envoi dans l'historique
```

## 3. Envoi WhatsApp : Baileys

- Paquet : `baileys` (WhiskeySockets, MIT). **v7.0.2**, sortie le 01/12/2026 → ignorer les tutos v6.
- ⚠️ N'utiliser que le paquet officiel, pas les forks npm (`baileys-mod`, `baileys-pro`…).
- Principe : réimplémente le protocole WhatsApp Web via WebSocket, sans navigateur (léger, ~50-100 Mo de RAM).
- Étapes :
  1. Script d'appairage : QR code (ou code d'appairage) à scanner depuis _Appareils connectés_.
  2. Session persistée avec `useMultiFileAuthState('./auth')` (dossier à ne jamais commiter).
  3. Reconnexion auto sur `connection.update`.
  4. Récupérer une fois l'ID du groupe (`xxxx@g.us`) via `groupFetchAllParticipating()`, puis le stocker dans `.env`.
  5. Envoi : `sock.sendMessage(GROUP_JID, { image: { url }, caption })`.
- Plan B : `whatsapp-web.js` (Chromium/Puppeteer, plus lourd mais imite le vrai client).

### Règles « anti-ban » (bon sens, aucune garantie)

- 1 seul message/jour, uniquement vers ce groupe.
- Délai aléatoire avant l'envoi, pas d'heure pile robotique.
- Ne jamais écrire à des inconnus, pas de liens douteux.
- Éviter les connexions/déconnexions en boucle (garder la session ouverte).

## 4. Sources d'images : candidates à tester 🧪

### Exemples réels (appels faits le 05/12/2026, sans clé API)

**TheCatAPI**, image aléatoire : `GET https://api.thecatapi.com/v1/images/search`

```json
[
  {
    "id": "bg4",
    "url": "https://cdn2.thecatapi.com/images/bg4.jpg",
    "width": 500,
    "height": 400
  }
]
```

**TheCatAPI**, GIF uniquement : `GET https://api.thecatapi.com/v1/images/search?mime_types=gif`

```json
[
  {
    "id": "3sg",
    "url": "https://cdn2.thecatapi.com/images/3sg.gif",
    "width": 480,
    "height": 270
  }
]
```

**TheCatAPI**, avec race : `GET .../images/search?has_breeds=1`

```json
[
  {
    "id": "v104en-YP",
    "url": "https://cdn2.thecatapi.com/images/v104en-YP.jpg",
    "width": 1200,
    "height": 900
  }
]
```

> ⚠️ Sans clé API, le champ `breeds` n'est pas renvoyé. Avec une **clé gratuite** (header `x-api-key`), on obtient le nom de la race, son origine, son tempérament… parfait pour une légende du type « Aujourd'hui : un Maine Coon 🦁 ».

**CATAAS** (Cat as a Service), image aléatoire en JSON : `GET https://cataas.com/cat?json=true`

```json
{
  "id": "GiIm2JSTKKY33cG8",
  "tags": ["mask", "v for vendetta"],
  "created_at": "2022-05-01T22:08:28.600Z",
  "url": "https://cataas.com/cat/GiIm2JSTKKY33cG8?position=center",
  "mimetype": "image/png"
}
```

**CATAAS**, liste avec tags : `GET https://cataas.com/api/cats?limit=1`

```json
[
  {
    "id": "0270ee2e-f2fd-4522-8fef-2d5ee231d187",
    "tags": [
      "black and white",
      "blackinwhite",
      "blackcat",
      "cat",
      "cute",
      "sleep",
      "sleeping",
      "sleepy"
    ],
    "mimetype": "image/jpeg",
    "createdAt": "2025-02-07T10:21:21.342Z"
  }
]
```

> 💡 Bonus CATAAS : texte incrusté sur l'image, ex. `https://cataas.com/cat/says/Bonjour%20la%20famille?fontSize=40&fontColor=white`, et filtres par tag (`/cat/cute`, `/cat/sleepy`…). Idéal pour des « thèmes du jour ».

**MeowFacts**, fun fact en français pour la légende : `GET https://meowfacts.herokuapp.com/?lang=fra`

```json
{
  "data": [
    "Le mot chat dans différentes langues: Allemand: katze; Italien: gatto; Espagnol/Portugais: gato; ..."
  ]
}
```

### Récap des sources

| Source                        | Clé ?                  | Ce qu'elle apporte                        | Statut                                                      |
| ----------------------------- | ---------------------- | ----------------------------------------- | ----------------------------------------------------------- |
| TheCatAPI                     | Optionnelle (gratuite) | Photos et GIFs de qualité, races avec clé | 🧪 À tester                                                 |
| CATAAS                        | Non                    | Tags, texte incrusté, filtres             | 🧪 À tester                                                 |
| MeowFacts                     | Non                    | Anecdotes en français                     | 💬 Légende                                                  |
| Dossier local de photos perso | —                      | Les vrais chats de la famille 😻          | Plus tard (hors POC)                                        |
| Reddit r/cats                 | OAuth requis           | Photos populaires du jour                 | ❌ Accès bloqué/restreint, à éviter (non vérifié en détail) |

### Choix des API : on teste, puis on choisit (pas de tirage au sort)

Plutôt que de tirer une source au hasard, on **compare d'abord plusieurs API**, puis on fige celle(s) retenue(s).

Banc d'essai (`src/bench.ts`) : pour chaque API candidate, N appels (ex. 20), avec téléchargement des images dans `bench/<api>/` pour les regarder à l'œil nu 👀.

| Critère                  | Mesure                                            |
| ------------------------ | ------------------------------------------------- |
| Qualité visuelle         | Note à l'œil sur les images téléchargées (/5)     |
| Résolution               | `width`/`height` moyens, part des images < 500 px |
| Variété / doublons       | Nb d'IDs uniques sur N appels                     |
| Fiabilité                | Taux d'erreurs / timeouts                         |
| Vitesse                  | Temps de réponse moyen                            |
| Formats                  | jpg / png / gif                                   |
| Métadonnées utiles       | Race, tags… (pour la légende)                     |
| Contenu « safe famille » | Images gênantes ou texte bizarre incrusté ?       |

Sortie : un tableau récap dans la console + `bench/report.json`. **La décision reste manuelle** (une ou plusieurs API, éventuellement une par jour de la semaine).

Une fois le choix fait (phase 2) :

- **Fallback** : si l'API retenue plante (timeout 5 s), on bascule sur la seconde choisie, puis sur le dossier local.
- **Dédoublonnage** : `source:id` stocké dans `data/history.json` (fonctions natives `node:fs/promises`).
- **Légende** : `🐱 Le chat du jour, ven. 5 déc.` + race (si dispo) + fun fact.

## 5. Arborescence proposée

```
chat-du-jour/
├─ src/
│  ├─ bench.ts         # phase 1 : banc d'essai des API
│  ├─ pair.ts          # appairage QR + affichage des groupes
│  ├─ send-once.ts     # phase 2 : POC envoi manuel
│  ├─ index.ts         # cron + orchestration
│  ├─ whatsapp.ts      # connexion Baileys, envoi
│  ├─ sources/
│  │  ├─ thecatapi.ts
│  │  ├─ cataas.ts
│  │  └─ local.ts
│  ├─ caption.ts       # légende + meowfacts
│  └─ history.ts       # dédoublonnage JSON
├─ bench/             # images + report.json du banc d'essai
├─ data/history.json
├─ auth/               # session WhatsApp (gitignore !)
├─ .env                # GROUP_JID, CAT_API_KEY, CRON
└─ package.json
```

Dépendances envisagées : `baileys`, `node-cron`, `qrcode-terminal`, `pino` (logger requis par Baileys). `fetch` et `fs` sont natifs.
Déploiement : service `systemd` ou `pm2` sur le Pi.

## 6. Plan en 2 phases

### Phase 1 : choix des API 🧪

1. Script `bench.ts` : appelle chaque API candidate (TheCatAPI avec/sans clé, TheCatAPI GIF, CATAAS, CATAAS par tag), télécharge les images et produit le rapport.
2. Revue des images + du tableau, puis **choix manuel** de l'API (ou des API).
3. (Optionnel) Clé TheCatAPI gratuite pour tester les infos de race.

### Phase 2 : POC du système d'envoi 📤

Objectif : prouver la chaîne de bout en bout, sans fioritures.

1. `pair.ts` : appairage QR et liste des groupes (récupérer le `GROUP_JID`).
2. `send-once.ts` : récupère 1 image depuis l'API choisie et l'envoie avec une légende simple. Lancement manuel.
3. Test sur un **groupe de test avec toi seul**, puis sur le groupe familial.
4. Si le POC est concluant : cron, délai aléatoire, fallback, historique, service systemd sur le Pi.

Hors POC : rotation, thèmes du jour, photos perso, légende enrichie.

## Sources

- Baileys : https://github.com/WhiskeySockets/Baileys (npm `baileys`)
- TheCatAPI : https://thecatapi.com
- CATAAS : https://cataas.com
- MeowFacts : https://github.com/wh-iterabb-it/meowfacts

## 7. Décisions validées (05/12/2026)

- Planification : `node-cron` dans un process continu (la session Baileys reste ouverte), lancé par PM2 en mode service. Si on passe un jour à un script lancé puis arrêté : `stop_exit_codes: [0]`.
- Sources : un `try/catch` et un timeout de 5 s par source dans la boucle de fallback, pour qu'une source en panne ne bloque pas l'envoi.
- Image : téléchargée en `Buffer` puis vérifiée avant l'envoi, au lieu de passer l'URL à Baileys.
- MeowFacts : si l'appel échoue, la légende part sans fun fact.
- CATAAS : vérifier de près le critère « safe famille » pendant le bench (texte incrusté, tags).
- `auth/` : dans `.gitignore` dès le départ, jamais copié hors du Pi.
- Destination : **option A**. Un bot Telegram (API officielle, aucun risque de ban) envoie chaque matin la photo à Baptiste, puis la légende dans un message séparé en format `code` (un appui pour la copier, car la légende ne suit pas le partage vers WhatsApp). Baptiste transfère ensuite à la main vers une Chaîne WhatsApp, ce qui lui permet aussi d'écarter une image qui ne convient pas. Baileys (envoi direct) reste une évolution possible : seul le module d'envoi changerait.
- Conséquence : les sections 3 (Baileys), `pair.ts`, `whatsapp.ts` et le dossier `auth/` ne servent plus pour l'instant. Le module d'envoi devient `src/telegram.ts`, et `.env` contient `TELEGRAM_BOT_TOKEN` et `TELEGRAM_CHAT_ID`.
