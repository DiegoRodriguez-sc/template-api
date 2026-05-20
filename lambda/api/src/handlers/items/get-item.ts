import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { getItem } from '../../services/item.service';
import { notFound, ok } from '../../utils/response';

export const getItemHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { id } = event.pathParameters ?? {};

  if (!id) {
    return notFound('Item id is required');
  }

  const item = await getItem(id);

  if (!item) {
    return notFound(`Item '${id}' not found`);
  }

  return ok(item);
};
