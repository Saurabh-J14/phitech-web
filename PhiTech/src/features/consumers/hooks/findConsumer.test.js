import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';

vi.mock('@/services/consumerService', () => ({ consumerService: { getByNumber: vi.fn() } }));
vi.mock('@/services/statsService', () => ({ statsService: { getTotal: vi.fn() } }));

const { consumerService } = await import('@/services/consumerService');
const { statsService } = await import('@/services/statsService');
const { findConsumer } = await import('./useConsumers');

// Fake API: it only finds a consumer when the matching DT is sent, like the real one.
const DB = { 32510017001: { consumerNumber: '32510017001', dtC_Name: 'ALIBAG1' } };
const lookup = async (number, dt) => (DB[number]?.dtC_Name === dt ? DB[number] : null);
const allConsumers = { items: [{ consumerNumber: '32510017001', dtC_Name: 'ALIBAG1' }, { consumerNumber: '32510017002', dtC_Name: 'ALIBAG2' }], total: 2 };

let qc;
beforeEach(() => {
  qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  consumerService.getByNumber.mockReset().mockImplementation(lookup);
  statsService.getTotal.mockReset().mockResolvedValue(allConsumers);
});

describe('findConsumer', () => {
  it('finds a consumer by number alone using their DT from the full list', async () => {
    const result = await findConsumer(qc, '32510017001', '');
    expect(result).toEqual(DB['32510017001']);
    expect(consumerService.getByNumber).toHaveBeenCalledWith('32510017001', 'ALIBAG1');
  });

  it('uses the given DT directly when it matches (no extra list request)', async () => {
    const result = await findConsumer(qc, '32510017001', 'ALIBAG1');
    expect(result).toEqual(DB['32510017001']);
    expect(statsService.getTotal).not.toHaveBeenCalled();
  });

  it('falls back to the real DT when the given DT is wrong', async () => {
    const result = await findConsumer(qc, '32510017001', 'ALIBAG2');
    expect(result).toEqual(DB['32510017001']);
    expect(consumerService.getByNumber).toHaveBeenNthCalledWith(1, '32510017001', 'ALIBAG2');
    expect(consumerService.getByNumber).toHaveBeenNthCalledWith(2, '32510017001', 'ALIBAG1');
  });

  it('returns null for a number that does not exist, without a pointless lookup', async () => {
    expect(await findConsumer(qc, '99999999999', '')).toBeNull();
    expect(consumerService.getByNumber).not.toHaveBeenCalled();
  });

  it('ignores spaces around a typed number', async () => {
    expect(await findConsumer(qc, '  32510017001 ', '')).toEqual(DB['32510017001']);
  });

  it('does not retry the same DT twice', async () => {
    expect(await findConsumer(qc, '32510017002', 'ALIBAG2')).toBeNull();
    expect(consumerService.getByNumber).toHaveBeenCalledTimes(1);
  });

  it('reuses the cached full list (shared with the dashboard)', async () => {
    await findConsumer(qc, '32510017001', '');
    await findConsumer(qc, '32510017001', '');
    expect(statsService.getTotal).toHaveBeenCalledTimes(1);
  });
});
