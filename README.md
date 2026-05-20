# Template API

REST API template built with AWS CDK, Lambda (TypeScript), DynamoDB, and a third-party HTTP integration (PokeAPI). Intended as a starting point for new serverless APIs with clean architecture.

## Architecture

```
API Gateway (REST)
    └── Lambda (single handler with internal router)
            ├── POST /items       → DynamoDB PutItem
            ├── GET  /items/{id}  → DynamoDB GetItem
            └── GET  /pokemon/{name} → PokeAPI (https://pokeapi.co)
```

### Layer structure

```
lambda/api/src/
├── handler.ts          # Lambda entry point
├── router.ts           # Routes requests by method + path
├── handlers/           # HTTP layer: parse, validate, respond
├── services/           # Business logic
├── repositories/       # DynamoDB access
├── clients/            # External adapters (DynamoDB SDK, PokeAPI fetch)
├── types/              # Domain interfaces
└── utils/response.ts   # HTTP response helpers
```

Dependencies flow inward: `handlers → services → repositories → clients`

## Prerequisites

- Node.js 20+
- AWS CLI configured (`aws configure`)
- AWS CDK installed (`npm i -g aws-cdk`)
- `pnpm` for root CDK dependencies

## Setup

```bash
cp .env.example .env
# Edit .env with your AWS account and region
```

## Deploy

```bash
npm run deploy:local
```

This will:
1. Install Lambda dependencies and bundle with esbuild
2. Compile CDK TypeScript
3. Run `cdk deploy`

## Local Lambda build only

```bash
cd lambda/api
npm install
npm run build
```

## Endpoints

### POST /items

Creates an item in DynamoDB.

**Request**
```json
{ "name": "My item", "description": "Optional description" }
```

**Response 201**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My item",
  "description": "Optional description",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

---

### GET /items/{id}

Fetches an item from DynamoDB by ID.

**Response 200**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "My item",
  "createdAt": "2026-01-01T00:00:00.000Z"
}
```

**Response 404**
```json
{ "error": "Item '...' not found" }
```

---

### GET /pokemon/{name}

Proxies a request to [PokeAPI](https://pokeapi.co) and returns a simplified response.

**Response 200**
```json
{
  "id": 25,
  "name": "pikachu",
  "height": 4,
  "weight": 60,
  "types": ["electric"],
  "sprite": "https://raw.githubusercontent.com/..."
}
```

**Response 404**
```json
{ "error": "Pokemon 'xyz' not found" }
```

## Infrastructure (CDK)

Defined in [lib/template-api-stack.ts](lib/template-api-stack.ts):

| Resource | Details |
|---|---|
| DynamoDB Table | `template-api-items`, PK: `id` (String), on-demand billing |
| Lambda | `template-api-handler`, Node.js 20.x, 256 MB, 30s timeout |
| API Gateway | REST API with CORS enabled |

## Project structure

```
template_api/
├── bin/template-api.ts         # CDK App entry point
├── lib/template-api-stack.ts   # CDK Stack definition
├── lambda/api/                 # Lambda function source
│   ├── src/                    # TypeScript source
│   └── dist/                   # esbuild output (gitignored)
├── scripts/
│   ├── build_local.sh
│   └── deploy_local.sh
├── cdk.json
└── package.json
```
