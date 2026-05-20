const BASE_URL = process.env.POKEMON_API_URL ?? 'https://pokeapi.co/api/v2';

export interface PokemonApiResponse {
  id: number;
  name: string;
  height: number;
  weight: number;
  types: Array<{ type: { name: string } }>;
  sprites: { front_default: string };
}

export class PokemonNotFoundError extends Error {
  constructor(name: string) {
    super(`Pokemon '${name}' not found`);
    this.name = 'PokemonNotFoundError';
  }
}

export const fetchPokemon = async (name: string): Promise<PokemonApiResponse> => {
  const response = await fetch(`${BASE_URL}/pokemon/${name}`);

  if (response.status === 404) {
    throw new PokemonNotFoundError(name);
  }

  if (!response.ok) {
    throw new Error(`PokeAPI error: ${response.status} ${response.statusText}`);
  }

  return response.json() as Promise<PokemonApiResponse>;
};
