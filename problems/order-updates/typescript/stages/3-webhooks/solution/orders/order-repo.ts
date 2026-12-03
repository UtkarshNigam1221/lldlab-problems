export type OrderStatus = 'placed' | 'shipped' | 'delivered' | 'cancelled';

export interface Order {
  id: string;
  customerId: string;
  /** Cents. */
  total: number;
  status: OrderStatus;
}

export class OrderRepo {
  private readonly orders = new Map<string, Order>();

  has(id: string): boolean {
    return this.orders.has(id);
  }

  get(id: string): Order {
    const order = this.orders.get(id);
    if (!order) throw new Error(`No order ${id}`);
    return { ...order };
  }

  save(order: Order): void {
    this.orders.set(order.id, { ...order });
  }
}
