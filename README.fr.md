<h1 align="center">Le chat du jour 🐱</h1>

<p align="center">
  <b>Une photo de chat chaque matin pour la famille, livrée par un bot Telegram.</b><br>
  <i>Le bot envoie la photo, tu la transfères vers une Chaîne WhatsApp en deux appuis.</i>
</p>

<p align="center">
  <a href="README.md">🇬🇧 Read in English</a>
</p>

![Node.js](https://shieldcn.dev/badge/node-%E2%89%A520.6-339933.svg?logo=nodedotjs)
![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178C6.svg?logo=typescript)
![Telegram Bot API](https://shieldcn.dev/badge/Telegram-Bot%20API-26A5E4.svg?logo=telegram)

---

## 📸 Captures d'écran

> _Ajouter des captures ici_

## 🚀 Fonctionnalités clés

- **Photo de chat quotidienne** : récupère une photo de chat aléatoire, vérifie qu'il s'agit bien d'une image non vide, et l'envoie sur ton Telegram.
- **Légende prête à copier** : un second message avec la date (en français, heure de Paris) et un fun fact sur les chats en français, au format code pour qu'un seul appui la copie — la légende Telegram ne suit pas un partage vers WhatsApp.
- **Aucun risque de ban** : utilise l'API officielle des bots Telegram ; le transfert vers WhatsApp reste manuel, ce qui permet aussi d'écarter une image qui ne plaît pas.
- **Banc d'essai des API d'images** : compare plusieurs API de photos de chats (qualité, résolution, doublons, vitesse) avant de choisir la source définitive — résultats dans [docs/bench.md](docs/bench.md).
- **Zéro dépendance superflue** : `fetch`, `FormData` et `Blob` natifs, `.env` chargé sans dotenv.

## 💻 Stack technique

| Catégorie  | Technologies |
| :--------- | :----------- |
| Runtime    | ![Node.js](https://shieldcn.dev/badge/Node.js-%E2%89%A520.6-339933.svg?logo=nodedotjs) ![pnpm](https://shieldcn.dev/badge/pnpm-10-F69220.svg?logo=pnpm) ![tsx](https://shieldcn.dev/badge/tsx-runner-3178C6.svg) |
| Langage    | ![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178C6.svg?logo=typescript) |
| API        | ![Telegram](https://shieldcn.dev/badge/Telegram-Bot%20API-26A5E4.svg?logo=telegram) ![TheCatAPI](https://shieldcn.dev/badge/TheCatAPI-images-F4A261.svg) ![MeowFacts](https://shieldcn.dev/badge/MeowFacts-fun%20facts-E76F51.svg) |
| Hébergement | ![Raspberry Pi](https://shieldcn.dev/badge/Raspberry%20Pi-PM2-A22846.svg?logo=raspberrypi) _(bientôt)_ |

## 📦 Installation & démarrage

1. **Cloner le projet**
   ```bash
   git clone https://github.com/baptistelechat/cat-lover.git
   cd cat-lover
   ```
2. **Installer les dépendances**
   ```bash
   pnpm install
   ```
3. **Créer ton bot** : écris à [@BotFather](https://t.me/BotFather) sur Telegram, lance `/newbot`, puis copie `.env.example` en `.env` et colle le token dans `TELEGRAM_BOT_TOKEN`.
4. **Récupérer ton chat ID** : envoie n'importe quel message à ton bot, puis lance
   ```bash
   pnpm chat-id
   ```
   et colle la valeur affichée dans `TELEGRAM_CHAT_ID` dans `.env`.
5. **Envoyer le chat du jour**
   ```bash
   pnpm send-once
   ```

## 📂 Structure du projet

```
src/
├─ telegram.ts     # API des bots Telegram : sendPhoto, sendCaption
├─ send-once.ts    # récupère une image + une légende, les envoie une fois
├─ get-chat-id.ts  # affiche ton chat_id depuis getUpdates
└─ bench.ts        # banc d'essai des API d'images de chats
docs/
├─ brief.md        # brief du projet et décisions validées
└─ bench.md        # résultats du banc d'essai
```

## 🛡️ Bonnes pratiques

- Ne jamais commiter `.env` : il contient le token du bot.
- Chaque appel réseau a un timeout, et la source d'images tient dans une seule fonction, facile à remplacer.
- Vérifier les types avec `pnpm typecheck` avant de pousser.

---

Fait avec ❤️ par [Baptiste Lechat](https://github.com/baptistelechat)

## 📝 Licence

Ce projet est sous licence MIT.
