import type { Drink, Size } from './models';

const BASES: Record<string, { description: string; prices: Record<Size, number> }> = {
  espresso: { description: 'Espresso', prices: { small: 200, regular: 250, large: 300 } },
  latte: { description: 'Latte', prices: { small: 350, regular: 400, large: 450 } },
  cappuccino: { description: 'Cappuccino', prices: { small: 400, regular: 450, large: 500 } },
};

class BaseDrink implements Drink {
  constructor(
    private readonly label: string,
    private readonly cents: number,
    private readonly drinkSize: Size,
  ) {}

  description(): string {
    return this.label;
  }

  priceCents(): number {
    return this.cents;
  }

  size(): Size {
    return this.drinkSize;
  }
}

/** A plain drink with nothing layered on it. */
export function createBaseDrink(base: string, size: Size = 'regular'): Drink {
  const found = BASES[base];
  if (!found) throw new Error(`unknown drink: ${base}`);
  const cents = found.prices[size];
  if (cents === undefined) throw new Error(`unknown size: ${size}`);
  return new BaseDrink(found.description, cents, size);
}
