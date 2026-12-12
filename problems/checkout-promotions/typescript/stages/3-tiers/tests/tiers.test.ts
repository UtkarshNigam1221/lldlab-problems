import { createCheckout } from '../checkout/checkout-service';

const at = (iso: string) => () => new Date(iso);
const WEDNESDAY = '2026-10-07T10:00:00Z';
const SATURDAY = '2026-10-10T10:00:00Z';
const coffee = (qty: number) => ({ sku: 'coffee', name: 'Coffee', price: 300, qty });
const mug = (price: number) => ({ sku: 'mug', name: 'Mug', price, qty: 1 });
const book = (price: number) => ({ sku: 'book', name: 'Book', price, qty: 1 });
const pairs = (r: { discounts: { code: string; amount: number }[] }) => r.discounts.map((d) => [d.code, d.amount]);
const reasons = (r: { rejected: { code: string; reason: string }[] }) => r.rejected.map((d) => [d.code, d.reason]);

function shopAt(iso: string, ...items: { sku: string; name: string; price: number; qty: number }[]) {
  const shop = createCheckout({ now: at(iso) });
  for (const i of items) shop.addItem('c1', i);
  shop.addCustomer('ana', 'gold');
  return shop;
}

test('WEEKEND20 takes 20% off on a Saturday', () => {
  const r = shopAt(SATURDAY, book(1000)).checkout('c1', ['WEEKEND20']);
  assertEqual([pairs(r), r.total], [[['WEEKEND20', 200]], 800]);
});

test('WEEKEND20 is rejected on weekdays', () => {
  const r = shopAt(WEDNESDAY, book(1000)).checkout('c1', ['WEEKEND20']);
  assertEqual([reasons(r), r.total], [[['WEEKEND20', 'WEEKEND20 is only valid on weekends']], 1000]);
});

test('FLAT500 expires at the end of 2026', () => {
  const r = shopAt('2027-01-01T00:00:00Z', coffee(2), mug(1500)).checkout('c1', ['FLAT500']);
  assertEqual([reasons(r), r.total], [[['FLAT500', 'FLAT500 expired']], 2100]);
});

test('gold customers get 5% after their codes', () => {
  const r = shopAt(WEDNESDAY, book(1000)).checkout('c1', ['SAVE10'], 'ana');
  assertEqual([pairs(r), r.total], [[['SAVE10', 100], ['GOLD', 45]], 855]);
});

test('gold 5% applies without codes', () => {
  const r = shopAt(WEDNESDAY, book(1000)).checkout('c1', [], 'ana');
  assertEqual([pairs(r), reasons(r), r.total], [[['GOLD', 50]], [], 950]);
});

test('gold counts towards the cap', () => {
  const r = shopAt(WEDNESDAY, coffee(4), mug(900)).checkout('c1', ['BOGO-COFFEE', 'FLAT500'], 'ana');
  assertEqual([pairs(r), reasons(r), r.total], [[['BOGO-COFFEE', 600], ['FLAT500', 450]], [['GOLD', 'Discounts are capped at 50% of the subtotal']], 1050]);
});

test('percent codes apply in the order they were entered', () => {
  const a = shopAt(SATURDAY, book(1000)).checkout('c1', ['SAVE10', 'WEEKEND20']);
  const b = shopAt(SATURDAY, book(1000)).checkout('c1', ['WEEKEND20', 'SAVE10']);
  assertEqual([pairs(a), a.total, pairs(b), b.total], [[['SAVE10', 100], ['WEEKEND20', 180]], 720, [['WEEKEND20', 200], ['SAVE10', 80]], 720]);
});

test('a third code that cannot be used gets its own reason', () => {
  const r = shopAt(WEDNESDAY, coffee(2), mug(1500)).checkout('c1', ['SAVE10', 'FLAT500', 'WEEKEND20']);
  assertEqual(reasons(r), [['WEEKEND20', 'WEEKEND20 is only valid on weekends']]);
});

test('GOLD worth nothing is left off the receipt', () => {
  const r = shopAt(WEDNESDAY, book(15)).checkout('c1', [], 'ana');
  assertEqual([pairs(r), reasons(r), r.total], [[], [], 15]);
});

test('weekends are UTC days, whatever time zone now is in', () => {
  const fridayLate = shopAt('2026-10-09T23:30:00Z', book(1000)).checkout('c1', ['WEEKEND20']);
  const saturdayEarly = shopAt('2026-10-10T00:30:00Z', book(1000)).checkout('c1', ['WEEKEND20']);
  assertEqual(
    [reasons(fridayLate), saturdayEarly.total],
    [[['WEEKEND20', 'WEEKEND20 is only valid on weekends']], 800],
  );
});
