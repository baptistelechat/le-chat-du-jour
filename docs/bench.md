# 🧪 Banc d'essai des API d'images de chat

> Phase 1 de [brief.md](brief.md). Passage du 05/12/2026 (19h20 UTC), N=20 appels par API, timeout 5 s par appel.

Données brutes :

- [bench/report.json](../bench/report.json) : métriques et détail de chaque image (id, URL, dimensions, tags, temps)
- [bench/index.html](../bench/index.html) : galerie, à ouvrir via un serveur statique (`python -m http.server 4173` dans `bench/`), car en `file://` le navigateur intégré n'affiche pas les images
- `bench/<api>/` : images téléchargées

Régénérer la galerie sans refaire les appels : `node src/bench.ts --html`. Si une image locale ne charge pas (panneau de fichiers, `file://`), la galerie bascule sur l'URL d'origine de l'API.

Relancer : `node src/bench.ts` (Node ≥ 22.18, aucune dépendance). Chaque passage tire de nouvelles images aléatoires et écrase `bench/`.

## API testées

| API                             | Appel                                                                       |
| ------------------------------- | --------------------------------------------------------------------------- |
| TheCatAPI aléatoire             | `GET https://api.thecatapi.com/v1/images/search`                            |
| TheCatAPI GIF                   | `GET https://api.thecatapi.com/v1/images/search?mime_types=gif`             |
| TheCatAPI avec races (sans clé) | `GET https://api.thecatapi.com/v1/images/search?has_breeds=1`               |
| TheCatAPI avec races (avec clé) | idem + header `x-api-key` : **non testé**, pas de `CAT_API_KEY` dans `.env` |
| CATAAS aléatoire                | `GET https://cataas.com/cat?json=true`                                      |
| CATAAS tag « cute »             | `GET https://cataas.com/cat/cute?json=true`                                 |
| MeowFacts FR (5 appels)         | `GET https://meowfacts.herokuapp.com/?lang=fra`                             |

## Métriques

| API                               | Erreurs | ms moy. | IDs uniques | L × H moy. | < 500 px de large | Formats              | Métadonnées          |
| --------------------------------- | ------- | ------- | ----------- | ---------- | ----------------- | -------------------- | -------------------- |
| TheCatAPI aléatoire               | 0 %     | 196     | 20/20       | 810 × 698  | 3/20              | jpg 16, gif 3, png 1 | aucune               |
| TheCatAPI GIF                     | 0 %     | 178     | 19/20       | 434 × 305  | 14/20             | gif 20               | aucune               |
| TheCatAPI has_breeds=1 (sans clé) | 0 %     | 189     | 20/20       | 644 × 551  | 6/20              | jpg 14, gif 4, png 2 | pas de race sans clé |
| CATAAS aléatoire                  | 0 %     | 65      | 19/20       | 842 × 834  | 3/20              | jpg 18, png 2        | tags sur 15/20       |
| CATAAS tag « cute »               | 0 %     | 58      | 20/20       | 903 × 1005 | 4/20              | jpg 16, gif 2, png 2 | tags sur 20/20       |

Remarques :

- Les temps mesurent l'appel API seul, pas le téléchargement de l'image.
- Sur un passage précédent, CATAAS « cute » a eu 1 erreur sur 20 (HTTP 500 au téléchargement de l'image) : seule erreur observée sur l'ensemble des passages.
- TheCatAPI donne les dimensions dans sa réponse ; pour CATAAS, elles sont lues dans l'en-tête du fichier. Le `mimetype` annoncé par CATAAS ne correspond pas toujours au fichier réel (« png » annoncé, jpg reçu).
- TheCatAPI GIF : 70 % des images font moins de 500 px de large, donc floues une fois transférées.
- Le mode aléatoire de TheCatAPI renvoie aussi des GIF, parfois minuscules (245 × 147).

## MeowFacts FR

5/5 appels OK, 346 ms en moyenne, 4 anecdotes uniques sur 5. Exemples :

- « Un chat peut sprinter à une vitesse proche des 50 km/h. »
- « Le chocolat pour patisserie est le plus dangereux pour votre chat. » (reçu deux fois)
- « Les chats peuvent attraper le ténia (ver solitaire) en croquant une souris. »

Les textes contiennent parfois des fautes (« patisserie », « il est préférable de lui prendre »). **Écarté** par Baptiste : pas d'anecdotes dans les posts.

## Safe famille

- **TheCatAPI** : images sélectionnées, sans texte incrusté ni tags. Rien de gênant vu.
- **CATAAS** : images et tags envoyés par n'importe quel utilisateur, sans modération visible. Tags relevés : `shit`, `autistic, special, sigma`, `trippy, wtf`, des tags en russe ; environ 25 % des images aléatoires sans tag. Le script repère les tags suspects par mots-clés (encadrés en rouge dans la galerie), mais **le texte incrusté dans l'image n'est pas détectable automatiquement** : il faut regarder les images. Le contrôle visuel rapide n'en a pas montré sur ce passage.
- Le flux Telegram (Baptiste valide chaque image avant de la transférer) limite le risque, quelle que soit la source.

## Race précise (tests du 05/12/2026)

| API       | Filtre                                                                                        | Sans clé                                                                                                            | Avec clé                                                                                |
| --------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| TheCatAPI | `images/search?breed_ids=beng` (id de race : `beng`, `mcoo`, `siam`…, liste via `/v1/breeds`) | ❌ filtre **ignoré** : images aléatoires, GIF compris (`breeds: []` sur l'image renvoyée) ; `/v1/breeds` répond 403 | ✅ filtre documenté, renvoie aussi nom, origine et tempérament (non testé faute de clé) |
| CATAAS    | `/cat/<tag>`, ex. `/cat/bengal`, `/cat/maine%20coon`                                          | ✅ fonctionne                                                                                                       | —                                                                                       |

CATAAS a très peu d'images par race (tags saisis par les utilisateurs, sur environ 2 200 images au total) : bengal 9, siamese 6, maine coon 4, persian 3, ragdoll 3, british shorthair 2, sphynx 1. Ça suffit pour un thème ponctuel, pas pour une race quotidienne sans doublons.

## GIF

Les GIF sont petits dans les deux API : TheCatAPI `mime_types=gif` mesure 434 × 305 en moyenne (14/20 sous 500 px de large) ; un échantillon de 8 GIF CATAAS (`/cat/gif`, au moins 100 images taguées `gif`) va de 267 à 500 px de large, pèse de 0,7 à 3,4 Mo, avec 1 échec sur 8.

## Recommandation (Claude)

Post visé par Baptiste : **2 images + 2 GIF**, sans anecdote.

1. **Images : TheCatAPI** `mime_types=jpg,png` (filtre non testé) avec une clé gratuite si la race intéresse. Fallback : CATAAS `/cat/cute`, plus rapide et de bonne résolution, mais modération faible.
2. **GIF : TheCatAPI** `mime_types=gif` (images modérées). Fallback : CATAAS `/cat/gif`.
3. ~~MeowFacts~~ : écarté, Baptiste ne veut pas d'anecdotes.

Côté Telegram : un album (`sendMediaGroup`) accepte photos et vidéos, mais pas les GIF (`sendAnimation`). Le post le plus simple : 1 album de 2 photos, puis 2 messages GIF.

## Décision de Baptiste

- **API retenue(s)** : _à remplir_
- **Format** : 2 images + 2 GIF par post, sans anecdote (05/12/2026)
