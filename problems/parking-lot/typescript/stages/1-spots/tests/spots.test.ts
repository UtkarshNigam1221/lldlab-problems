import { createGarage } from '../garage/garage';

const vehicle = (kind: 'motorcycle' | 'car' | 'van', plate: string, electric = false) => ({ plate, kind, electric });
const errorOf = (fn: () => unknown) => {
  try {
    fn();
    return '';
  } catch (e) {
    return (e as Error).message;
  }
};

test('a car takes a compact spot', () => {
  const g = createGarage({ spots: { compact: 1, large: 3 } });
  assertEqual(g.enter(vehicle('car', 'A1')), { ticket: 'T1', spot: 'compact' });
  assertEqual([g.free('compact'), g.free('large')], [0, 3]);
});

test('a car takes a large spot when no compact spot is free', () => {
  const g = createGarage({ spots: { compact: 1, large: 3 } });
  g.enter(vehicle('car', 'A1'));
  assertEqual(g.enter(vehicle('car', 'A2')), { ticket: 'T2', spot: 'large' });
  assertEqual(g.free('large'), 2);
});

test('a van takes a large spot', () => {
  const g = createGarage({ spots: { compact: 1, large: 1 } });
  assertEqual(g.enter(vehicle('van', 'V1')).spot, 'large');
  assertEqual([g.free('compact'), g.free('large')], [1, 0]);
});

test('a van never takes a compact spot', () => {
  const g = createGarage({ spots: { compact: 2, large: 0 } });
  assertEqual(errorOf(() => g.enter(vehicle('van', 'V1'))), 'lot full');
  assertEqual(g.free('compact'), 2);
});

test('the lot is full when no spot fits', () => {
  const g = createGarage({ spots: { compact: 1 } });
  g.enter(vehicle('car', 'A1'));
  assertEqual(errorOf(() => g.enter(vehicle('car', 'A2'))), 'lot full');
});

test('exit frees the spot for the next vehicle', () => {
  const g = createGarage({ spots: { compact: 1 } });
  const { ticket } = g.enter(vehicle('car', 'A1'));
  assertEqual(g.exit(ticket), vehicle('car', 'A1'));
  assertEqual(g.free('compact'), 1);
  assertEqual(g.enter(vehicle('car', 'A2')), { ticket: 'T2', spot: 'compact' });
});

test('a ticket can only be used once', () => {
  const g = createGarage({ spots: { compact: 1 } });
  const { ticket } = g.enter(vehicle('car', 'A1'));
  g.exit(ticket);
  assertEqual(errorOf(() => g.exit(ticket)), 'unknown ticket');
  assertEqual(g.free('compact'), 1);
});
