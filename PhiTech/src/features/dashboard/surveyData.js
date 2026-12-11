import { consumerFields as f } from '@/features/consumers/consumerFields';

// Counts completed and pending consumers per substation for the dashboard chart.
export function groupBySubstation(completed = [], pending = []) {
  const map = new Map();
  const add = (rows, key) =>
    rows.forEach((r) => {
      const name = f.substation(r) || '—';
      const entry = map.get(name) ?? { name, completed: 0, pending: 0 };
      entry[key] += 1;
      map.set(name, entry);
    });
  add(completed, 'completed');
  add(pending, 'pending');
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}
