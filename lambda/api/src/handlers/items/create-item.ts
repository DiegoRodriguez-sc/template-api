import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { createItem } from '../../services/item.service';
import { CreateItemInput } from '../../types';
import { badRequest, created } from '../../utils/response';

export const createItemHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  if (!event.body) {
    return badRequest('Request body is required');
  }

  let input: CreateItemInput;
  try {
    input = JSON.parse(event.body) as CreateItemInput;
  } catch {
    return badRequest('Invalid JSON body');
  }

  if (!input.name || typeof input.name !== 'string' || input.name.trim() === '') {
    return badRequest('name is required and must be a non-empty string');
  }

  const item = await createItem({ name: input.name.trim(), description: input.description });
  return created(item);
};
