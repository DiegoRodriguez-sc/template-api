#!/bin/bash
set -e

echo "Iniciando Build Local..."

echo "Instalando dependencias CDK..."
pnpm install

echo "Compilando TypeScript CDK..."
pnpm run build

echo "Build Local Completado."
