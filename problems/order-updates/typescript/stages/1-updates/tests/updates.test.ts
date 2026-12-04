import { createShop } from '../orders/order-service';

const WEDNESDAY_10AM = () => new Date('2026-10-07T10:00:00Z');
const texts = (list: { text: string }[]) => list.map((m) => m.text);

function shop() {
  const s = createShop({ now: WEDNESDAY_10AM });
  s.addCustomer('ana', { email: 'ana@example.com', phone: '+15550001' });
  s.addCustomer('ben', { email: 'ben@example.com', phone: '+15550002' });
  return s;
}

test('placing an order emails a confirmation', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  assertEqual([s.emails(), s.texts()], [[{ to: 'ana@example.com', text: 'Order o1 confirmed' }], []]);
});

test('shipping an order texts the customer', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.ship('o1');
  assertEqual([s.texts(), texts(s.emails())], [[{ to: '+15550001', text: 'Order o1 is on its way' }], ['Order o1 confirmed']]);
});

test('delivery is emailed', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.ship('o1');
  s.deliver('o1');
  assertEqual(texts(s.emails()), ['Order o1 confirmed', 'Order o1 delivered']);
});

test('cancelling is emailed', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.cancel('o1');
  assertEqual([texts(s.emails()), s.texts()], [['Order o1 confirmed', 'Order o1 cancelled'], []]);
});

test('each customer gets updates about their own orders', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.placeOrder('o2', 'ben', 900);
  s.ship('o2');
  assertEqual(
    [s.emails(), s.texts()],
    [
      [
        { to: 'ana@example.com', text: 'Order o1 confirmed' },
        { to: 'ben@example.com', text: 'Order o2 confirmed' },
      ],
      [{ to: '+15550002', text: 'Order o2 is on its way' }],
    ],
  );
});

test('analytics records every event, in order', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.ship('o1');
  s.placeOrder('o2', 'ben', 900);
  s.cancel('o2');
  s.deliver('o1');
  assertEqual(s.analytics(), [
    { type: 'placed', orderId: 'o1' },
    { type: 'shipped', orderId: 'o1' },
    { type: 'placed', orderId: 'o2' },
    { type: 'cancelled', orderId: 'o2' },
    { type: 'delivered', orderId: 'o1' },
  ]);
});

test('a change the order service refuses sends nothing', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2500);
  s.cancel('o1');
  let error = '';
  try {
    s.ship('o1');
  } catch (e) {
    error = (e as Error).message;
  }
  assertEqual([error, s.texts(), s.analytics().length], ["Order o1 is cancelled; it can't be shipped", [], 2]);
});
