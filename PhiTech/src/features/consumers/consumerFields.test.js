import { describe, expect, it } from 'vitest';
import { consumerFields as f, formatDate, isCompleted } from './consumerFields';
import { groupBySubstation } from '@/features/dashboard/surveyData';

const consumer = {
  consumerNumber: 32510017001,
  meterNumber: '7474007001',
  dtC_Name: 'ALIBAG1',
  feederID: '013/223031/301',
  substation_Name: 'ALIBAG SUBSTATION-1',
  phaseDesignation: 'B',
  voltage: 230,
  mobileNo: 9653097406,
  consumerStatus: 'Yes',
};

describe('consumerFields', () => {
  it('reads API fields whatever their casing or alternate name', () => {
    expect(f.number(consumer)).toBe('32510017001');
    expect(f.meter(consumer)).toBe('7474007001');
    expect(f.dtName(consumer)).toBe('ALIBAG1');
    expect(f.dtName({ dtcName: 'ALIBAG9' })).toBe('ALIBAG9');
    expect(f.feederId(consumer)).toBe('013/223031/301');
    expect(f.phase(consumer)).toBe('B');
    expect(f.voltage(consumer)).toBe('230');
    expect(f.mobile(consumer)).toBe('9653097406');
  });

  it('returns empty strings for missing fields, never "undefined"', () => {
    expect(f.number({})).toBe('');
    expect(f.mobile({})).toBe('');
    expect(f.dtName({})).toBe('');
    expect(f.image({})).toBeNull();
  });

  it('recognises completed statuses', () => {
    for (const s of ['Yes', 'true', '1', 'Completed', 'complete']) expect(isCompleted({ consumerStatus: s })).toBe(true);
    for (const s of ['No', '', 'pending', '0']) expect(isCompleted({ consumerStatus: s })).toBe(false);
  });

  it('formats dates and never crashes on bad values', () => {
    expect(formatDate('')).toBe('—');
    expect(formatDate(null)).toBe('—');
    expect(formatDate('not a date')).toBe('not a date');
    expect(formatDate('2026-02-16T11:26:00')).toMatch(/16 Feb 2026/);
  });
});

describe('groupBySubstation (dashboard chart)', () => {
  const row = (substation_Name) => ({ substation_Name });

  it('counts completed and pending consumers per substation', () => {
    const data = groupBySubstation([row('S-1'), row('S-1'), row('S-2')], [row('S-2'), row('S-3')]);
    expect(data).toEqual([
      { name: 'S-1', completed: 2, pending: 0 },
      { name: 'S-2', completed: 1, pending: 1 },
      { name: 'S-3', completed: 0, pending: 1 },
    ]);
  });

  it('sorts substation names in natural number order', () => {
    const names = groupBySubstation([row('SUBSTATION-10'), row('SUBSTATION-2'), row('SUBSTATION-1')], []).map((d) => d.name);
    expect(names).toEqual(['SUBSTATION-1', 'SUBSTATION-2', 'SUBSTATION-10']);
  });

  it('puts consumers without a substation under a dash', () => {
    expect(groupBySubstation([{}], [])).toEqual([{ name: '—', completed: 1, pending: 0 }]);
  });

  it('handles empty or missing lists', () => {
    expect(groupBySubstation([], [])).toEqual([]);
    expect(groupBySubstation(undefined, undefined)).toEqual([]);
  });
});
