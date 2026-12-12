import { PaymentEvents, type PaymentEvent } from './payment-events';
import { FakePaymentGateway } from './payments';
import { InMemoryOrderRepository } from './repository';
import { Router } from './router';
import { OrderService } from './service';

/**
 * The order service as the rest of the system (and the tests) use it.
 *
 * handle(method, path, body)  HTTP requests from the mobile app
 * onPaymentEvent(event)       events from the payments team
 * payments                    the payment provider (charges and refunds it was asked for)
 */
export function createApp() {
  const payments = new FakePaymentGateway();
  const service = new OrderService(new InMemoryOrderRepository(), payments);
  const router = new Router(service);
  const events = new PaymentEvents(service);
  return {
    handle: (method: string, path: string, body?: object): [number, unknown] => router.handle(method, path, body),
    onPaymentEvent: (event: PaymentEvent): void => events.handle(event),
    payments,
  };
}
