import { createBaseDrink } from './base';
import type { Drink, DrinkRequest } from './models';

// The cafe calls this for every order. Design the drinks behind it.
export function buildDrink(request: DrinkRequest): Drink {
  return createBaseDrink(request.base, request.size ?? 'regular');
}
