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

test('two codes stack: fixed before percent', () => {
  const r = shopWith(coffee(2), mug(2000)).checkout('c1', ['SAVE10', 'FLAT500']);
  assertEqual([pairs(r), r.total], [[['FLAT500', 500], ['SAVE10', 210]], 1890]);
});

test('item discounts come first', () => {
  const r = shopWith(coffee(2), mug(2000)).checkout('c1', ['SAVE10', 'BOGO-COFFEE']);
  assertEqual([pairs(r), r.total], [[['BOGO-COFFEE', 300], ['SAVE10', 230]], 2070]);
});

test('a third code is rejected', () => {
  const r = shopWith(coffee(2), mug(2000)).checkout('c1', ['SAVE10', 'FLAT500', 'BOGO-COFFEE']);
  assertEqual([reasons(r), r.total], [[['BOGO-COFFEE', 'At most two codes per order']], 1890]);
});

test('the same code twice counts once', () => {
  const r = shopWith(book(1000)).checkout('c1', ['SAVE10', 'SAVE10']);
  assertEqual([pairs(r), reasons(r), r.total], [[['SAVE10', 100]], [], 900]);
});

test('discounts are capped at half the subtotal', () => {
  const r = shopWith(coffee(4), mug(900)).checkout('c1', ['FLAT500', 'BOGO-COFFEE']);
  assertEqual([pairs(r), r.total], [[['BOGO-COFFEE', 600], ['FLAT500', 450]], 1050]);
});

test('a code the cap reduces to nothing is rejected', () => {
  const r = shopWith(coffee(2)).checkout('c1', ['BOGO-COFFEE', 'SAVE10']);
  assertEqual([pairs(r), reasons(r), r.total], [[['BOGO-COFFEE', 300]], [['SAVE10', 'Discounts are capped at 50% of the subtotal']], 300]);
});

test('the order codes are entered in does not matter', () => {
  const a = shopWith(coffee(2), mug(2000)).checkout('c1', ['BOGO-COFFEE', 'SAVE10']);
  const b = shopWith(coffee(2), mug(2000)).checkout('c1', ['SAVE10', 'BOGO-COFFEE']);
  assertEqual([pairs(a), a.total], [pairs(b), b.total]);
});

test('a third code that cannot be used gets its own reason', () => {
  const r = shopWith(mug(2000)).checkout('c1', ['SAVE10', 'FLAT500', 'BOGO-COFFEE']);
  assertEqual([reasons(r), r.total], [[['BOGO-COFFEE', 'BOGO-COFFEE needs two coffees in the cart']], 1350]);
});

test('a code worth nothing before the cap still applies, as 0', () => {
  const r = shopWith(book(9)).checkout('c1', ['SAVE10']);
  assertEqual([pairs(r), reasons(r), r.total], [[['SAVE10', 0]], [], 9]);
});
