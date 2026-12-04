import type { Lot, SpotCounts, SpotType } from './models';
import { SPOT_RULES } from './spot-rules';

export function createLot(spots: SpotCounts): Lot {
  const free = new Map(Object.entries(spots) as [SpotType, number][]);
  const count = (spot: SpotType) => free.get(spot) ?? 0;
  return {
    park(vehicle) {
      const rule = SPOT_RULES.find((r) => count(r.type) > 0 && r.accepts(vehicle, count(r.type)));
      if (!rule) return undefined;
      free.set(rule.type, count(rule.type) - 1);
      return rule.type;
    },
    leave(spot) {
      free.set(spot, count(spot) + 1);
    },
    free: count,
  };
}
