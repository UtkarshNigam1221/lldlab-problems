import { createCafe } from '../cafe/cafe';

const errorOf = (fn: () => unknown) => {
  try {
    fn();
    return '';
  } catch (e) {
    return (e as Error).message;
  }
};

test('size changes the base price but not the description', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', size: 'large' }), { description: 'Latte', priceCents: 450 });
  assertEqual(cafe.order({ base: 'espresso', size: 'small' }), { description: 'Espresso', priceCents: 200 });
  assertEqual(cafe.order({ base: 'cappuccino' }), { description: 'Cappuccino', priceCents: 450 });
});

test('a scaled add-on scales with size', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', size: 'small', addOns: ['oat-milk'] }), {
    description: 'Latte, Oat Milk',
    priceCents: 380,
  });
  assertEqual(cafe.order({ base: 'latte', addOns: ['oat-milk'] }), {
    description: 'Latte, Oat Milk',
    priceCents: 460,
  });
  assertEqual(cafe.order({ base: 'latte', size: 'large', addOns: ['oat-milk'] }), {
    description: 'Latte, Oat Milk',
    priceCents: 570,
  });
});

test('a flat add-on does not scale with size', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', size: 'small', addOns: ['vanilla-syrup'] }), {
    description: 'Latte, Vanilla Syrup',
    priceCents: 400,
  });
  assertEqual(cafe.order({ base: 'latte', size: 'large', addOns: ['vanilla-syrup'] }), {
    description: 'Latte, Vanilla Syrup',
    priceCents: 500,
  });
});

test('seasonal add-ons stack like any other add-on', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', addOns: ['pumpkin-spice', 'cinnamon'] }), {
    description: 'Latte, Pumpkin Spice, Cinnamon',
    priceCents: 500,
  });
});

test('scaled and flat add-ons combine by size', () => {
  const cafe = createCafe();
  const addOns = ['extra-shot', 'vanilla-syrup', 'pumpkin-spice', 'cinnamon'];
  const description = 'Cappuccino, Extra Shot, Vanilla Syrup, Pumpkin Spice, Cinnamon';
  assertEqual(cafe.order({ base: 'cappuccino', size: 'large', addOns }), { description, priceCents: 880 });
  assertEqual(cafe.order({ base: 'cappuccino', size: 'small', addOns }), { description, priceCents: 555 });
});

test('the same seasonal add-on twice stacks twice', () => {
  const cafe = createCafe();
  assertEqual(cafe.order({ base: 'latte', addOns: ['cinnamon', 'cinnamon'] }), {
    description: 'Latte, Cinnamon, Cinnamon',
    priceCents: 460,
  });
});

test('an unknown size is rejected', () => {
  const cafe = createCafe();
  assertEqual(errorOf(() => cafe.order({ base: 'latte', size: 'huge' as never })), 'unknown size: huge');
});
