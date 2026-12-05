---
version: alpha
name: Le chat du jour — Petit matin
description: Identité du bot « Le chat du jour » (photo de chat quotidienne livrée par Telegram, relayée dans une Chaîne WhatsApp familiale). Direction « Petit matin » — l’aube vue de la fenêtre de la cuisine.
colors:
  brand: "#db6843"
  brand-foreground: "#271d3a"
  background: "#fff6ef"
  foreground: "#2b2140"
  card: "#ffffff"
  card-foreground: "#2b2140"
  popover: "#ffffff"
  popover-foreground: "#2b2140"
  primary: "#3b2a5c"
  primary-foreground: "#fff6ef"
  secondary: "#fde7da"
  secondary-foreground: "#2b2140"
  muted: "#f8ede6"
  muted-foreground: "#6e6079"
  accent: "#fbe1d3"
  accent-foreground: "#2b2140"
  destructive: "#c62f3a"
  border: "#ecdcd2"
  input: "#968582"
  ring: "#db6843"
  chart-1: "#e66d47"
  chart-2: "#8a6fd1"
  chart-3: "#be8a2f"
  chart-4: "#3fa58c"
  chart-5: "#d9568f"
  sidebar: "#ffffff"
  sidebar-foreground: "#2b2140"
  sidebar-primary: "#3b2a5c"
  sidebar-primary-foreground: "#fff6ef"
  sidebar-accent: "#fbe1d3"
  sidebar-accent-foreground: "#2b2140"
  sidebar-border: "#ecdcd2"
  sidebar-ring: "#db6843"
  brand-dark: "#ff8a63"
  brand-foreground-dark: "#1c1530"
  background-dark: "#1c1530"
  foreground-dark: "#f7ece6"
  card-dark: "#261d3f"
  card-foreground-dark: "#f7ece6"
  popover-dark: "#261d3f"
  popover-foreground-dark: "#f7ece6"
  primary-dark: "#ffb59a"
  primary-foreground-dark: "#1c1530"
  secondary-dark: "#31274e"
  secondary-foreground-dark: "#f7ece6"
  muted-dark: "#2d2447"
  muted-foreground-dark: "#b9adc9"
  accent-dark: "#3a2f5c"
  accent-foreground-dark: "#f7ece6"
  destructive-dark: "#ff6b6b"
  border-dark: "#3d3360"
  input-dark: "#6a5f8a"
  ring-dark: "#ff8a63"
  chart-1-dark: "#ff8a63"
  chart-2-dark: "#a993ff"
  chart-3-dark: "#ffc65c"
  chart-4-dark: "#5cd1b0"
  chart-5-dark: "#ff7fb3"
  sidebar-dark: "#261d3f"
  sidebar-foreground-dark: "#f7ece6"
  sidebar-primary-dark: "#ffb59a"
  sidebar-primary-foreground-dark: "#1c1530"
  sidebar-accent-dark: "#3a2f5c"
  sidebar-accent-foreground-dark: "#f7ece6"
  sidebar-border-dark: "#3d3360"
  sidebar-ring-dark: "#ff8a63"
  logo-dawn-top: "#fff6ef"
  logo-dawn-bottom: "#f6c7b0"
typography:
  display:
    fontFamily: Bricolage Grotesque
    fontSize: 42px
    fontWeight: 700
    lineHeight: 1.05
  title:
    fontFamily: Bricolage Grotesque
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: Nunito Sans
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: Nunito Sans
    fontSize: 15px
    fontWeight: 700
    lineHeight: 1.4
  caption:
    fontFamily: Nunito Sans
    fontSize: 12.5px
    fontWeight: 400
    lineHeight: 1.4
  mono:
    fontFamily: JetBrains Mono
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: 9.6px
  md: 12.8px
  lg: 16px
  xl: 22.4px
  full: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
components:
  button-main:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.md}"
    padding: 10px
  post-card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 8px
  telegram-title:
    backgroundColor: "{colors.muted}"
    textColor: "{colors.foreground}"
    typography: "{typography.mono}"
    rounded: "{rounded.sm}"
    padding: 12px
  reaction-chip:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.secondary-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 4px
  brand-badge:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.brand-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.full}"
    padding: 4px
  logo-avatar:
    backgroundColor: "{colors.logo-dawn-top}"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    size: 640px
---

# Le chat du jour — Petit matin

## Overview

**Direction « Petit matin »** : l’aube vue de la fenêtre de la cuisine. Corail du soleil qui se lève, prune de la nuit qui s’en va. Le rendez-vous de 8 h, chaleureux, familial et un peu espiègle, jamais criard.

Le projet n’a pas de site : la marque vit sur trois surfaces. (1) La **photo de profil** de la Chaîne WhatsApp et du bot Telegram (le logo). (2) Les **posts du matin** dans la Chaîne : photo d’une race, deux GIF. (3) Le **titre copiable** envoyé par le bot en format code, par exemple `🐱 Le chat du jour, sam. 5 déc. (🐾 Scottish Fold)`.

**Élément signature — le soleil levant.** Un demi-disque ambré (`chart-3`) posé en bas, au centre de la scène, entouré d’anneaux concentriques corail (`brand` à 30 % d’opacité, anneaux de 7 px espacés de 10 px), sur un dégradé vertical `secondary` → `secondary` teinté à 32 % de `brand`. En en-tête, la version légère : un dégradé vertical de `brand` à 22 % sur `card` vers `card` pur.

**Logo — « Aube »** : l’icône Lucide `PawPrint`, tracé prune (`primary`, épaisseur 1,5 sur la grille 24, soit 18,75 px sur une tuile de 512), sur un dégradé vertical `logo-dawn-top` → `logo-dawn-bottom`. La tuile a un rayon de 108/512 ; l’avatar (recadré en cercle par WhatsApp et Telegram) est un carré plein sans arrondi.

## Colors

Clé claire = nom shadcn/ui (`background`), clé sombre = même nom suffixé `-dark` (`background-dark`). Valeurs oklch prêtes à coller dans `docs/design/tokens.css`.

- **Prune nuit (`primary` #3b2a5c)** : boutons principaux et tracé du logo. Porte l’autorité calme de la marque.
- **Corail aube (`brand` #db6843)** : la couleur signature (soleil, chiffres mis en avant, badges, anneau de focus `ring`). Texte posé dessus : `brand-foreground` (prune très foncée), jamais du blanc.
- **Crème matinale (`background` #fff6ef)** et **pêche (`secondary` #fde7da)** : le fond et les surfaces douces (puces de réaction, boutons secondaires).
- **Ambre (`chart-3` #be8a2f)** : le disque du soleil dans la signature et la 3ᵉ série des graphiques.
- **`accent` (#fbe1d3)** : uniquement le **survol** d’un élément de menu ou de liste, pas une couleur de marque.
- **`destructive` (#c62f3a)** : erreurs, par exemple « TheCatAPI injoignable ».
- **`logo-dawn-top` / `logo-dawn-bottom`** : réservés au dégradé du logo.

Toutes les paires texte/fond du jeu shadcn passent WCAG AA dans les deux thèmes (calculées, pas estimées).

## Typography

- **Bricolage Grotesque** (`display`, `title`) : titres, nom de la Chaîne, gros compteurs. Grotesque chaleureuse, un peu bricolée, à l’image d’un rituel familial.
- **Nunito Sans** (`body`, `caption`) : textes, légendes, métadonnées. Rondeur douce et très lisible sur mobile.
- **JetBrains Mono** (`mono`) : le titre copiable du bot Telegram et les valeurs techniques (heure d’envoi `POST_TIME`).

## Layout

Pensé mobile d’abord (écran de Chaîne WhatsApp, environ 380 px). Pas de 8 px (`spacing`) ; cartes de post avec 8 px de marge intérieure, fil de posts espacé de 14 à 16 px, sur fond `muted`.

## Elevation & Depth

Très peu d’ombre : les surfaces se distinguent par la couleur (`card` sur `muted`) et un filet `border`. Une ombre douce et large, teintée `foreground` à 12 %, est permise pour un cadre de téléphone ou une carte flottante.

## Shapes

Rayon de base 16 px (`lg`) : cartes, cadres. Boutons et champs à 12,8 px (`md`), puces et badges en pilule (`full`). Le logo est la seule forme à rayon proportionnel (108/512).

## Components

- **`button-main`** : bouton prune, texte crème, Nunito Sans grasse.
- **`post-card`** : carte blanche à rayon 16 px, photo en 4/3 (GIF en 16/9) avec la signature soleil levant comme fond de remplacement.
- **`telegram-title`** : bloc code `muted` en JetBrains Mono : un appui suffit pour le copier dans WhatsApp.
- **`reaction-chip`** : pilule pêche avec emoji et compteur (😻 4).
- **`brand-badge`** : pilule corail pour ce qui est nouveau ou mis en avant.
- **`logo-avatar`** : `docs/design/logo/avatar.png` (640 px, carré plein).

## Do's and Don'ts

- **Do** : utiliser `brand` pour un seul élément fort par écran (le soleil, un compteur, un badge).
- **Don't** : employer `accent` comme couleur de marque : c’est une teinte de survol, presque invisible sur le fond.
- **Don't** : écrire du texte blanc sur le corail `brand` (contraste insuffisant) ; utiliser `brand-foreground`.
- **Don't** : arrondir ou rogner l’avatar soi-même : WhatsApp et Telegram le recadrent déjà en cercle, fournir le carré plein.
- **Do** : garder le tracé du logo en prune uni ; les dégradés vont sur le fond, jamais sur la patte.
- **Don't** : ajouter d’autres motifs que le soleil levant (pas d’empreintes semées partout).
