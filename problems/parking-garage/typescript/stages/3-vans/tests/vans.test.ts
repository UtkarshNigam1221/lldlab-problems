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

test('the last two large spots are kept for vans', () => {
  const g = createGarage({ spots: { large: 2 } });
  assertEqual(errorOf(() => g.enter(vehicle('car', 'A1'))), 'lot full');
  assertEqual(errorOf(() => g.enter(vehicle('motorcycle', 'M1'))), 'lot full');
  assertEqual(g.enter(vehicle('van', 'V1')).spot, 'large');
  assertEqual(g.enter(vehicle('van', 'V2')).spot, 'large');
});

test('cars use large spots while more than two are free', () => {
  const g = createGarage({ spots: { large: 4 } });
  assertEqual(g.enter(vehicle('car', 'A1')).spot, 'large');
  assertEqual(g.enter(vehicle('car', 'A2')).spot, 'large');
  assertEqual(errorOf(() => g.enter(vehicle('car', 'A3'))), 'lot full');
  assertEqual(g.free('large'), 2);
});

test('a large spot freed by a car can go to a car again', () => {
  const g = createGarage({ spots: { large: 3 } });
  const { ticket } = g.enter(vehicle('car', 'A1'));
  assertEqual(errorOf(() => g.enter(vehicle('car', 'A2'))), 'lot full');
  g.exit(ticket);
  assertEqual(g.enter(vehicle('car', 'A2')).spot, 'large');
});

test('an electric van takes a charging spot first', () => {
  const g = createGarage({ spots: { ev: 1, large: 1 } });
  assertEqual(g.enter(vehicle('van', 'EV1', true)).spot, 'ev');
  assertEqual(g.enter(vehicle('van', 'EV2', true)).spot, 'large');
});

test('electric cars still prefer charging spots over compact ones', () => {
  const g = createGarage({ spots: { ev: 1, compact: 1 } });
  assertEqual(g.enter(vehicle('car', 'E1', true)).spot, 'ev');
});
