import type { Lot, SpotCounts } from './models';

// The garage calls this once, with the spots it was built with. Design the lot behind it.
export function createLot(spots: SpotCounts): Lot {
  return {
    park: () => undefined,
    leave: () => {},
    free: (spot) => spots[spot] ?? 0,
  };
}
