import type { Vehicle } from '../vehicles/vehicle';

export type SpotType = 'motorcycle' | 'compact' | 'large' | 'ev';

/** How many spots of each type the garage has. A missing type means none. */
export type SpotCounts = Partial<Record<SpotType, number>>;

/** What the garage needs from the lot. */
export interface Lot {
  /** Takes a free spot for the vehicle and returns its type, or undefined when no spot can take it. */
  park(vehicle: Vehicle): SpotType | undefined;
  /** Gives back a spot of this type that park() handed out. */
  leave(spot: SpotType): void;
  /** Free spots of this type. */
  free(spot: SpotType): number;
}
