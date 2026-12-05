import type { Order } from './models';

/**
 * Storage only: stores and finds orders. No business rules live here.
 *
 * Like a database, it hands out copies: changing an order changes nothing until it is saved.
 */
export class InMemoryOrderRepository {
  private readonly orders = new Map<number, Order>();
  private nextId = 1;

  add(customer: string, amount: number): Order {
    const order: Order = { id: this.nextId, customer, amount, status: 'placed' };
    this.orders.set(order.id, order);
    this.nextId += 1;
    return { ...order };
  }

  /** The order, or undefined if there is no such order. */
  get(orderId: number): Order | undefined {
    const order = this.orders.get(orderId);
    return order === undefined ? undefined : { ...order };
  }

  save(order: Order): void {
    this.orders.set(order.id, { ...order });
  }

  listByCustomer(customer: string): Order[] {
    return [...this.orders.values()].filter((o) => o.customer === customer).map((o) => ({ ...o }));
  }
}
