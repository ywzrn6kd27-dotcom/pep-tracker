import { describe, it, expect } from 'vitest';
import { calculateLevel, wholeDaysBetween } from '../src/calculations/decayModels.js';
import { calculateConcentration, calculateDiluentVolume, calculateDraw } from '../src/calculations/concentration.js';
import { resolveRange } from '../src/calculations/dates.js';

describe('decay model', () => {
  it('matches a half-life after one half-life interval', () => {
    const rows = [{ date: '2026-01-01', compound: 'Reta', doseMg: 10 }];
    expect(calculateLevel(rows, 'Reta', '2026-01-07', { Reta: { halfLifeDays: 6 } })).toBeCloseTo(5);
  });
  it('ignores injections after the selected date and other compounds', () => {
    const rows = [
      { date: '2026-01-01', compound: 'Reta', doseMg: 10 },
      { date: '2026-01-05', compound: 'Tirz', doseMg: 5 },
      { date: '2026-01-10', compound: 'Reta', doseMg: 8 }
    ];
    expect(calculateLevel(rows, 'Reta', '2026-01-05', { Reta: { halfLifeDays: 6 } })).toBeCloseTo(10 * 2 ** (-4 / 6));
  });
  it('uses whole calendar days', () => {
    expect(wholeDaysBetween('2026-01-01', '2026-01-08')).toBe(7);
  });
});
describe('concentration arithmetic', () => {
  it('calculates mg/mL', () => expect(calculateConcentration(10, 2)).toBe(5));
  it('calculates volume from target concentration', () => expect(calculateDiluentVolume(10, 5)).toBe(2));
  it('rejects invalid volume', () => expect(calculateConcentration(10, 0)).toBeNull());
});

describe('date ranges', () => {
  it('covers the whole history, even beyond 180 days', () => {
    expect(resolveRange('all', {}, '2025-01-01', '2026-12-17')).toEqual({ from: '2025-01-01', to: '2026-12-17' });
  });
  it('orders a reversed custom range', () => {
    expect(resolveRange('custom', { from: '2026-05-01', to: '2026-04-01' }, '2026-01-01', '2026-12-17')).toEqual({ from: '2026-04-01', to: '2026-05-01' });
  });
  it('counts whole days across a daylight saving change', () => {
    expect(wholeDaysBetween('2026-03-07', '2026-03-09')).toBe(2);
  });
});
describe('reconstitution draw', () => {
  it('converts mg to U-100 units', () => {
    expect(calculateDraw({ vialMg: 10, waterMl: 2, dose: 1, doseUnit: 'mg' }).units).toBeCloseTo(20);
  });
  it('converts mcg', () => {
    expect(calculateDraw({ vialMg: 5, waterMl: 2, dose: 250, doseUnit: 'mcg' }).units).toBeCloseTo(10);
  });
  it('rejects missing input', () => expect(calculateDraw({ vialMg: 10, waterMl: '', dose: 1 })).toBeNull());
});
