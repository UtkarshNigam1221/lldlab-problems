import { createCafe } from '../cafe/cafe';

const errorOf = (fn: () => unknown) => {
  try {
    fn();
    return '';
  } catch (e) {
    return (e as Error).message;
  }
};

test('a plain drink is its base price and description', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte' }), { description: 'Latte', priceCents: 400 });
});

test('an add-on adds its price and description', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', addOns: ['extra-shot'] }), {
    description: 'Latte, Extra Shot',
    priceCents: 480,
  });
});

test('add-ons stack in the order they are given', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', addOns: ['oat-milk', 'extra-shot'] }), {
    description: 'Latte, Oat Milk, Extra Shot',
    priceCents: 540,
  });
  assertEqual(cafe.order({ base: 'latte', addOns: ['extra-shot', 'oat-milk'] }), {
    description: 'Latte, Extra Shot, Oat Milk',
    priceCents: 540,
  });
});

test('the same add-on twice stacks twice', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', addOns: ['extra-shot', 'extra-shot'] }), {
    description: 'Latte, Extra Shot, Extra Shot',
    priceCents: 560,
  });
});

test('different base drinks have their own prices', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'espresso' }), { description: 'Espresso', priceCents: 250 });
  assertEqual(cafe.order({ base: 'cappuccino', addOns: ['vanilla-syrup'] }), {
    description: 'Cappuccino, Vanilla Syrup',
    priceCents: 500,
  });
});

test('an unknown add-on is rejected', () => {
  const cafe = createCafe();
  assertEqual(errorOf(() => cafe.order({ base: 'latte', addOns: ['caramel-drizzle'] })), 'unknown add-on: caramel-drizzle');
  assertEqual(cafe.order({ base: 'latte' }), { description: 'Latte', priceCents: 400 });
});

test('an unknown base drink is rejected', () => {
  const cafe = createCafe();
  assertEqual(errorOf(() => cafe.order({ base: 'mocha' })), 'unknown drink: mocha');
});
