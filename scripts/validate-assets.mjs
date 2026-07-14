import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const frameNames = {
  forehand: ["00-ready", "01-read", "02-split", "03-turn", "04-move", "05-space", "06-strike", "07-recover"],
  backhand: ["00-ready", "01-read", "02-split", "03-turn", "04-move", "05-space", "06-strike", "07-recover"],
  serve: ["00-ready", "01-set", "02-start", "03-toss", "04-coil", "05-drive", "06-strike", "07-recover"],
};

const errors = [];
let mediaBytes = 0;
for (const [stroke, names] of Object.entries(frameNames)) {
  for (const name of names) {
    const file = path.join(root, "public", "media", stroke, `${name}.webp`);
    try {
      const info = await stat(file);
      mediaBytes += info.size;
      if (info.size > 250 * 1024) errors.push(`${stroke}/${name}.webp exceeds 250 KB`);
    } catch {
      errors.push(`Missing ${stroke}/${name}.webp`);
    }
  }
}
if (mediaBytes > 6 * 1024 * 1024) errors.push(`Training media exceeds 6 MB (${mediaBytes} bytes)`);

for (const icon of ["icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png"]) {
  try { await stat(path.join(root, "public", "icons", icon)); }
  catch { errors.push(`Missing icons/${icon}`); }
}

const runtimeFiles = [
  "src/App.tsx",
  "src/content/curriculum.ts",
  "src/session.ts",
  "src/styles.css",
  "index.html",
  "vite.config.mjs",
];
const banned = /jannik|sinner|roland\s*-?\s*garros/i;
for (const file of runtimeFiles) {
  const content = await readFile(path.join(root, file), "utf8");
  if (banned.test(content)) errors.push(`Runtime copy contains a prohibited name in ${file}`);
}

const css = await readFile(path.join(root, "src", "styles.css"), "utf8");
if (/gradient\s*\(/i.test(css)) errors.push("Runtime CSS contains a gradient");

const luminance = (hex) => {
  const channels = hex.match(/[a-f\d]{2}/gi).map((value) => Number.parseInt(value, 16) / 255).map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};
const contrast = (a, b) => {
  const [lighter, darker] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
};
if (contrast("#AB3D16", "#FFFFFF") < 4.5) errors.push("Strong accent fails normal-text contrast on white");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

console.log(`Validated 24 stills (${(mediaBytes / 1024 / 1024).toFixed(2)} MB), four icons, runtime copy, palette, and no-gradient rule.`);
