import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as path from 'path';
import { Construct } from 'constructs';

export class TemplateApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // =================================================================
    // 1. DynamoDB Table
    // =================================================================
    const itemsTable = new dynamodb.Table(this, 'ItemsTable', {
      tableName: 'template-api-items',
      partitionKey: { name: 'id', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // =================================================================
    // 2. Lambda Function (TypeScript, pre-bundled with esbuild)
    // =================================================================
    const apiFunction = new lambda.Function(this, 'ApiFunction', {
      functionName: 'template-api-handler',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'handler.handler',
      code: lambda.Code.fromAsset(path.join(__dirname, '..', 'lambda', 'api', 'dist')),
      memorySize: 256,
      timeout: cdk.Duration.seconds(30),
      environment: {
        TABLE_NAME: itemsTable.tableName,
        POKEMON_API_URL: 'https://pokeapi.co/api/v2',
      },
      description: 'Template API handler - Items CRUD + PokeAPI',
    });

    // Grant Lambda read/write access to DynamoDB
    itemsTable.grantReadWriteData(apiFunction);

    // =================================================================
    // 3. API Gateway (REST API)
    // =================================================================
    const api = new apigateway.RestApi(this, 'TemplateApi', {
      restApiName: 'template-api',
      description: 'Template REST API with DynamoDB and PokeAPI',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
    });

    const integration = new apigateway.LambdaIntegration(apiFunction);

    // POST /items
    const items = api.root.addResource('items');
    items.addMethod('POST', integration);

    // GET /items/{id}
    const itemById = items.addResource('{id}');
    itemById.addMethod('GET', integration);

    // GET /pokemon/{name}
    const pokemon = api.root.addResource('pokemon');
    const pokemonByName = pokemon.addResource('{name}');
    pokemonByName.addMethod('GET', integration);

    // =================================================================
    // 4. Outputs
    // =================================================================
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'API Gateway base URL',
    });

    new cdk.CfnOutput(this, 'ApiFunctionArn', {
      value: apiFunction.functionArn,
      description: 'API Lambda Function ARN',
    });

    new cdk.CfnOutput(this, 'ItemsTableName', {
      value: itemsTable.tableName,
      description: 'DynamoDB Items Table Name',
    });
  }
}
