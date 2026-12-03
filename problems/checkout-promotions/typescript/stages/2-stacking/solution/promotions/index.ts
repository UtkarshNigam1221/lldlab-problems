import { CATALOG } from './catalog';
import { GROUP_ORDER, type Discount } from './discounts';
import type { AppliedDiscount, PricedCart, PricingContext, RejectedCode } from './models';

const MAX_CODES = 2;
const CAP_REASON = 'Discounts are capped at 50% of the subtotal';

/** The codes to apply, in group order, and the ones rejected. */
function choose(ctx: PricingContext): { chosen: Discount[]; rejected: RejectedCode[] } {
  const chosen: Discount[] = [];
  const rejected: RejectedCode[] = [];
  for (const code of new Set(ctx.codes)) {
    const d = CATALOG.get(code);
    const reason = !d ? 'Unknown code' : (d.reject(ctx) ?? (chosen.length >= MAX_CODES ? 'At most two codes per order' : undefined));
    if (reason || !d) rejected.push({ code, reason: reason ?? 'Unknown code' });
    else chosen.push(d);
  }
  return { chosen: GROUP_ORDER.flatMap((g) => chosen.filter((d) => d.group === g)), rejected };
}

/** Apply discounts in order, each to what is left, never taking more than half the subtotal in total. */
function apply(ctx: PricingContext, subtotal: number, list: Discount[], rejected: RejectedCode[]) {
  const cap = Math.floor(subtotal / 2);
  const discounts: AppliedDiscount[] = [];
  let off = 0;
  for (const d of list) {
    const own = d.amount(ctx, subtotal - off);
    const amount = Math.min(own, cap - off);
    // Only the cap took it to nothing; a code worth 0 still applies, as 0.
    if (own > 0 && amount <= 0) {
      rejected.push({ code: d.code, reason: CAP_REASON });
      continue;
    }
    discounts.push({ code: d.code, amount });
    off += amount;
  }
  return { discounts, off };
}

export function priceCart(ctx: PricingContext): PricedCart {
  const subtotal = ctx.cart.subtotal();
  const { chosen, rejected } = choose(ctx);
  const { discounts, off } = apply(ctx, subtotal, chosen, rejected);
  return { subtotal, discounts, rejected, total: subtotal - off };
}
