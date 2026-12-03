import type { PricedCart } from '../promotions/models';

export interface Receipt extends PricedCart {
  cartId: string;
  customerId: string;
}

export class OrderRepo {
  private readonly receipts: Receipt[] = [];

  save(receipt: Receipt): void {
    this.receipts.push(receipt);
  }

  all(): Receipt[] {
    return [...this.receipts];
  }
}
