const STYLES = {
  A: 'border-red-400/30 bg-red-500/10 text-red-300',
  B: 'border-yellow-300/30 bg-yellow-400/10 text-yellow-200',
  C: 'border-blue-400/30 bg-blue-500/10 text-blue-300',
};

export const phaseGroup = (phase) => {
  const p = String(phase ?? '').trim().toUpperCase();
  if (p === 'RYB') return 'A';
  if (p === 'RY' || p === 'Y') return 'B';
  if (['B', 'RB', 'YB'].includes(p)) return 'C';
  return null;
};

export default function PhaseBadge({ phase }) {
  if (!phase) return <span className="text-ink-400">—</span>;
  const group = phaseGroup(phase);
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-xs ${STYLES[group] ?? 'border-white/10 text-ink-300'}`}>
      {String(phase).toUpperCase()}
    </span>
  );
}
