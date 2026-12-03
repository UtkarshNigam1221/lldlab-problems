/** Loyalty points per customer. */
export class LoyaltyLedger {
  private readonly balances = new Map<string, number>();

  award(customerId: string, points: number): void {
    this.balances.set(customerId, this.balance(customerId) + points);
  }

  balance(customerId: string): number {
    return this.balances.get(customerId) ?? 0;
  }
}
