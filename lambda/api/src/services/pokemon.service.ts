import { fetchPokemon } from '../clients/pokemon.client';
import { Pokemon } from '../types';

export const getPokemon = async (name: string): Promise<Pokemon> => {
  const data = await fetchPokemon(name.toLowerCase());

  return {
    id: data.id,
    name: data.name,
    height: data.height,
    weight: data.weight,
    types: data.types.map((t) => t.type.name),
    sprite: data.sprites.front_default,
  };
};
