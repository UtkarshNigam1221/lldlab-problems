import { buildDrink } from '../drinks/drinks';
import type { DrinkRequest } from '../drinks/models';

export type { Size } from '../drinks/models';

export interface Receipt {
  description: string;
  priceCents: number;
}

/** The cafe counter as the till (and the tests) use it. How a drink is built is entirely the drinks module's business. */
export function createCafe() {
  return {
    /** Orders a drink by base name, with any add-ons in the order given. Size defaults to regular. */
    order(request: DrinkRequest): Receipt {
      const drink = buildDrink({ ...request, addOns: request.addOns ? [...request.addOns] : undefined });
      return { description: drink.description(), priceCents: drink.priceCents() };
    },
  };
}
