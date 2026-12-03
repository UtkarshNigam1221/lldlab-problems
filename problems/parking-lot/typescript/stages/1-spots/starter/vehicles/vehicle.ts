export type VehicleKind = 'motorcycle' | 'car' | 'van';

export interface Vehicle {
  plate: string;
  kind: VehicleKind;
  electric: boolean;
}
