import { InvalidRequest, NotFound, type Order } from './models';
import type { PaymentGateway } from './payments';
import type { InMemoryOrderRepository } from './repository';

/** The order rules: placing, cancelling (with refunds) and revenue. Every caller goes through here. */
export class OrderService {
  constructor(
    readonly repo: InMemoryOrderRepository,
    readonly payments: PaymentGateway,
  ) {}

  place(customer: string, amount: number): Order {
    if (amount <= 0) throw new InvalidRequest('amount must be positive');
    const order = this.repo.add(customer, amount);
    this.payments.charge(order.id, order.amount);
    return order;
  }

  get(orderId: number): Order {
    const order = this.repo.get(orderId);
    if (order === undefined) throw new NotFound(String(orderId));
    return order;
  }

  cancel(orderId: number): Order {
    const order = this.get(orderId);
    if (order.status === 'cancelled') throw new InvalidRequest('already cancelled');
    order.status = 'cancelled';
    this.repo.save(order);
    this.payments.refund(order.id, order.amount);
    return order;
  }

  revenue(customer: string): number {
    return this.repo
      .listByCustomer(customer)
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.amount, 0);
  }
}
