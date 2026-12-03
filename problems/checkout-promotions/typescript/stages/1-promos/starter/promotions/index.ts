import type { PricedCart, PricingContext } from './models';

// Checkout calls this for every order. Design the promotions behind it.
export function priceCart(ctx: PricingContext): PricedCart {
  const subtotal = ctx.cart.subtotal();
  return { subtotal, discounts: [], rejected: [], total: subtotal };
}
