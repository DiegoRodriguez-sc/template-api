# Template API - Contexto para Claude

## Qué es este proyecto

REST API serverless con AWS CDK. Sirve como template/base para nuevas APIs. Tiene 3 endpoints: dos que hacen CRUD en DynamoDB y uno que llama a la PokeAPI.

## Stack

- **Infraestructura**: AWS CDK v2 (TypeScript)
- **Runtime**: Node.js 20, Lambda, API Gateway REST
- **Base de datos**: DynamoDB (on-demand)
- **Build**: esbuild para bundle del Lambda, tsc para el CDK
- **Gestor de paquetes**: pnpm en la raíz CDK, npm en el Lambda

## Estructura del código

```
bin/template-api.ts           # CDK App entry point (carga .env, crea stack)
lib/template-api-stack.ts     # CDK Stack: DynamoDB + Lambda + API Gateway

lambda/api/src/
  handler.ts                  # Lambda entry point, catch-all de errores
  router.ts                   # Despacha por httpMethod + path (regex)
  handlers/                   # Capa HTTP: parse request, validar input, llamar service
  services/                   # Lógica de negocio pura, sin conocer HTTP ni DynamoDB
  repositories/               # Acceso a DynamoDB (PutCommand, GetCommand)
  clients/                    # Adaptadores externos: DynamoDB SDK singleton, fetch a PokeAPI
  types/index.ts              # Interfaces de dominio: Item, CreateItemInput, Pokemon
  utils/response.ts           # Helpers: ok(), created(), notFound(), badRequest()
```

## Arquitectura limpia

Las dependencias solo van hacia adentro:

```
handlers → services → repositories → clients
```

- Los **handlers** no hablan directo con DynamoDB ni con PokeAPI
- Los **services** no saben que existen HTTP ni DynamoDB
- Los **repositories** solo usan el cliente de Dynamo, no la lógica de negocio
- Los **clients** son adaptadores de infraestructura (SDK de AWS, fetch)

## Convenciones

- Un archivo por clase de responsabilidad: `item.service.ts`, `item.repository.ts`, etc.
- Los handlers exportan una función named (`createItemHandler`, no `default`)
- IDs generados con `crypto.randomUUID()` (built-in Node 20, sin dependencias extra)
- `@aws-sdk/*` marcado como external en esbuild porque ya viene en el runtime de Lambda
- El DynamoDB client es un singleton en `clients/dynamo.client.ts` para reusar conexión entre invocaciones warm

## Variables de entorno del Lambda

| Variable | Origen |
|---|---|
| `TABLE_NAME` | Seteado por CDK desde `itemsTable.tableName` |
| `POKEMON_API_URL` | Seteado por CDK como `https://pokeapi.co/api/v2` |

## Comandos frecuentes

```bash
# Deploy completo
npm run deploy:local

# Solo build Lambda
cd lambda/api && npm run build

# Type-check CDK
npx tsc --noEmit

# Type-check Lambda
cd lambda/api && npx tsc --noEmit
```

## Cómo agregar un nuevo endpoint

1. Crear el handler en `lambda/api/src/handlers/<recurso>/<accion>.ts`
2. Crear o extender el service en `lambda/api/src/services/<recurso>.service.ts`
3. Si hay acceso a datos, crear el repository en `lambda/api/src/repositories/<recurso>.repository.ts`
4. Registrar la ruta en `lambda/api/src/router.ts`
5. Agregar el método en `lib/template-api-stack.ts` con `addMethod('GET/POST/...', integration)`
