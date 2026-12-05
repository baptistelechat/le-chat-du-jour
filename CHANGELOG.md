# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this
project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Envoi d'un post de chats sur Telegram via un bot (`pnpm send-once`) : un titre en format code (copiable d'un appui) avec le nom de la race en français, « 🐱 Le chat du jour, sam. 5 déc. (🐾 Sacré de Birmanie) », une photo TheCatAPI d'une race choisie (Ragdoll, Sacré de Birmanie, British Shorthair, British Longhair, Scottish Fold), puis 2 GIF.
- Envoi automatique quotidien du post, à 08:00 par défaut (réglable avec la variable `POST_TIME=HH:MM`), en plus de la commande `/chat`.
- GIF choisis parmi les plus larges et agrandis à 960 px (vidéo MP4 en boucle) quand ffmpeg est installé, pour qu'ils restent grands une fois partagés dans WhatsApp.
- Fichier `ecosystem.config.cjs` pour faire tourner le bot en continu avec PM2 (fuseau Europe/Paris).
- Commande `/chat` dans Telegram pour recevoir un post à la demande (`pnpm bot` doit tourner).
- Variable `CAT_API_KEY` (clé TheCatAPI gratuite), requise pour le filtre de race.
- Commande `pnpm chat-id` pour retrouver son `chat_id` Telegram après avoir écrit au bot.
- Logo « Aube » (empreinte de patte prune sur un fond d'aube crème → corail) pour la photo de la Chaîne WhatsApp et du bot Telegram : `docs/design/logo/avatar.png` (640 px) et sa source `icon.svg`.
