import { createApp } from '../orders/app';

const failed = (orderId: number) => ({ type: 'payment_failed', orderId });

function withOrders(...amounts: number[]) {
  const app = createApp();
  for (const amount of amounts) app.handle('POST', '/orders', { customer: 'ana', amount });
  return app;
}

const statusOf = (app: ReturnType<typeof createApp>, orderId: number) =>
  (app.handle('GET', `/orders/${orderId}`)[1] as { status: string }).status;

test('a failed payment cancels the order', () => {
  const app = withOrders(800);
  app.onPaymentEvent(failed(1));
  assertEqual(app.handle('GET', '/orders/1'), [200, { id: 1, customer: 'ana', amount: 800, status: 'cancelled' }]);
});

test('a failed payment is not refunded', () => {
  const app = withOrders(800);
  app.onPaymentEvent(failed(1));
  assertEqual(app.payments.refunds, []);
});

test('the same event delivered twice is handled once', () => {
  const app = withOrders(800);
  app.onPaymentEvent(failed(1));
  app.onPaymentEvent(failed(1));
  assertEqual([statusOf(app, 1), app.payments.refunds], ['cancelled', []]);
});

test('a failed payment for an order the customer cancelled changes nothing', () => {
  const app = withOrders(800);
  app.handle('POST', '/orders/1/cancel');
  app.onPaymentEvent(failed(1));
  assertEqual(app.payments.refunds, [[1, 800]]);
});

test("after a failed payment the customer can't cancel, or be refunded", () => {
  const app = withOrders(800);
  app.onPaymentEvent(failed(1));
  assertEqual(app.handle('POST', '/orders/1/cancel'), [400, { error: 'already cancelled' }]);
  assertEqual(app.payments.refunds, []);
});

test('revenue ignores orders whose payment failed', () => {
  const app = withOrders(800, 200);
  app.onPaymentEvent(failed(1));
  assertEqual(app.handle('GET', '/customers/ana/revenue'), [200, { revenue: 200 }]);
});

test('other payment events change nothing', () => {
  const app = withOrders(800);
  app.onPaymentEvent({ type: 'payment_succeeded', orderId: 1 });
  assertEqual([statusOf(app, 1), app.payments.refunds], ['placed', []]);
});
