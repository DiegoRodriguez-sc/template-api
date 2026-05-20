import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { getDynamoClient } from '../clients/dynamo.client';
import { Item } from '../types';

const TABLE_NAME = process.env.TABLE_NAME!;

export const saveItem = async (item: Item): Promise<void> => {
  await getDynamoClient().send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: item,
    }),
  );
};

export const findItemById = async (id: string): Promise<Item | null> => {
  const result = await getDynamoClient().send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { id },
    }),
  );

  return (result.Item as Item) ?? null;
};
