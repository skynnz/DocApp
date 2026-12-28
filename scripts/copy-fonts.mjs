import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const assets = [
  [
    "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
    "inter-latin-wght-normal.woff2",
  ],
  [
    "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
    "jetbrains-mono-latin-wght-normal.woff2",
  ],
];

const targetDirectory = path.join(process.cwd(), "public", "fonts");
await mkdir(targetDirectory, { recursive: true });

for (const [sourceRelative, targetName] of assets) {
  const source = path.join(process.cwd(), "node_modules", sourceRelative);
  const target = path.join(targetDirectory, targetName);
  await copyFile(source, target);
  console.log(`Fuente copiada a ${path.relative(process.cwd(), target)}`);
}
