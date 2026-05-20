#!/bin/bash
set -e

echo "Iniciando Despliegue Local..."

if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

echo "Building Lambda..."
cd lambda/api
npm install
npm run build
cd ../..

./scripts/build_local.sh

echo "Desplegando Stack..."
npx cdk deploy --require-approval never

echo "Despliegue Completado."
