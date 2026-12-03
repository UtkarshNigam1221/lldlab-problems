import type { Cart } from '../cart/cart';
import type { Customer } from '../customers/customer-repo';

/** What checkout passes to priceCart for every order. */
export interface PricingContext {
  cart: Cart;
  /** Codes in the order the customer entered them. */
  codes: string[];
  customer: Customer;
  now: Date;
}

export interface AppliedDiscount {
  code: string;
  /** Cents off. */
  amount: number;
}

export interface RejectedCode {
  code: string;
  reason: string;
}

export interface PricedCart {
  subtotal: number;
  /** In the order they were applied. */
  discounts: AppliedDiscount[];
  rejected: RejectedCode[];
  total: number;
}
