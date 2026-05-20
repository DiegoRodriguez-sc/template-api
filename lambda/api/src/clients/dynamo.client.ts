import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

let client: DynamoDBDocumentClient | null = null;

export const getDynamoClient = (): DynamoDBDocumentClient => {
  if (!client) {
    client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
  }
  return client;
};
