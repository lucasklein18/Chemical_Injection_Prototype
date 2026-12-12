import type { Tank, Well } from '../types';
import { fillLevelPercent } from './format';

export interface HourlyFillPoint {
  hour: string;
  fill: number;
  volume: number;
}

export interface TankSensorReading {
  id: string;
  timestamp: string;
  hourLabel: string;
  tankId: string;
  tankName: string;
  siteId: string;
  volume: number;
  capacity: number;
  fillPercent: number;
  injectionRate: number;
  autonomyDays: number;
}

export interface WellSensorReading {
  id: string;
  timestamp: string;
  hourLabel: string;
  wellId: string;
  wellName: string;
  siteId: string;
  production: number;
  estimatedConsumption: number;
}

function seedFromId(id: string): number {
  return [...id].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
}

/**
 * Illustrative 12-hour fill history for demo charts.
 * Deterministic from tank id so values stay stable during a session.
 */
export function buildMock12hFillHistory(tank: Tank): HourlyFillPoint[] {
  const currentFill = fillLevelPercent(tank.chemicalVolume, tank.capacity);
  const seed = seedFromId(tank.id);
  const points: HourlyFillPoint[] = [];

  for (let h = 11; h >= 0; h -= 1) {
    const wobble = ((seed * (h + 3)) % 7) - 3;
    const drift = h * (0.35 + (seed % 5) * 0.08);
    const fill = Math.max(
      5,
      Math.min(98, Math.round((currentFill + drift + wobble) * 10) / 10),
    );
    const hourLabel = `${String(14 - h).padStart(2, '0')}:00`;
    points.push({
      hour: hourLabel,
      fill,
      volume: Math.round((fill / 100) * tank.capacity),
    });
  }

  points[points.length - 1] = {
    hour: '14:00',
    fill: currentFill,
    volume: tank.chemicalVolume,
  };

  return points;
}

/** Chart rows: one point per hour with a fill series per tank name. */
export function buildMultiTank12hSeries(tanks: Tank[]): {
  hours: string[];
  seriesKeys: string[];
  rows: Record<string, string | number>[];
} {
  const seriesKeys = tanks.map((t) => t.name);
  const histories = tanks.map((t) => ({
    name: t.name,
    points: buildMock12hFillHistory(t),
  }));
  const hours = histories[0]?.points.map((p) => p.hour) ?? [];
  const rows = hours.map((hour, idx) => {
    const row: Record<string, string | number> = { hour };
    for (const h of histories) {
      row[h.name] = h.points[idx]?.fill ?? 0;
    }
    return row;
  });
  return { hours, seriesKeys, rows };
}

const BASE_TS = Date.parse('2026-05-11T14:00:00Z');

/** Mock hourly sensor readings for tanks (last N hours, newest first). */
export function buildTankSensorReadings(
  tanks: Tank[],
  hoursBack = 48,
): TankSensorReading[] {
  const readings: TankSensorReading[] = [];

  for (const tank of tanks) {
    const history = buildMock12hFillHistory(tank);
    const seed = seedFromId(tank.id);
    for (let h = 0; h < hoursBack; h += 1) {
      const histIdx = Math.min(history.length - 1, Math.max(0, 11 - (h % 12)));
      const base = history[histIdx];
      const wobble = ((seed * (h + 11)) % 5) - 2;
      const fill = Math.max(
        4,
        Math.min(99, Math.round((base.fill + wobble * 0.4) * 10) / 10),
      );
      const ts = new Date(BASE_TS - h * 60 * 60 * 1000);
      const hourLabel = ts.toISOString().slice(11, 16);
      readings.push({
        id: `${tank.id}-r-${h}`,
        timestamp: ts.toISOString(),
        hourLabel: `${ts.toISOString().slice(0, 10)} ${hourLabel} UTC`,
        tankId: tank.id,
        tankName: tank.name,
        siteId: tank.siteId,
        volume: Math.round((fill / 100) * tank.capacity),
        capacity: tank.capacity,
        fillPercent: fill,
        injectionRate: Math.round((tank.injectionRate + wobble * 0.05) * 10) / 10,
        autonomyDays: Math.max(
          0,
          Math.round((tank.autonomyDays + h * 0.05 + wobble * 0.1) * 10) / 10,
        ),
      });
    }
  }

  return readings.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/** Mock hourly production readings for wells (last N hours, newest first). */
export function buildWellSensorReadings(
  wells: Well[],
  hoursBack = 48,
): WellSensorReading[] {
  const readings: WellSensorReading[] = [];

  for (const well of wells) {
    const seed = seedFromId(well.id);
    for (let h = 0; h < hoursBack; h += 1) {
      const wobble = ((seed * (h + 5)) % 9) - 4;
      const production = Math.max(
        0,
        Math.round(well.production + wobble * 2 - h * 0.15),
      );
      const consumption = Math.max(
        0,
        Math.round((well.estimatedConsumption + wobble * 0.05) * 10) / 10,
      );
      const ts = new Date(BASE_TS - h * 60 * 60 * 1000);
      const hourLabel = ts.toISOString().slice(11, 16);
      readings.push({
        id: `${well.id}-r-${h}`,
        timestamp: ts.toISOString(),
        hourLabel: `${ts.toISOString().slice(0, 10)} ${hourLabel} UTC`,
        wellId: well.id,
        wellName: well.name,
        siteId: well.siteId,
        production,
        estimatedConsumption: consumption,
      });
    }
  }

  return readings.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

export function exportCsv(filename: string, headers: string[], rows: string[][]) {
  const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const lines = [
    headers.map(escape).join(','),
    ...rows.map((r) => r.map(escape).join(',')),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
