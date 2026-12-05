// Agrandit un GIF en MP4 avec ffmpeg : WhatsApp affiche les médias à leur taille réelle,
// un GIF de 430 px y paraît minuscule. Repli sur le GIF d'origine si ffmpeg échoue ou manque.
import { spawn } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const TARGET_WIDTH = 960;
const TIMEOUT_MS = 60_000;

export interface Media {
  buffer: Buffer;
  filename: string;
  mimeType: string;
}

const runFfmpeg = (args: string[]): Promise<void> =>
  new Promise((resolve, reject) => {
    const proc = spawn("ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    proc.stderr.on("data", (d: Buffer) => (stderr += d.toString()));
    const timer = setTimeout(() => proc.kill("SIGKILL"), TIMEOUT_MS);
    proc.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    proc.on("close", (code) => {
      clearTimeout(timer);
      if (code === 0) resolve();
      else
        reject(
          new Error(
            `ffmpeg code ${code} : ${stderr.trim().split("\n").at(-1) ?? ""}`,
          ),
        );
    });
  });

export const upscaleGif = async (gif: Media): Promise<Media> => {
  const dir = await mkdtemp(join(tmpdir(), "chat-du-jour-"));
  try {
    const input = join(dir, "in.gif");
    const output = join(dir, "out.mp4");
    await writeFile(input, gif.buffer);
    await runFfmpeg([
      "-y",
      "-i",
      input,
      // Agrandit jusqu'à 960 px de large (jamais de réduction), hauteur paire pour H.264
      "-vf",
      `scale='max(iw,${TARGET_WIDTH})':-2:flags=lanczos,format=yuv420p`,
      "-c:v",
      "libx264",
      "-preset",
      "veryfast",
      "-crf",
      "23",
      "-movflags",
      "+faststart",
      "-an",
      output,
    ]);
    return {
      buffer: await readFile(output),
      filename: gif.filename.replace(/\.gif$/i, "") + ".mp4",
      mimeType: "video/mp4",
    };
  } catch (e) {
    console.warn(
      `⚠️ Agrandissement impossible (${e instanceof Error ? e.message : String(e)}), envoi du GIF d'origine`,
    );
    return gif;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
};
