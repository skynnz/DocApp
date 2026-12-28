/**
 * Next.js standalone solo traza los archivos JS que importa.
 * Playwright necesita archivos de datos (browsers.json) y otros assets que
 * no se detectan con el tracing normal de pnpm. Este script completa el
 * standalone para que la imagen final sea autosuficiente.
 */
import {
  chmod,
  cp,
  mkdir,
  readFile,
  readdir,
  rm,
} from "node:fs/promises";
import {
  existsSync,
  readFileSync,
  realpathSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const projectRoot = process.cwd();
const standaloneRoot = path.join(projectRoot, ".next", "standalone");
const standaloneModules = path.join(standaloneRoot, "node_modules");
const pnpmStore = path.join(standaloneModules, ".pnpm");

if (!existsSync(path.join(standaloneRoot, "server.js"))) {
  throw new Error(
    "No existe .next/standalone/server.js. Ejecuta next build antes de preparar el standalone.",
  );
}

const projectRequire = createRequire(path.join(projectRoot, "package.json"));

function findPackageRoot(entry, expectedName) {
  let directory = path.dirname(entry);

  while (true) {
    const packageJsonPath = path.join(directory, "package.json");

    if (existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8"));

      if (packageJson.name === expectedName) {
        return realpathSync(directory);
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

async function copyPackage(name, { toPnpmStore = false } = {}) {
  const source = findPackageRoot(projectRequire.resolve(name), name);
  const packageJson = JSON.parse(
    await readFile(path.join(source, "package.json"), "utf8"),
  );
  const destinations = [];

  if (toPnpmStore) {
    if (existsSync(pnpmStore)) {
      const entries = await readdir(pnpmStore, { withFileTypes: true });

      for (const entry of entries) {
        if (!entry.isDirectory()) {
          continue;
        }

        if (!entry.name.startsWith(`${name}@`)) {
          continue;
        }

        destinations.push(
          path.join(pnpmStore, entry.name, "node_modules", name),
        );
      }
    }

    if (destinations.length === 0) {
      destinations.push(
        path.join(
          pnpmStore,
          `${name}@${packageJson.version}`,
          "node_modules",
          name,
        ),
      );
    }
  } else {
    destinations.push(path.join(standaloneModules, name));
  }

  for (const destination of destinations) {
    await rm(destination, { recursive: true, force: true });
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(source, destination, { recursive: true, force: true });
    console.log(
      `  ${name} -> ${path.relative(standaloneRoot, destination)}`,
    );
  }

  return { destinations, packageJson };
}

async function ensureRootEntry(name, destination) {
  const rootPath = path.join(standaloneModules, name);

  if (existsSync(rootPath)) {
    return;
  }

  try {
    const { symlink } = await import("node:fs/promises");
    await symlink(
      path.relative(standaloneModules, destination),
      rootPath,
      "junction",
    );
  } catch {
    await cp(destination, rootPath, { recursive: true, force: true });
  }
}

console.log("Preparando dependencias de runtime en el standalone...");

const playwright = await copyPackage("playwright", { toPnpmStore: true });
const playwrightCore = await copyPackage("playwright-core", {
  toPnpmStore: true,
});

await ensureRootEntry("playwright", playwright.destinations[0]);
await ensureRootEntry("playwright-core", playwrightCore.destinations[0]);

// Los scripts de migraciones se ejecutan con Node, fuera del bundle de Next.
await copyPackage("drizzle-orm");
await copyPackage("postgres");

// Copiar los scripts de arranque y las migraciones al standalone.
const runtimeScripts = [
  "migrate.mjs",
  "bootstrap-admin.mjs",
  "check-pdf-runtime.mjs",
  "entrypoint.sh",
];

await mkdir(path.join(standaloneRoot, "scripts"), { recursive: true });

for (const script of runtimeScripts) {
  const source = path.join(projectRoot, "scripts", script);
  const destination = path.join(standaloneRoot, "scripts", script);

  if (!existsSync(source)) {
    throw new Error(`Falta el script requerido: ${source}`);
  }

  await cp(source, destination, { force: true });
}

await chmod(path.join(standaloneRoot, "scripts", "entrypoint.sh"), 0o755);
await rm(path.join(standaloneRoot, "drizzle"), {
  recursive: true,
  force: true,
});
await cp(path.join(projectRoot, "drizzle"), path.join(standaloneRoot, "drizzle"), {
  recursive: true,
  force: true,
});

// Verificación final: el mismo tipo de resolución que usará el contenedor.
const standaloneRequire = createRequire(
  path.join(standaloneRoot, "package.json"),
);
const coreRoot = findPackageRoot(
  standaloneRequire.resolve("playwright-core"),
  "playwright-core",
);

if (!existsSync(path.join(coreRoot, "browsers.json"))) {
  throw new Error(
    `Playwright está incompleto: falta ${path.join(coreRoot, "browsers.json")}`,
  );
}

const playwrightApi = standaloneRequire("playwright");

if (!playwrightApi.chromium) {
  throw new Error("Playwright no expone chromium en el standalone.");
}

standaloneRequire.resolve("@node-rs/argon2");
standaloneRequire.resolve("postgres");
standaloneRequire.resolve("drizzle-orm/postgres-js/migrator");

console.log("Standalone listo: Playwright, browsers.json y scripts verificados.");
