/** Sizes a drink can be ordered in. Regular is the default when a request does not say. */
export type Size = 'small' | 'regular' | 'large';

/** A drink: a plain base, or a base with layers on it. */
export interface Drink {
  description(): string;
  priceCents(): number;
  size(): Size;
}

/** What the cafe passes to the drinks module for every order. */
export interface DrinkRequest {
  base: string;
  size?: Size;
  /** Add-on names in the order the customer asked for them. */
  addOns?: string[];
}
