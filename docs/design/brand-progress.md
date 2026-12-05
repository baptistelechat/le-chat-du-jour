# Brand Creator — Le chat du jour

> Fichier de suivi du skill brand-creator. Ne pas supprimer avant la fin du workflow.

**Reprendre ici** : terminé — Baptiste voulait seulement un logo (V2 Aube) ; le reste du workflow est annulé.
**Dernière mise à jour** : 2026-12-06 00:15
**Légende** : ⬜ à faire · 🔄 en cours · ⏸️ en attente de ta réponse · ✅ fait · ⏭️ ignorée (raison notée)

## Contexte (étape 1)

| Clé                | Valeur                                                                                    |
| ------------------ | ----------------------------------------------------------------------------------------- |
| Framework          | Aucun front (bot Telegram en Node/TypeScript, transfert manuel vers une Chaîne WhatsApp)  |
| `CSS_FILE`         | aucun (pas d'interface web)                                                               |
| PWA                | non (pas de projet Vite)                                                                  |
| Icône principale   | à choisir (propositions : Cat, PawPrint, Sunrise, Coffee, Camera)                         |
| Couleurs projet    | fallback (projet neuf, aucune couleur définie)                                            |
| Surfaces de marque | photo de profil de la Chaîne WhatsApp, avatar du bot Telegram, style des posts / légendes |

## Choix validés

| Point d'arrêt                     | Choix | Notes / ajustements |
| --------------------------------- | ----- | ------------------- |
| 1 · Direction UI (étape 5)        | Petit matin | choisie après le logo, pour la cohérence des couleurs |
| 2 · Logo (étape 7)                | **V2 Aube** (itération 2) | PawPrint Lucide, tracé prune `#3b2a5c`, fond dégradé vertical crème `#fff6ef` → corail clair `#f6c7b0` |
| 3 · OG image (étape 11)           | ⏭️ annulé | logo seulement |
| 4 · Écrans à maquetter (étape 18) | ⏭️ annulé | logo seulement |

## Étapes

| #     | Étape                        | Statut | Livrable                                           |
| ----- | ---------------------------- | ------ | -------------------------------------------------- |
| 1     | Contexte projet              | ✅     |                                                    |
| 2-3   | Paths Lucide + technique SVG | ✅     | PawPrint, Cat, Fish (lucide-static)              |
| 4     | Moodboard UI                 | ✅     | `docs/design/identity-moodboard.html`              |
| 5     | ⏸️ Choix direction           | ✅     | reporté après le choix du logo                   |
| 6     | Moodboard logo               | ✅     | `docs/design/logo-creation.html`                 |
| 7     | ⏸️ Choix logo                | ✅     | V2 Aube                                          |
| 8     | Export SVG                   | ✅     | `docs/design/logo/` (pas de `public/` : pas de front) : `icon.svg`, `avatar.svg`, `avatar.png` 640 px (carré plein, pour WhatsApp/Telegram), `avatar-640.png` (tuile arrondie) |
| 9-10  | Moodboard OG                 | ⏭️     | annulé : Baptiste voulait seulement un logo |
| 11    | ⏸️ Choix OG                  | ⏭️     | annulé : Baptiste voulait seulement un logo |
| 12    | og:image finale              | ⏭️     | annulé : Baptiste voulait seulement un logo |
| 13-14 | PWA                          | ⏭️     | pas de projet Vite ni de front web                 |
| 15    | Tokens CSS                   | ✅     | `docs/design/tokens.css` (fait avant l\'annulation) |
| 16    | DESIGN.md + lint             | ✅     | `docs/design/DESIGN.md`, lint 0 erreur (fait avant l\'annulation) |
| 17    | Design System Claude         | ⏭️     | annulé : Baptiste voulait seulement un logo |
| 18    | ⏸️ Maquettes Claude Design   | ⏭️     | annulé : Baptiste voulait seulement un logo |
| 19    | Rapport final                | ✅     |                                                    |

## Sous-tâches

### Étape 4 — Moodboard UI

Adaptation : pas de site web, chaque direction maquette la Chaîne WhatsApp (en-tête, posts photo + GIF, réactions) et le bot Telegram (légende à copier, réglages), comme pour un jeu on maquette ses écrans.

- [x] Petit matin
- [x] La Gazette féline
- [x] Pelote
- [x] Croquettes
- [x] Sieste au soleil
- [x] Album de famille
- [x] Vérification mécanique (33 tokens clair + sombre, contrastes WCAG AA : 0 échec, 0 hex en dur dans le mockup)

### Étape 6 — Moodboard logo

Couleurs provisoires : les 6 palettes du moodboard UI tournent sur les variantes (direction pas encore choisie).

- [x] A-E (strict) · [x] F-J (dégradé) · [x] K-O (créatif) · [x] P-R (sur-mesure, `logo-design` : Soleil-patte, Bulle-patte, C-patte ; SVG noirs dans le scratchpad de la session du 2026-12-05)
- [x] Itération 2 : base C+A + 15 dégradés (fond / tracé / les deux), `docs/design/logo-creation-v2.html`, contraste min 3.6:1
- [x] Vérification : 18 SVG réels, contraste icône/fond ≥ 3:1 partout (min 3.0)

## Journal

- 2026-12-05 : contexte collecté, moodboard UI (6 directions) généré et vérifié, en attente du choix.
- 2026-12-05 : direction reportée à la demande de Baptiste ; moodboard logo PawPrint (18 propositions) généré et vérifié, en attente du choix.
- 2026-12-05 : retour logo (fond C + tracé prune), itération 2 en dégradés générée, en attente du choix.
- 2026-12-05 : logo V2 Aube choisi et exporté dans `docs/design/logo/` ; direction toujours à choisir.
- 2026-12-06 : direction Petit matin choisie ; Design System Claude créé puis supprimé à la demande de Baptiste (il voulait seulement un logo) ; workflow clôturé.
