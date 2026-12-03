import { createShop } from '../orders/order-service';

const WEDNESDAY_10AM = () => new Date('2026-10-07T10:00:00Z');
const texts = (list: { text: string }[]) => list.map((m) => m.text);
const failures = (s: ReturnType<typeof createShop>) => s.failures().map((f) => [f.orderId, f.type, f.channel, f.error]);

function shop() {
  const s = createShop({ now: WEDNESDAY_10AM });
  s.addCustomer('ana', { email: 'ana@example.com', phone: '+15550001' });
  s.addCustomer('ola', { email: 'ola@example.com', phone: '+15550003', smsOptOut: true });
  s.addCustomer('cy', { email: 'cy@example.com' });
  return s;
}

test('customers who opted out of texts get the shipping update by email', () => {
  const s = shop();
  s.placeOrder('o1', 'ola', 2500);
  s.ship('o1');
  assertEqual([s.texts(), s.emails()[1]], [[], { to: 'ola@example.com', text: 'Order o1 is on its way' }]);
});

test('delivery earns a point per full 100', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 2599);
  s.ship('o1');
  const before = s.points('ana');
  s.deliver('o1');
  assertEqual([before, s.points('ana')], [0, 25]);
});

test('points add up across orders; cancelled orders earn none', () => {
  const s = shop();
  s.placeOrder('o1', 'ana', 1000);
  s.placeOrder('o2', 'ana', 5000);
  s.placeOrder('o3', 'ana', 300);
  s.cancel('o2');
  for (const id of ['o1', 'o3']) {
    s.ship(id);
    s.deliver(id);
  }
  assertEqual(s.points('ana'), 13);
});

test('a failed text does not stop the other updates', () => {
  const s = shop();
  s.placeOrder('o1', 'cy', 2500);
  const shipped = s.ship('o1');
  s.deliver('o1');
  assertEqual(
    [shipped.status, failures(s), s.analytics().map((e) => e.type), texts(s.emails()), s.points('cy')],
    ['shipped', [['o1', 'shipped', 'sms', 'No phone number']], ['placed', 'shipped', 'delivered'], ['Order o1 confirmed', 'Order o1 delivered'], 25],
  );
});

test('every failure is kept', () => {
  const s = shop();
  s.addCustomer('dee', { email: 'dee@example.com' });
  s.placeOrder('o1', 'cy', 100);
  s.placeOrder('o2', 'dee', 100);
  s.ship('o2');
  s.ship('o1');
  assertEqual(failures(s), [
    ['o2', 'shipped', 'sms', 'No phone number'],
    ['o1', 'shipped', 'sms', 'No phone number'],
  ]);
});

test('opted-out customers without a phone number get email and no failure', () => {
  const s = shop();
  s.addCustomer('eve', { email: 'eve@example.com', smsOptOut: true });
  s.placeOrder('o1', 'eve', 100);
  s.ship('o1');
  assertEqual([texts(s.emails()), failures(s)], [['Order o1 confirmed', 'Order o1 is on its way'], []]);
});
