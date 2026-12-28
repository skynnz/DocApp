#!/bin/sh
set -eu

echo "Verificando runtime de exportación PDF..."
node scripts/check-pdf-runtime.mjs

echo "Aplicando migraciones..."
node scripts/migrate.mjs

echo "Verificando administrador inicial..."
node scripts/bootstrap-admin.mjs

echo "Iniciando DocApp..."
exec node server.js
