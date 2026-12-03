import type { Vehicle } from '../vehicles/vehicle';
import type { SpotType } from './models';

/** One type of spot and who may park in it. */
export interface SpotRule {
  type: SpotType;
  /** `free` is how many spots of this type are free right now (always at least 1). */
  accepts(vehicle: Vehicle, free: number): boolean;
}

/** Most specialised first: a vehicle gets the first type that accepts it and has a free spot. */
export const SPOT_RULES: SpotRule[] = [
  { type: 'ev', accepts: (v) => v.electric && v.kind !== 'motorcycle' },
  { type: 'motorcycle', accepts: (v) => v.kind === 'motorcycle' },
  { type: 'compact', accepts: (v) => v.kind !== 'van' },
  // The last two large spots are kept for vans.
  { type: 'large', accepts: (v, free) => v.kind === 'van' || free > 2 },
];
