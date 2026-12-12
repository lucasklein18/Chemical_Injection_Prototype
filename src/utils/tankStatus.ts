import type { Tank, TankThresholdStatus } from '../types';
import { fillLevelPercent } from './format';

/**
 * BR-008: threshold is 20% of capacity.
 * "Approaching" uses a demo planning horizon (not a confirmed business threshold).
 */
export function getTankThresholdStatus(
  tank: Tank,
  planningHorizonDays: number,
): TankThresholdStatus {
  const fill = fillLevelPercent(tank.chemicalVolume, tank.capacity);
  if (fill <= 20) return 'At/Below 20%';
  if (tank.autonomyDays <= planningHorizonDays) return 'Approaching 20%';
  return 'Normal';
}

export function statusLabel(status: TankThresholdStatus): string {
  return status;
}
