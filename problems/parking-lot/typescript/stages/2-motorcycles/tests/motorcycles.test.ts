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

test('a motorcycle takes a motorcycle spot', () => {
  const g = createGarage({ spots: { motorcycle: 1, compact: 1, large: 3 } });
  assertEqual(g.enter(vehicle('motorcycle', 'M1')).spot, 'motorcycle');
  assertEqual([g.free('motorcycle'), g.free('compact'), g.free('large')], [0, 1, 3]);
});

test('motorcycles overflow into compact, then large spots', () => {
  const g = createGarage({ spots: { motorcycle: 1, compact: 1, large: 3 } });
  const spots = ['M1', 'M2', 'M3'].map((p) => g.enter(vehicle('motorcycle', p)).spot);
  assertEqual(spots, ['motorcycle', 'compact', 'large']);
});

test('cars and vans never take motorcycle spots', () => {
  const g = createGarage({ spots: { motorcycle: 2 } });
  assertEqual([errorOf(() => g.enter(vehicle('car', 'A1'))), errorOf(() => g.enter(vehicle('van', 'V1')))], ['lot full', 'lot full']);
  assertEqual(g.free('motorcycle'), 2);
});

test('an electric car takes a charging spot first', () => {
  const g = createGarage({ spots: { ev: 1, compact: 1, large: 3 } });
  assertEqual(g.enter(vehicle('car', 'E1', true)).spot, 'ev');
  assertEqual(g.enter(vehicle('car', 'E2', true)).spot, 'compact');
  assertEqual([g.free('ev'), g.free('compact')], [0, 0]);
});

test('other cars and vans never take charging spots', () => {
  const g = createGarage({ spots: { ev: 2 } });
  assertEqual([errorOf(() => g.enter(vehicle('car', 'A1'))), errorOf(() => g.enter(vehicle('van', 'V1')))], ['lot full', 'lot full']);
  assertEqual(g.free('ev'), 2);
});

test('an electric motorcycle still takes a motorcycle spot', () => {
  const g = createGarage({ spots: { ev: 1, motorcycle: 1 } });
  assertEqual(g.enter(vehicle('motorcycle', 'M1', true)).spot, 'motorcycle');
  assertEqual(errorOf(() => g.enter(vehicle('motorcycle', 'M2', true))), 'lot full');
});

test('a charging spot is free again after exit', () => {
  const g = createGarage({ spots: { ev: 1, compact: 1 } });
  const { ticket } = g.enter(vehicle('car', 'E1', true));
  g.exit(ticket);
  assertEqual(g.free('ev'), 1);
  assertEqual(g.enter(vehicle('car', 'E2', true)).spot, 'ev');
});
