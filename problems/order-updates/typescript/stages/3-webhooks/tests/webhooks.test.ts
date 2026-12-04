import { createShop } from '../orders/order-service';

const at = (iso: string) => () => new Date(iso);
const WEDNESDAY_10AM = '2026-10-07T10:00:00Z';
const texts = (list: { text: string }[]) => list.map((m) => m.text);
const failures = (s: ReturnType<typeof createShop>) => s.failures().map((f) => [f.orderId, f.type, f.channel, f.error]);
const posted = (s: ReturnType<typeof createShop>) => s.posts().map((p) => [p.url, p.body.type, p.body.orderId]);

function shopAt(iso: string) {
  const s = createShop({ now: at(iso) });
  s.addCustomer('ana', { email: 'ana@example.com', phone: '+15550001' });
  return s;
}

test('a webhook gets the events it asked for', () => {
  const s = shopAt(WEDNESDAY_10AM);
  s.addWebhook('https://seller.example/hooks', ['shipped', 'delivered']);
  s.placeOrder('o1', 'ana', 2500);
  s.ship('o1');
  s.deliver('o1');
  assertEqual(s.posts(), [
    { url: 'https://seller.example/hooks', body: { type: 'shipped', orderId: 'o1' } },
    { url: 'https://seller.example/hooks', body: { type: 'delivered', orderId: 'o1' } },
  ]);
});

test('webhooks are called in the order they were added', () => {
  const s = shopAt(WEDNESDAY_10AM);
  s.addWebhook('https://b.example', ['placed']);
  s.addWebhook('https://a.example', ['placed', 'cancelled']);
  s.placeOrder('o1', 'ana', 2500);
  s.cancel('o1');
  assertEqual(posted(s), [
    ['https://b.example', 'placed', 'o1'],
    ['https://a.example', 'placed', 'o1'],
    ['https://a.example', 'cancelled', 'o1'],
  ]);
});

test('a removed webhook gets nothing more', () => {
  const s = shopAt(WEDNESDAY_10AM);
  const id = s.addWebhook('https://seller.example/hooks', ['placed']);
  s.placeOrder('o1', 'ana', 2500);
  s.removeWebhook(id);
  s.placeOrder('o2', 'ana', 2500);
  assertEqual(posted(s), [['https://seller.example/hooks', 'placed', 'o1']]);
});

test('a failing webhook does not stop the others', () => {
  const s = shopAt(WEDNESDAY_10AM);
  s.addWebhook('http://insecure.example', ['placed']);
  s.addWebhook('https://seller.example/hooks', ['placed']);
  s.placeOrder('o1', 'ana', 2500);
  assertEqual(
    [posted(s), failures(s), texts(s.emails()), s.analytics().length],
    [[['https://seller.example/hooks', 'placed', 'o1']], [['o1', 'placed', 'webhook:wh1', 'Only https URLs are allowed']], ['Order o1 confirmed'], 1],
  );
});

test('at night the shipping update goes by email', () => {
  const s = shopAt('2026-10-07T22:30:00Z');
  s.placeOrder('o1', 'ana', 2500);
  s.ship('o1');
  assertEqual([s.texts(), texts(s.emails())], [[], ['Order o1 confirmed', 'Order o1 is on its way']]);
});

test('quiet hours run from 21:00 to 08:00 UTC', () => {
  const textsAt = (iso: string) => {
    const s = shopAt(iso);
    s.placeOrder('o1', 'ana', 2500);
    s.ship('o1');
    return s.texts().length;
  };
  assertEqual(
    ['2026-10-07T07:59:59Z', '2026-10-07T08:00:00Z', '2026-10-07T20:59:59Z', '2026-10-07T21:00:00Z'].map(textsAt),
    [0, 1, 1, 0],
  );
});
