<h1 align="center">Le chat du jour 🐱</h1>

<p align="center">
  <b>A cat picture every morning for the family, delivered by a Telegram bot.</b><br>
  <i>The bot sends the photo, you forward it to a WhatsApp Channel in two taps.</i>
</p>

<p align="center">
  <a href="README.fr.md">🇫🇷 Lire en français</a>
</p>

![Node.js](https://shieldcn.dev/badge/node-%E2%89%A520.6-339933.svg?logo=nodedotjs)
![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178C6.svg?logo=typescript)
![Telegram Bot API](https://shieldcn.dev/badge/Telegram-Bot%20API-26A5E4.svg?logo=telegram)

---

## 📸 Screenshots

> _Add screenshots here_

## 🚀 Key Features

- **Daily cat photo**: fetches a random cat picture, checks it is a real non-empty image, and sends it to your Telegram.
- **Copy-ready caption**: a second message with the date (French, Europe/Paris) and a cat fun fact in French, formatted as code so a single tap copies it — Telegram captions don't follow a share to WhatsApp.
- **No ban risk**: uses the official Telegram Bot API; the forward to WhatsApp stays manual, which also lets you skip a picture you don't like.
- **Image API bench**: compares several cat image APIs (quality, resolution, duplicates, speed) before picking the final source — results in [docs/bench.md](docs/bench.md).
- **Zero extra dependencies**: native `fetch`, `FormData` and `Blob`, `.env` loaded without dotenv.

## 💻 Technical Stack

| Category | Technologies |
| :------- | :----------- |
| Runtime  | ![Node.js](https://shieldcn.dev/badge/Node.js-%E2%89%A520.6-339933.svg?logo=nodedotjs) ![pnpm](https://shieldcn.dev/badge/pnpm-10-F69220.svg?logo=pnpm) ![tsx](https://shieldcn.dev/badge/tsx-runner-3178C6.svg) |
| Language | ![TypeScript](https://shieldcn.dev/badge/TypeScript-strict-3178C6.svg?logo=typescript) |
| APIs     | ![Telegram](https://shieldcn.dev/badge/Telegram-Bot%20API-26A5E4.svg?logo=telegram) ![TheCatAPI](https://shieldcn.dev/badge/TheCatAPI-images-F4A261.svg) ![MeowFacts](https://shieldcn.dev/badge/MeowFacts-fun%20facts-E76F51.svg) |
| Hosting  | ![Raspberry Pi](https://shieldcn.dev/badge/Raspberry%20Pi-PM2-A22846.svg?logo=raspberrypi) _(coming soon)_ |

## 📦 Installation & Getting Started

1. **Clone the project**
   ```bash
   git clone https://github.com/baptistelechat/cat-lover.git
   cd cat-lover
   ```
2. **Install dependencies**
   ```bash
   pnpm install
   ```
3. **Create your bot**: talk to [@BotFather](https://t.me/BotFather) on Telegram, run `/newbot`, then copy `.env.example` to `.env` and paste the token into `TELEGRAM_BOT_TOKEN`.
4. **Get your chat ID**: send any message to your bot, then run
   ```bash
   pnpm chat-id
   ```
   and paste the printed value into `TELEGRAM_CHAT_ID` in `.env`.
5. **Send today's cat**
   ```bash
   pnpm send-once
   ```

## 📂 Project Structure

```
src/
├─ telegram.ts     # Telegram Bot API: sendPhoto, sendCaption
├─ send-once.ts    # fetch an image + caption, send them once
├─ get-chat-id.ts  # print your chat_id from getUpdates
└─ bench.ts        # cat image API bench
docs/
├─ brief.md        # project brief and validated decisions
└─ bench.md        # bench results
```

## 🛡️ Best Practices

- Never commit `.env`: it holds your bot token.
- Every network call has a timeout, and the image source lives in a single function, easy to swap.
- Type check with `pnpm typecheck` before pushing.

---

Made with ❤️ by [Baptiste Lechat](https://github.com/baptistelechat)

## 📝 License

This project is under MIT license.
