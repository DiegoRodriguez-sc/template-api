import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { PokemonNotFoundError } from '../../clients/pokemon.client';
import { getPokemon } from '../../services/pokemon.service';
import { badRequest, notFound, ok } from '../../utils/response';

export const getPokemonHandler = async (event: APIGatewayProxyEvent): Promise<APIGatewayProxyResult> => {
  const { name } = event.pathParameters ?? {};

  if (!name) {
    return badRequest('Pokemon name is required');
  }

  try {
    const pokemon = await getPokemon(name);
    return ok(pokemon);
  } catch (error) {
    if (error instanceof PokemonNotFoundError) {
      return notFound(error.message);
    }
    throw error;
  }
};
