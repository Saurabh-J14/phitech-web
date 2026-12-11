import { useEffect, useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { consumerFields as f } from '@/features/consumers/consumerFields';
import { formatNumber } from '@/utils/format';

export const SERIES = {
  completed: { label: 'Completed', from: '#22d3ee', to: '#3b82f6' },
  pending: { label: 'Pending', from: '#ec4899', to: '#8b5cf6' },
};

function groupBySubstation(completed, pending) {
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

const NARROW_QUERY = '(max-width: 639px)';

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY);
    const onChange = () => setNarrow(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);
  return narrow;
}

function SubstationTick({ x, y, payload, index = 0, narrow = false }) {
  const words = String(payload.value).split(/\s+/);
  const lines = words.length > 1 ? [words.slice(0, -1).join(' '), words[words.length - 1]] : words;
  // Phones: every other label drops a row, so neighbours never overlap.
  const offset = narrow && index % 2 === 1 ? 26 : 0;
  const lineHeight = narrow ? 11 : 13;
  return (
    <text x={x} y={y + 12 + offset} textAnchor="middle" fill="var(--color-ink-400)" fontSize={narrow ? 9 : 10.5}>
      {lines.map((line, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : lineHeight}>
          {line}
        </tspan>
      ))}
    </text>
  );
}

function ActiveDot({ cx, cy, payload, dataKey, color }) {
  const value = payload?.[dataKey] ?? 0;
  if (cx == null || cy == null) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={9} fill={color} opacity={0.22} />
      <circle cx={cx} cy={cy} r={4} fill="#ffffff" stroke={color} strokeWidth={2} />
      <text x={cx} y={cy - 14} textAnchor="middle" fontSize={11} fontWeight={600} fill="var(--color-ink-50)">
        {formatNumber(value)}
      </text>
    </g>
  );
}

function HoverBand({ points, top, height }) {
  const x = points?.[0]?.x;
  if (x == null) return null;
  return <rect x={x - 26} y={top} width={52} height={height} fill="var(--color-line)" fillOpacity={0.06} rx={6} />;
}

export default function SurveyChart({ completed = [], pending = [] }) {
  const data = useMemo(() => groupBySubstation(completed, pending), [completed, pending]);
  const narrow = useNarrow();

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 22, right: narrow ? 14 : 20, bottom: 0, left: narrow ? -18 : -14 }}>
        <defs>
          {Object.entries(SERIES).map(([key, s]) => [
            <linearGradient key={`${key}-stroke`} id={`${key}Stroke`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={s.from} />
              <stop offset="100%" stopColor={s.to} />
            </linearGradient>,
            <linearGradient key={`${key}-fill`} id={`${key}Fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.to} stopOpacity={0.32} />
              <stop offset="100%" stopColor={s.to} stopOpacity={0} />
            </linearGradient>,
          ])}
        </defs>
        <CartesianGrid vertical={false} stroke="var(--color-line)" strokeOpacity={0.07} strokeDasharray="4 6" />
        <XAxis
          dataKey="name"
          axisLine={false}
          tickLine={false}
          interval={0}
          height={narrow ? 62 : 34}
          padding={narrow ? { left: 26, right: 26 } : { left: 28, right: 28 }}
          tick={<SubstationTick narrow={narrow} />}
        />
        <YAxis
          domain={[0, (max) => Math.max(1, Math.ceil(max * 1.3))]}
          allowDecimals={false}
          axisLine={false}
          tickLine={false}
          width={40}
          tick={{ fill: 'var(--color-ink-400)', fontSize: 11 }}
        />
        <Tooltip content={() => null} cursor={<HoverBand />} />
        {['pending', 'completed'].map((key) => (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            stroke={`url(#${key}Stroke)`}
            strokeWidth={2}
            fill={`url(#${key}Fill)`}
            dot={false}
            isAnimationActive={false}
            activeDot={(props) => <ActiveDot key={props.index} {...props} color={SERIES[key].to} />}
          />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  );
}
