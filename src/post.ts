import { sendAnimation, sendCode, sendPhoto } from "./telegram.ts";
import { upscaleGif } from "./upscale.ts";

// Décision du bench (docs/bench.md) : TheCatAPI, 1 photo filtrée par race + 2 GIF sans filtre
// Clé : id TheCatAPI, valeur : nom français affiché dans le titre
const BREEDS_FR: Record<string, string> = {
  ragd: "Ragdoll",
  birm: "Sacré de Birmanie",
  bsho: "British Shorthair",
  bslo: "British Longhair",
  sfol: "Scottish Fold",
};
const BREED_IDS = Object.keys(BREEDS_FR);

// Ex. « 🐱 Le chat du jour, sam. 5 déc. (🐾 Scottish Fold) » (date de Paris)
const today = (): string =>
  new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Paris",
  }).format(new Date());
const title = (breed?: string): string =>
  `🐱 Le chat du jour, ${today()}${breed ? ` (🐾 ${breed})` : ""}`;
const GIF_COUNT = 2;
// Médiane TheCatAPI ≈ 430 px de large, max 640 : on pioche parmi les plus larges
const GIF_POOL = 100;
const GIF_MIN_WIDTH = 480;

interface CatApiImage {
  id: string;
  url: string;
  width?: number;
  breeds?: { id: string; name: string }[];
}

const pickLargeGifs = (gifs: CatApiImage[]): CatApiImage[] => {
  const shuffled = [...gifs].sort(() => Math.random() - 0.5);
  const large = shuffled.filter((g) => (g.width ?? 0) >= GIF_MIN_WIDTH);
  if (large.length >= GIF_COUNT) return large.slice(0, GIF_COUNT);
  // Pas assez de grands GIF : on complète avec les plus larges restants
  const rest = shuffled
    .filter((g) => !large.includes(g))
    .sort((a, b) => (b.width ?? 0) - (a.width ?? 0));
  return [...large, ...rest].slice(0, GIF_COUNT);
};

interface CatMedia {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  breed?: string;
}

const searchCats = async (query: string): Promise<CatApiImage[]> => {
  const key = process.env.CAT_API_KEY;
  if (!key)
    throw new Error(
      "CAT_API_KEY manquant dans .env (requis pour le filtre de race)",
    );
  const res = await fetch(
    `https://api.thecatapi.com/v1/images/search?${query}`,
    {
      headers: { "x-api-key": key },
      signal: AbortSignal.timeout(5_000),
    },
  );
  if (!res.ok) throw new Error(`TheCatAPI : HTTP ${res.status}`);
  const images = (await res.json()) as CatApiImage[];
  if (images.length === 0)
    throw new Error(`TheCatAPI : aucune image pour ${query}`);
  return images;
};

// Téléchargé en Buffer et vérifié avant l'envoi (brief §7)
const download = async (image: CatApiImage): Promise<CatMedia> => {
  const res = await fetch(image.url, { signal: AbortSignal.timeout(15_000) });
  const mimeType = res.headers.get("content-type") ?? "";
  if (!res.ok || !mimeType.startsWith("image/"))
    throw new Error(`Image invalide : HTTP ${res.status}, ${mimeType}`);
  const buffer = Buffer.from(await res.arrayBuffer());
  if (buffer.length === 0) throw new Error("Image vide");
  return {
    buffer,
    filename: image.url.split("/").pop() ?? `${image.id}`,
    mimeType,
    breed:
      image.breeds?.[0] &&
      (BREEDS_FR[image.breeds[0].id] ?? image.breeds[0].name),
  };
};

export const fetchPost = async (): Promise<{
  photo: CatMedia;
  gifs: CatMedia[];
}> => {
  const [photos, gifs] = await Promise.all([
    searchCats(`breed_ids=${BREED_IDS.join(",")}&mime_types=jpg,png&limit=1`),
    searchCats(`mime_types=gif&limit=${GIF_POOL}`),
  ]);
  // ponytail: pas encore d'historique, un doublon reste possible (phase 2 : data/history.json)
  return {
    photo: await download(photos[0]),
    gifs: await Promise.all(pickLargeGifs(gifs).map(download)),
  };
};

export const sendPost = async (): Promise<string> => {
  const { photo, gifs } = await fetchPost();
  // Après le téléchargement : si une source plante, on n'envoie pas un en-tête orphelin
  // La race va dans le titre (format code, copié en un appui) : la légende ne suit pas le partage
  await sendCode(title(photo.breed));
  await sendPhoto(photo.buffer, photo.filename, photo.mimeType);
  for (const gif of gifs) {
    const media = await upscaleGif(gif);
    await sendAnimation(media.buffer, media.filename, media.mimeType);
  }
  return `${photo.filename} (${photo.breed ?? "race inconnue"}) + ${gifs.map((g) => g.filename).join(", ")}`;
};
