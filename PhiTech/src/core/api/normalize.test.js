import { describe, expect, it } from 'vitest';
import { pick, toCountedList, toList } from './normalize';
import { consumerBody, loginBody } from './requestBodies';

describe('toList', () => {
  it('accepts a plain array or a { data: [] } wrapper', () => {
    expect(toList([1, 2])).toEqual([1, 2]);
    expect(toList({ data: [3] })).toEqual([3]);
  });

  it('returns an empty list for anything else', () => {
    expect(toList(null)).toEqual([]);
    expect(toList(undefined)).toEqual([]);
    expect(toList({ data: 'x' })).toEqual([]);
    expect(toList('text')).toEqual([]);
  });
});

describe('toCountedList', () => {
  it('uses totalCount from the API when present', () => {
    expect(toCountedList({ data: [1, 2], totalCount: 16 })).toEqual({ items: [1, 2], total: 16 });
  });

  it('falls back to the number of items', () => {
    expect(toCountedList([1, 2, 3])).toEqual({ items: [1, 2, 3], total: 3 });
    expect(toCountedList(null)).toEqual({ items: [], total: 0 });
  });
});

describe('pick', () => {
  it('matches field names regardless of case', () => {
    expect(pick({ ConsumerNumber: '1' }, 'consumerNumber')).toBe('1');
  });

  it('tries each name in order and skips empty values', () => {
    expect(pick({ dtC_Name: '', dtcName: 'ALIBAG1' }, 'dtC_Name', 'dtcName')).toBe('ALIBAG1');
    expect(pick({ a: null }, 'a')).toBeUndefined();
  });

  it('keeps falsy but real values like 0', () => {
    expect(pick({ voltage: 0 }, 'voltage')).toBe(0);
  });

  it('is safe on missing records', () => {
    expect(pick(null, 'x')).toBeUndefined();
    expect(pick('text', 'x')).toBeUndefined();
  });
});

describe('request bodies', () => {
  it('sends the login user ID as a number, like the mobile app', () => {
    expect(loginBody({ userId: '1052', password: 'p' })).toEqual({ userID: 1052, password: 'p' });
  });

  it('sends consumer lookups with the DT name (empty when unknown)', () => {
    expect(consumerBody('32510017001', 'ALIBAG1')).toEqual({ Consumer_Number: '32510017001', DTC_NAME: 'ALIBAG1' });
    expect(consumerBody('32510017001')).toEqual({ Consumer_Number: '32510017001', DTC_NAME: '' });
  });
});
