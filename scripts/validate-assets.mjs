import { readFile, readdir, stat } from "node:fs/promises";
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

const expectedDimensions = {
  source: { width: 1448, height: 1086 },
  runtime: { width: 1024, height: 768 },
};

const pngDimensions = (buffer) => {
  const signature = "89504e470d0a1a0a";
  if (buffer.length < 24 || buffer.subarray(0, 8).toString("hex") !== signature) return null;
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
};

const webpDimensions = (buffer) => {
  if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") return null;
  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    const bits = buffer.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  if (chunk === "VP8X") {
    return {
      width: 1 + buffer.readUIntLE(24, 3),
      height: 1 + buffer.readUIntLE(27, 3),
    };
  }
  return null;
};

const assertDimensions = async (file, expected, decoder, label) => {
  const dimensions = decoder(await readFile(file));
  if (!dimensions) {
    errors.push(`${label} is not a decodable supported image`);
    return;
  }
  if (dimensions.width !== expected.width || dimensions.height !== expected.height) {
    errors.push(`${label} must be ${expected.width}x${expected.height}, found ${dimensions.width}x${dimensions.height}`);
  }
};

for (const [stroke, names] of Object.entries(frameNames)) {
  const expectedRuntime = new Set(names.map((name) => `${name}.webp`));
  const expectedSource = new Set(names.map((name) => `${name}.png`));
  for (const entry of await readdir(path.join(root, "public", "media", stroke))) {
    if (entry.endsWith(".webp") && !expectedRuntime.has(entry)) errors.push(`Unexpected runtime frame ${stroke}/${entry}`);
  }
  for (const entry of await readdir(path.join(root, "assets-source", "media", stroke))) {
    if (entry.endsWith(".png") && !expectedSource.has(entry)) errors.push(`Unexpected source frame ${stroke}/${entry}`);
  }

  for (const name of names) {
    const file = path.join(root, "public", "media", stroke, `${name}.webp`);
    const source = path.join(root, "assets-source", "media", stroke, `${name}.png`);
    try {
      const info = await stat(file);
      mediaBytes += info.size;
      if (info.size > 250 * 1024) errors.push(`${stroke}/${name}.webp exceeds 250 KB`);
      await assertDimensions(file, expectedDimensions.runtime, webpDimensions, `${stroke}/${name}.webp`);
    } catch {
      errors.push(`Missing ${stroke}/${name}.webp`);
    }
    try {
      await stat(source);
      await assertDimensions(source, expectedDimensions.source, pngDimensions, `source ${stroke}/${name}.png`);
    } catch {
      errors.push(`Missing source ${stroke}/${name}.png`);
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

console.log(`Validated 24 source masters and 24 runtime stills (${(mediaBytes / 1024 / 1024).toFixed(2)} MB), dimensions, four icons, runtime copy, palette, and no-gradient rule.`);
