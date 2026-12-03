import type { PricingContext } from './models';

/** Discounts apply group by group in this order; within a group, in the order the codes were given. */
export type Group = 'item' | 'fixed' | 'percent';
export const GROUP_ORDER: Group[] = ['item', 'fixed', 'percent'];

/** One promotion. Checkout never sees these; priceCart runs them. */
export interface Discount {
  code: string;
  group: Group;
  /** Why the code can't be used for this order, or undefined when it can. */
  reject(ctx: PricingContext): string | undefined;
  /** Cents off, given what is left of the total after earlier discounts. */
  amount(ctx: PricingContext, remaining: number): number;
}

export function percentOff(code: string, percent: number, reject: Discount['reject'] = () => undefined): Discount {
  return { code, group: 'percent', reject, amount: (_ctx, remaining) => Math.floor((remaining * percent) / 100) };
}
