import { findItemById, saveItem } from '../repositories/item.repository';
import { CreateItemInput, Item } from '../types';

export const createItem = async (input: CreateItemInput): Promise<Item> => {
  const item: Item = {
    id: crypto.randomUUID(),
    name: input.name,
    description: input.description,
    createdAt: new Date().toISOString(),
  };

  await saveItem(item);
  return item;
};

export const getItem = async (id: string): Promise<Item | null> => {
  return findItemById(id);
};
