export interface PaymentGateway {
  charge(orderId: number, amount: number): void;
  refund(orderId: number, amount: number): void;
}

/**
 * Stands in for the payment provider: records every call instead of moving money.
 *
 * charge() only starts a payment; the provider reports a failed payment later, as an event.
 */
export class FakePaymentGateway implements PaymentGateway {
  readonly charges: [number, number][] = [];
  readonly refunds: [number, number][] = [];

  charge(orderId: number, amount: number): void {
    this.charges.push([orderId, amount]);
  }

  refund(orderId: number, amount: number): void {
    this.refunds.push([orderId, amount]);
  }
}
