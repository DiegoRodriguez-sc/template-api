import { APIGatewayProxyResult } from 'aws-lambda';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const ok = <T>(data: T, statusCode = 200): APIGatewayProxyResult => ({
  statusCode,
  headers: JSON_HEADERS,
  body: JSON.stringify(data),
});

export const created = <T>(data: T): APIGatewayProxyResult => ok(data, 201);

export const notFound = (message: string): APIGatewayProxyResult => ({
  statusCode: 404,
  headers: JSON_HEADERS,
  body: JSON.stringify({ error: message }),
});

export const badRequest = (message: string): APIGatewayProxyResult => ({
  statusCode: 400,
  headers: JSON_HEADERS,
  body: JSON.stringify({ error: message }),
});

export const internalError = (message = 'Internal server error'): APIGatewayProxyResult => ({
  statusCode: 500,
  headers: JSON_HEADERS,
  body: JSON.stringify({ error: message }),
});
