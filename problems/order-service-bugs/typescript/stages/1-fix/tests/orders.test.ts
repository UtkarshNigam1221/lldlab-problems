import { createApp } from '../orders/app';

function withOrders(...amounts: number[]) {
  const app = createApp();
  for (const amount of amounts) app.handle('POST', '/orders', { customer: 'ana', amount });
  return app;
}

const statusOf = (app: ReturnType<typeof createApp>, orderId: number) =>
  (app.handle('GET', `/orders/${orderId}`)[1] as { status: string }).status;

test('placing an order returns its id and charges the customer', () => {
  const app = createApp();
  assertEqual(app.handle('POST', '/orders', { customer: 'ana', amount: 1200 }), [201, { id: 1 }]);
  assertEqual(app.payments.charges, [[1, 1200]]);
});

test('an invalid amount is a 400', () => {
  assertEqual(createApp().handle('POST', '/orders', { customer: 'ana', amount: 0 }), [400, { error: 'amount must be positive' }]);
});

test('an existing order can be fetched', () => {
  const app = withOrders(900);
  assertEqual(app.handle('GET', '/orders/1'), [200, { id: 1, customer: 'ana', amount: 900, status: 'placed' }]);
});

test('an unknown order is a 404', () => {
  assertEqual(createApp().handle('GET', '/orders/42'), [404, { error: 'not found' }]);
});

test('cancelling an unknown order is a 404', () => {
  assertEqual(createApp().handle('POST', '/orders/42/cancel'), [404, { error: 'not found' }]);
});

test('a cancelled order is refunded and shows as cancelled', () => {
  const app = withOrders(500);
  assertEqual(app.handle('POST', '/orders/1/cancel'), [200, { status: 'cancelled' }]);
  assertEqual(statusOf(app, 1), 'cancelled');
  assertEqual(app.payments.refunds, [[1, 500]]);
});

test('an order can only be cancelled, and refunded, once', () => {
  const app = withOrders(500);
  app.handle('POST', '/orders/1/cancel');
  assertEqual(app.handle('POST', '/orders/1/cancel'), [400, { error: 'already cancelled' }]);
  assertEqual(app.payments.refunds, [[1, 500]]);
});

test('revenue ignores cancelled orders', () => {
  const app = withOrders(500, 700);
  app.handle('POST', '/orders', { customer: 'ben', amount: 300 });
  app.handle('POST', '/orders/1/cancel');
  assertEqual(app.handle('GET', '/customers/ana/revenue'), [200, { revenue: 700 }]);
});
