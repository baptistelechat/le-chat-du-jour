import { sendAnimation, sendCode, sendPhoto } from "./telegram.ts";

// Ex. « 🐱 Le chat du jour, sam. 5 déc., 21:10 » (heure de Paris)
const stamp = (): string =>
  `🐱 Le chat du jour, ${new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(new Date())}`;

// Décision du bench (docs/bench.md) : TheCatAPI, 1 photo filtrée par race + 2 GIF sans filtre
const BREED_IDS = ["ragd", "birm", "bsho", "bslo", "sfol"];
const GIF_COUNT = 2;

interface CatApiImage {
  id: string;
  url: string;
  breeds?: { name: string }[];
}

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
    breed: image.breeds?.[0]?.name,
  };
};

export const fetchPost = async (): Promise<{
  photo: CatMedia;
  gifs: CatMedia[];
}> => {
  const [photos, gifs] = await Promise.all([
    searchCats(`breed_ids=${BREED_IDS.join(",")}&mime_types=jpg,png&limit=1`),
    searchCats(`mime_types=gif&limit=${GIF_COUNT}`),
  ]);
  // ponytail: pas encore d'historique, un doublon reste possible (phase 2 : data/history.json)
  return {
    photo: await download(photos[0]),
    gifs: await Promise.all(gifs.slice(0, GIF_COUNT).map(download)),
  };
};

export const sendPost = async (): Promise<string> => {
  const { photo, gifs } = await fetchPost();
  // Après le téléchargement : si une source plante, on n'envoie pas un en-tête orphelin
  await sendCode(stamp());
  await sendPhoto(
    photo.buffer,
    photo.filename,
    photo.mimeType,
    photo.breed && `🐾 ${photo.breed}`,
  );
  for (const gif of gifs)
    await sendAnimation(gif.buffer, gif.filename, gif.mimeType);
  return `${photo.filename} (${photo.breed ?? "race inconnue"}) + ${gifs.map((g) => g.filename).join(", ")}`;
};
