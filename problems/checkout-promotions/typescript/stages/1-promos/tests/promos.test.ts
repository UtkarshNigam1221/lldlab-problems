import { createCheckout } from '../checkout/checkout-service';

const WEDNESDAY = () => new Date('2026-10-07T10:00:00Z');
const coffee = (qty: number) => ({ sku: 'coffee', name: 'Coffee', price: 300, qty });
const mug = (price: number) => ({ sku: 'mug', name: 'Mug', price, qty: 1 });
const book = (price: number) => ({ sku: 'book', name: 'Book', price, qty: 1 });
const pairs = (r: { discounts: { code: string; amount: number }[] }) => r.discounts.map((d) => [d.code, d.amount]);
const reasons = (r: { rejected: { code: string; reason: string }[] }) => r.rejected.map((d) => [d.code, d.reason]);

function shopWith(...items: { sku: string; name: string; price: number; qty: number }[]) {
  const shop = createCheckout({ now: WEDNESDAY });
  for (const i of items) shop.addItem('c1', i);
  return shop;
}

test('no code: the total is the subtotal', () => {
  const r = shopWith(coffee(2), mug(1500)).checkout('c1', []);
  assertEqual([r.subtotal, r.total, pairs(r), reasons(r)], [2100, 2100, [], []]);
});

test('SAVE10 takes 10% off, rounded down', () => {
  const r = shopWith(book(999)).checkout('c1', ['SAVE10']);
  assertEqual([pairs(r), r.total], [[['SAVE10', 99]], 900]);
});

test('FLAT500 takes 500 off orders of at least 2000', () => {
  const r = shopWith(coffee(2), mug(1500)).checkout('c1', ['FLAT500']);
  assertEqual([pairs(r), r.total], [[['FLAT500', 500]], 1600]);
});

test('FLAT500 is rejected below 2000', () => {
  const r = shopWith(mug(1500)).checkout('c1', ['FLAT500']);
  assertEqual([pairs(r), reasons(r), r.total], [[], [['FLAT500', 'FLAT500 needs an order of at least 2000']], 1500]);
});

test('BOGO-COFFEE makes every second coffee free', () => {
  const r = shopWith(coffee(3)).checkout('c1', ['BOGO-COFFEE']);
  assertEqual([pairs(r), r.total], [[['BOGO-COFFEE', 300]], 600]);
});

test('BOGO-COFFEE needs two coffees', () => {
  const r = shopWith(mug(1500), coffee(1)).checkout('c1', ['BOGO-COFFEE']);
  assertEqual([reasons(r), r.total], [[['BOGO-COFFEE', 'BOGO-COFFEE needs two coffees in the cart']], 1800]);
});

test('unknown codes are rejected', () => {
  const r = shopWith(book(1000)).checkout('c1', ['NOPE']);
  assertEqual([reasons(r), r.total], [[['NOPE', 'Unknown code']], 1000]);
});

test('the receipt is saved as an order', () => {
  const shop = shopWith(book(1000));
  const r = shop.checkout('c1', ['SAVE10']);
  assertEqual(shop.orders(), [r]);
});

test('changing a returned receipt does not change the order history', () => {
  const shop = shopWith(book(1000));
  const r = shop.checkout('c1', ['SAVE10']);
  r.discounts.length = 0;
  shop.orders()[0].discounts.length = 0;
  assertEqual(pairs(shop.orders()[0]), [['SAVE10', 100]]);
});
