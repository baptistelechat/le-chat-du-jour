// Phase 1 : banc d'essai des API d'images de chat (voir docs/brief.md §4).
// Lancement : node src/bench.ts (Node ≥ 22.18 exécute le TypeScript nativement)
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const N = 20;
const TIMEOUT_MS = 5000;
const DOWNLOAD_TIMEOUT_MS = 15000;
const OUT = "bench";

try {
  process.loadEnvFile(".env");
} catch {
  // pas de .env : on tourne sans clé
}
const CAT_API_KEY = process.env.CAT_API_KEY;

interface Pick {
  id: string;
  url: string;
  width?: number;
  height?: number;
  breed?: string;
  tags: string[];
}

interface Candidate {
  name: string;
  label: string;
  fetchOne: () => Promise<Pick>;
}

interface ImageResult extends Pick {
  file: string;
  format: string;
  dimSource: "api" | "fichier" | "inconnu";
  ms: number;
  suspect: string[];
}

interface CatApiImage {
  id: string;
  url: string;
  width?: number;
  height?: number;
  breeds?: { name: string; temperament?: string }[];
}

interface CataasImage {
  id: string;
  url: string;
  tags?: string[];
  mimetype?: string;
}

const getJson = async (
  url: string,
  headers: Record<string, string> = {},
): Promise<unknown> => {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const theCatApi =
  (query: string, headers: Record<string, string> = {}) =>
  async (): Promise<Pick> => {
    const [img] = (await getJson(
      `https://api.thecatapi.com/v1/images/search${query}`,
      headers,
    )) as CatApiImage[];
    if (!img) throw new Error("réponse vide");
    const breed = img.breeds?.[0];
    return {
      id: img.id,
      url: img.url,
      width: img.width,
      height: img.height,
      breed: breed?.name,
      tags: breed?.temperament?.split(",").map((t) => t.trim()) ?? [],
    };
  };

const cataas = (path: string) => async (): Promise<Pick> => {
  const img = (await getJson(
    `https://cataas.com${path}?json=true`,
  )) as CataasImage;
  return { id: img.id, url: img.url, tags: img.tags ?? [] };
};

const candidates: Candidate[] = [
  {
    name: "thecatapi-random",
    label: "TheCatAPI aléatoire",
    fetchOne: theCatApi(""),
  },
  {
    name: "thecatapi-gif",
    label: "TheCatAPI GIF",
    fetchOne: theCatApi("?mime_types=gif"),
  },
  {
    name: "thecatapi-breeds",
    label: "TheCatAPI has_breeds=1 (sans clé)",
    fetchOne: theCatApi("?has_breeds=1"),
  },
  ...(CAT_API_KEY
    ? [
        {
          name: "thecatapi-key",
          label: "TheCatAPI has_breeds=1 (avec clé)",
          fetchOne: theCatApi("?has_breeds=1", { "x-api-key": CAT_API_KEY }),
        },
      ]
    : []),
  {
    name: "cataas-random",
    label: "CATAAS aléatoire",
    fetchOne: cataas("/cat"),
  },
  {
    name: "cataas-cute",
    label: "CATAAS tag « cute »",
    fetchOne: cataas("/cat/cute"),
  },
];

// ponytail: liste de mots-clés naïve, ne voit pas le texte incrusté dans les pixels → contrôle à l'œil dans la galerie
const SUSPECT =
  /text|says|meme|quote|word|nsfw|sex|naked|gun|weapon|blood|dead|death|kill|drug|weed|beer|alcohol|vendetta|mask|politic|trump|nazi|fuck|shit|\bass\b|wtf|trippy|autis|retard|sigma|special|ugly|angry|hate|devil|satan|horror|scary/i;

const detect = (
  b: Buffer,
): { format: string; width?: number; height?: number } => {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50)
    return {
      format: "png",
      width: b.readUInt32BE(16),
      height: b.readUInt32BE(20),
    };
  if (b.length > 10 && b.toString("ascii", 0, 3) === "GIF")
    return {
      format: "gif",
      width: b.readUInt16LE(6),
      height: b.readUInt16LE(8),
    };
  if (
    b.length > 30 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  ) {
    const chunk = b.toString("ascii", 12, 16);
    if (chunk === "VP8 ")
      return {
        format: "webp",
        width: b.readUInt16LE(26) & 0x3fff,
        height: b.readUInt16LE(28) & 0x3fff,
      };
    if (chunk === "VP8L")
      return {
        format: "webp",
        width: 1 + (((b[22] & 0x3f) << 8) | b[21]),
        height:
          1 + (((b[24] & 0x0f) << 10) | (b[23] << 2) | ((b[22] & 0xc0) >> 6)),
      };
    if (chunk === "VP8X")
      return {
        format: "webp",
        width: 1 + b.readUIntLE(24, 3),
        height: 1 + b.readUIntLE(27, 3),
      };
    return { format: "webp" };
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    let o = 2;
    while (o + 9 < b.length) {
      if (b[o] !== 0xff) {
        o++;
        continue;
      }
      const m = b[o + 1];
      if (m === 0xff) {
        o++;
        continue;
      }
      if ((m >= 0xd0 && m <= 0xd9) || m === 0x01) {
        o += 2;
        continue;
      }
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc)
        return {
          format: "jpg",
          height: b.readUInt16BE(o + 5),
          width: b.readUInt16BE(o + 7),
        };
      o += 2 + b.readUInt16BE(o + 2);
    }
    return { format: "jpg" };
  }
  return { format: "inconnu" };
};

const avg = (xs: number[]): number | null =>
  xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : null;

const runCandidate = async (c: Candidate) => {
  const dir = join(OUT, c.name);
  await mkdir(dir, { recursive: true });
  const images: ImageResult[] = [];
  const errors: string[] = [];
  for (let i = 0; i < N; i++) {
    try {
      const t0 = performance.now();
      const pick = await c.fetchOne();
      const ms = Math.round(performance.now() - t0);
      const res = await fetch(pick.url, {
        signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
      });
      if (!res.ok) throw new Error(`téléchargement HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      const info = detect(buf);
      const file = `${String(i).padStart(2, "0")}-${pick.id}.${info.format === "inconnu" ? "bin" : info.format}`;
      await writeFile(join(dir, file), buf);
      const fromApi = pick.width !== undefined && pick.height !== undefined;
      const width = fromApi ? pick.width : info.width;
      const height = fromApi ? pick.height : info.height;
      images.push({
        ...pick,
        width,
        height,
        file: `${c.name}/${file}`,
        format: info.format,
        dimSource: fromApi ? "api" : width ? "fichier" : "inconnu",
        ms,
        suspect: pick.tags.filter((t) => SUSPECT.test(t)),
      });
    } catch (e) {
      errors.push(e instanceof Error ? `${e.name}: ${e.message}` : String(e));
    }
  }
  const known = images.filter((im) => im.width && im.height);
  const formats: Record<string, number> = {};
  for (const im of images) formats[im.format] = (formats[im.format] ?? 0) + 1;
  return {
    name: c.name,
    label: c.label,
    metrics: {
      appels: N,
      ok: images.length,
      tauxErreur: `${Math.round((errors.length / N) * 100)} %`,
      msMoyen: avg(images.map((im) => im.ms)),
      idsUniques: new Set(images.map((im) => im.id)).size,
      largeurMoy: avg(known.map((im) => im.width ?? 0)),
      hauteurMoy: avg(known.map((im) => im.height ?? 0)),
      moinsDe500px: `${known.filter((im) => (im.width ?? 0) < 500).length}/${known.length}`,
      dimsInconnues: images.length - known.length,
      formats: Object.entries(formats)
        .map(([f, n]) => `${f}:${n}`)
        .join(" "),
      avecRace: images.filter((im) => im.breed).length,
      avecTags: images.filter((im) => im.tags.length).length,
      tagsSuspects: images.filter((im) => im.suspect.length).length,
    },
    errors: [...new Set(errors)],
    images,
  };
};

const runMeowFacts = async () => {
  const facts: string[] = [];
  const times: number[] = [];
  const errors: string[] = [];
  for (let i = 0; i < 5; i++) {
    try {
      const t0 = performance.now();
      const json = (await getJson(
        "https://meowfacts.herokuapp.com/?lang=fra",
      )) as { data?: string[] };
      times.push(Math.round(performance.now() - t0));
      facts.push(json.data?.[0] ?? "(vide)");
    } catch (e) {
      errors.push(e instanceof Error ? e.message : String(e));
    }
  }
  return {
    appels: 5,
    ok: facts.length,
    msMoyen: avg(times),
    uniques: new Set(facts).size,
    errors,
    facts,
  };
};

type Result = Awaited<ReturnType<typeof runCandidate>>;
type Meow = Awaited<ReturnType<typeof runMeowFacts>>;

const esc = (s: string): string =>
  s.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);

const renderHtml = (results: Result[], meow: Meow): string => {
  const cols: [string, string][] = [
    ["ok", "OK"],
    ["tauxErreur", "Erreurs"],
    ["msMoyen", "ms moy."],
    ["idsUniques", "IDs uniques"],
    ["largeurMoy", "L moy."],
    ["hauteurMoy", "H moy."],
    ["moinsDe500px", "< 500 px"],
    ["formats", "Formats"],
    ["avecRace", "Race"],
    ["avecTags", "Tags"],
    ["tagsSuspects", "Tags suspects"],
  ];
  const table = `<table><thead><tr><th>API</th>${cols.map(([, h]) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${results
    .map((r) => {
      const m = r.metrics as Record<string, unknown>;
      return `<tr><td><a href="#${r.name}">${esc(r.label)}</a></td>${cols.map(([k]) => `<td>${esc(String(m[k] ?? "—"))}</td>`).join("")}</tr>`;
    })
    .join("")}</tbody></table>`;
  const sections = results
    .map((r) => {
      const figs = r.images
        .map((im) => {
          const isCataas = r.name.startsWith("cataas");
          const meta = im.breed
            ? `🐾 ${esc(im.breed)}`
            : im.tags.length
              ? im.tags.map(esc).join(", ")
              : isCataas
                ? "<em>aucun tag</em>"
                : "";
          const flag = im.suspect.length
            ? `<span class="flag">⚠️ tag suspect : ${im.suspect.map(esc).join(", ")}</span>`
            : "";
          const dims = im.width
            ? `${im.width}×${im.height}${im.dimSource === "fichier" ? " (fichier)" : ""}`
            : "inconnu";
          return `<figure class="${im.suspect.length ? "suspect" : ""}${isCataas ? " cataas" : ""}"><a href="${esc(im.file)}" target="_blank"><img src="${esc(im.file)}" data-remote="${esc(im.url)}" onerror="if(this.dataset.remote){this.src=this.dataset.remote;this.removeAttribute('data-remote')}" alt="Chat ${esc(im.id)}" loading="lazy"></a><figcaption><b>${dims}</b> · ${im.format} · ${im.ms} ms<br>${meta}${flag}</figcaption></figure>`;
        })
        .join("");
      const errs = r.errors.length
        ? `<p class="err">Erreurs : ${r.errors.map(esc).join(" · ")}</p>`
        : "";
      const note = r.name.startsWith("cataas")
        ? "<p class=\"note\">🔍 Critère « safe famille » : vérifier à l'œil le texte incrusté dans l'image (non détectable automatiquement). Les tags suspects sont encadrés en rouge.</p>"
        : "";
      return `<section id="${r.name}"><h2>${esc(r.label)} <small>${r.metrics.ok}/${N} · ${r.metrics.idsUniques} uniques</small></h2>${note}${errs}<div class="grid">${figs}</div></section>`;
    })
    .join("");
  const keyNote = CAT_API_KEY
    ? ""
    : '<p class="note">ℹ️ Pas de <code>CAT_API_KEY</code> dans <code>.env</code> : la variante TheCatAPI avec races n\'a pas été testée. Une clé gratuite sur thecatapi.com ajoute nom de race, origine et tempérament.</p>';
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Banc d'essai chats</title>
<style>
:root{color-scheme:light dark;--bg:#fafaf7;--fg:#1d1d1b;--muted:#6b6b66;--card:#fff;--line:#e3e2dc;--red:#c62828;--accent:#d9480f}
@media (prefers-color-scheme:dark){:root{--bg:#161614;--fg:#ecebe6;--muted:#a3a29b;--card:#22221f;--line:#3a3935;--red:#ff6b6b;--accent:#ff922b}}
body{margin:0;padding:16px;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,sans-serif;max-width:1400px;margin-inline:auto}
h1{margin:.2em 0}h2{border-bottom:2px solid var(--accent);padding-bottom:4px;margin-top:2em}h2 small{color:var(--muted);font-weight:400;font-size:.65em}
a{color:var(--accent)}.wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}th,td{border:1px solid var(--line);padding:6px 8px;text-align:left;white-space:nowrap}th{background:var(--card)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px}
figure{margin:0;background:var(--card);border:1px solid var(--line);border-radius:8px;overflow:hidden}figure.suspect{border:3px solid var(--red)}
img{width:100%;height:180px;object-fit:cover;display:block;background:var(--line)}figure.cataas img{object-fit:contain}
figcaption{padding:6px 8px;font-size:12.5px;color:var(--muted)}figcaption b{color:var(--fg)}.flag{display:block;color:var(--red);font-weight:600}
.note{color:var(--muted)}.err{color:var(--red)}blockquote{margin:6px 0;padding-left:10px;border-left:3px solid var(--accent)}
</style></head><body>
<h1>🐱 Banc d'essai des API de chats</h1><p class="note">${new Date().toLocaleString("fr-FR")} · N=${N} appels par API · timeout ${TIMEOUT_MS / 1000} s</p>${keyNote}
<div class="wrap">${table}</div>
${sections}
<section id="meowfacts"><h2>MeowFacts FR <small>${meow.ok}/5 · ${meow.msMoyen ?? "—"} ms moy. · ${meow.uniques} uniques</small></h2>${meow.errors.length ? `<p class="err">${meow.errors.map(esc).join(" · ")}</p>` : ""}${meow.facts.map((f) => `<blockquote>${esc(f)}</blockquote>`).join("")}</section>
</body></html>`;
};

const main = async () => {
  // on vide le contenu plutôt que le dossier (Windows refuse si un serveur statique l'a pour cwd)
  await mkdir(OUT, { recursive: true });
  for (const entry of await readdir(OUT))
    await rm(join(OUT, entry), { recursive: true, force: true });
  // Les API tournent en parallèle entre elles, les appels d'une même API en série (temps mesurés sans concurrence)
  const [meow, ...results] = await Promise.all([
    runMeowFacts(),
    ...candidates.map(runCandidate),
  ]);
  console.table(Object.fromEntries(results.map((r) => [r.label, r.metrics])));
  for (const r of results)
    if (r.errors.length) console.log(`❌ ${r.label} : ${r.errors.join(" | ")}`);
  console.log(`\n💬 MeowFacts FR : ${meow.ok}/5 OK, ${meow.msMoyen} ms moy.`);
  for (const f of meow.facts) console.log(`   • ${f}`);
  if (!CAT_API_KEY)
    console.log(
      "\nℹ️ Option : ajouter CAT_API_KEY dans .env pour tester les races TheCatAPI.",
    );
  await writeFile(
    join(OUT, "report.json"),
    JSON.stringify(
      {
        date: new Date().toISOString(),
        N,
        timeoutMs: TIMEOUT_MS,
        results,
        meowfacts: meow,
      },
      null,
      2,
    ),
  );
  await writeFile(join(OUT, "index.html"), renderHtml(results, meow));
  console.log(
    `\n✅ ${join(OUT, "report.json")} et ${join(OUT, "index.html")} générés`,
  );
};

// node src/bench.ts --html : régénère la galerie depuis report.json, sans refaire les appels
if (process.argv.includes("--html")) {
  const report = JSON.parse(
    await readFile(join(OUT, "report.json"), "utf8"),
  ) as { results: Result[]; meowfacts: Meow };
  await writeFile(
    join(OUT, "index.html"),
    renderHtml(report.results, report.meowfacts),
  );
  console.log(`✅ ${join(OUT, "index.html")} régénéré`);
} else {
  await main();
}
