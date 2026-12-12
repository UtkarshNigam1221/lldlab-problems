import type { OrderService } from './service';

export interface PaymentEvent {
  type: string;
  orderId: number;
}

/**
 * Consumes events from the payments team, e.g. { type: 'payment_failed', orderId: 3 }.
 *
 * Payments delivers every event at least once: the same event can arrive more than once.
 */
export class PaymentEvents {
  constructor(private readonly service: OrderService) {}

  handle(event: PaymentEvent): void {
    if (event.type === 'payment_failed') {
      this.service.paymentFailed(event.orderId);
    }
  }
}
