import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { createItemHandler } from './handlers/items/create-item';
import { getItemHandler } from './handlers/items/get-item';
import { getPokemonHandler } from './handlers/pokemon/get-pokemon';

type RouteHandler = (event: APIGatewayProxyEvent) => Promise<APIGatewayProxyResult>;

interface Route {
  method: string;
  pattern: RegExp;
  handler: RouteHandler;
}

const routes: Route[] = [
  { method: 'POST', pattern: /^\/items$/, handler: createItemHandler },
  { method: 'GET', pattern: /^\/items\/[^/]+$/, handler: getItemHandler },
  { method: 'GET', pattern: /^\/pokemon\/[^/]+$/, handler: getPokemonHandler },
];

export const router = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { httpMethod, path } = event;

  const route = routes.find((r) => r.method === httpMethod && r.pattern.test(path));

  if (!route) {
    return {
      statusCode: 404,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: `Route ${httpMethod} ${path} not found` }),
    };
  }

  return route.handler(event);
};
