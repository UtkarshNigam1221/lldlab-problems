export type Tier = 'standard' | 'gold';

export interface Customer {
  id: string;
  tier: Tier;
}

export class CustomerRepo {
  private readonly customers = new Map<string, Customer>();

  add(id: string, tier: Tier): void {
    this.customers.set(id, { id, tier });
  }

  /** Unknown customers (guests) are standard. */
  get(id: string): Customer {
    return this.customers.get(id) ?? { id, tier: 'standard' };
  }
}
