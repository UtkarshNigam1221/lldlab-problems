import { percentOff, type Discount } from './discounts';
import type { PricingContext } from './models';

const coffees = (ctx: PricingContext) => ctx.cart.items().find((i) => i.sku === 'coffee');

const isWeekend = (d: Date) => d.getUTCDay() === 0 || d.getUTCDay() === 6;
const FLAT500_ENDS = Date.UTC(2027, 0, 1);

/** Every promotion by code. A new promotion is a new entry. */
export const CATALOG = new Map<string, Discount>([
  ['SAVE10', percentOff('SAVE10', 10)],
  [
    'FLAT500',
    {
      code: 'FLAT500',
      group: 'fixed',
      reject: (ctx) =>
        ctx.now.getTime() >= FLAT500_ENDS ? 'FLAT500 expired' : ctx.cart.subtotal() < 2000 ? 'FLAT500 needs an order of at least 2000' : undefined,
      amount: (_ctx, remaining) => Math.min(500, remaining),
    },
  ],
  [
    'BOGO-COFFEE',
    {
      code: 'BOGO-COFFEE',
      group: 'item',
      reject: (ctx) => ((coffees(ctx)?.qty ?? 0) < 2 ? 'BOGO-COFFEE needs two coffees in the cart' : undefined),
      amount: (ctx) => {
        const c = coffees(ctx)!;
        return Math.floor(c.qty / 2) * c.price;
      },
    },
  ],
  ['WEEKEND20', percentOff('WEEKEND20', 20, (ctx) => (isWeekend(ctx.now) ? undefined : 'WEEKEND20 is only valid on weekends'))],
]);
