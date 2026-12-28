/**
 * Verifica que el runtime de PDF esté completo antes de arrancar la app.
 * Se ejecuta en el build de la imagen y al iniciar el contenedor.
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);

function findPackageRoot(entry, expectedName) {
  let directory = path.dirname(entry);

  while (true) {
    const packageJsonPath = path.join(directory, "package.json");

    if (existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

      if (packageJson.name === expectedName) {
        return directory;
      }
    }

    const parent = path.dirname(directory);

    if (parent === directory) {
      break;
    }

    directory = parent;
  }

  throw new Error(`No se encontró la raíz del paquete ${expectedName}.`);
}

async function main() {
  const coreRoot = findPackageRoot(
    require.resolve("playwright-core"),
    "playwright-core",
  );
  const browsersJsonPath = path.join(coreRoot, "browsers.json");

  if (!existsSync(browsersJsonPath)) {
    throw new Error(
      `Playwright está incompleto: falta ${browsersJsonPath}. Reconstruye la imagen.`,
    );
  }

  const { chromium } = await import("playwright");
  const browsers = JSON.parse(readFileSync(browsersJsonPath, "utf8"));
  const browserRevision = browsers.browsers?.find(
    (browser) => browser.name === "chromium",
  )?.revision;

  const channel = process.env.PLAYWRIGHT_CHANNEL?.trim() || undefined;

  if (!channel) {
    const executablePath = chromium.executablePath();

    if (!existsSync(executablePath)) {
      throw new Error(
        `Chromium de Playwright no está instalado en ${executablePath}. Reconstruye la imagen.`,
      );
    }
  }

  const browser = await chromium.launch({
    headless: true,
    channel,
    args: ["--no-sandbox", "--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(
      "<!doctype html><html><body><h1>DocApp PDF runtime</h1></body></html>",
      { waitUntil: "load" },
    );
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    const magic = Buffer.from(pdf.subarray(0, 5)).toString("ascii");

    if (pdf.byteLength < 1000 || magic !== "%PDF-") {
      throw new Error("Chromium no generó un PDF válido.");
    }

    console.log(
      `Runtime PDF OK (Playwright, Chromium${browserRevision ? ` r${browserRevision}` : ""}).`,
    );
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error("Runtime PDF inválido:", error instanceof Error ? error.message : error);
  process.exit(1);
});
