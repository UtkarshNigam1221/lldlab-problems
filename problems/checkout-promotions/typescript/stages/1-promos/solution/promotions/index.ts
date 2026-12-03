import { CATALOG } from './catalog';
import type { AppliedDiscount, PricedCart, PricingContext, RejectedCode } from './models';

export function priceCart(ctx: PricingContext): PricedCart {
  const subtotal = ctx.cart.subtotal();
  const discounts: AppliedDiscount[] = [];
  const rejected: RejectedCode[] = [];
  let total = subtotal;
  for (const code of ctx.codes) {
    const d = CATALOG.get(code);
    const reason = d ? d.reject(ctx) : 'Unknown code';
    if (reason || !d) {
      rejected.push({ code, reason: reason ?? 'Unknown code' });
      continue;
    }
    const amount = Math.min(d.amount(ctx, total), total);
    discounts.push({ code, amount });
    total -= amount;
  }
  return { subtotal, discounts, rejected, total };
}
