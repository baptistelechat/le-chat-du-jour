# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this
project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added

- Envoi d'un post de chats sur Telegram via un bot (`pnpm send-once`) : un en-tête daté en format code (copiable d'un appui), une photo TheCatAPI d'une race choisie (Ragdoll, Sacré de Birmanie, British Shorthair, British Longhair, Scottish Fold) avec le nom de la race, puis 2 GIF.
- Commande `/chat` dans Telegram pour recevoir un post à la demande (`pnpm bot` doit tourner).
- Variable `CAT_API_KEY` (clé TheCatAPI gratuite), requise pour le filtre de race.
- Commande `pnpm chat-id` pour retrouver son `chat_id` Telegram après avoir écrit au bot.
