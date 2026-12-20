import { createBaseDrink } from './base';
import type { Drink, DrinkRequest, Size } from './models';

/** The price of a scaled layer, adjusted for the size of the drink it wraps. */
function scaledPrice(cents: number, size: Size): number {
  if (size === 'small') return cents / 2;
  if (size === 'large') return cents * 2;
  return cents;
}

/** One layer on a drink: adds its label and price, and forwards the size of the drink it wraps. */
abstract class AddOn implements Drink {
  constructor(
    private readonly inner: Drink,
    private readonly label: string,
    private readonly cents: number,
    private readonly scaled: boolean,
  ) {}

  description(): string {
    return `${this.inner.description()}, ${this.label}`;
  }

  priceCents(): number {
    const extra = this.scaled ? scaledPrice(this.cents, this.inner.size()) : this.cents;
    return this.inner.priceCents() + extra;
  }

  size(): Size {
    return this.inner.size();
  }
}

class ExtraShot extends AddOn {
  constructor(inner: Drink) {
    super(inner, 'Extra Shot', 80, true);
  }
}

class OatMilk extends AddOn {
  constructor(inner: Drink) {
    super(inner, 'Oat Milk', 60, true);
  }
}

class VanillaSyrup extends AddOn {
  constructor(inner: Drink) {
    super(inner, 'Vanilla Syrup', 50, false);
  }
}

class PumpkinSpice extends AddOn {
  constructor(inner: Drink) {
    super(inner, 'Pumpkin Spice', 70, true);
  }
}

class Cinnamon extends AddOn {
  constructor(inner: Drink) {
    super(inner, 'Cinnamon', 30, false);
  }
}

const ADD_ONS: Record<string, (drink: Drink) => Drink> = {
  'extra-shot': (drink) => new ExtraShot(drink),
  'oat-milk': (drink) => new OatMilk(drink),
  'vanilla-syrup': (drink) => new VanillaSyrup(drink),
  'pumpkin-spice': (drink) => new PumpkinSpice(drink),
  cinnamon: (drink) => new Cinnamon(drink),
};

export function buildDrink(request: DrinkRequest): Drink {
  let drink = createBaseDrink(request.base, request.size ?? 'regular');
  for (const name of request.addOns ?? []) {
    const add = ADD_ONS[name];
    if (!add) throw new Error(`unknown add-on: ${name}`);
    drink = add(drink);
  }
  return drink;
}
