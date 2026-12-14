import { memo } from 'react';

// Animated single-line diagram of a power network: substations feed feeders, feeders feed
// distribution transformers, transformers feed consumer meters. Light pulses travel along the
// lines like power flowing. Pure SVG (no JS timers); pulses are hidden when the user prefers reduced motion.

const W = 1600;
const H = 1000;

// Orthogonal route, like lines on a utility schematic.
const route = (x1, y1, x2, y2) => {
  const mid = Math.round(x1 + (x2 - x1) * 0.45);
  return `M${x1} ${y1} H${mid} V${y2} H${x2}`;
};

function buildNetwork() {
  const substations = [
    { x: 110, y: 300 },
    { x: 110, y: 760 },
  ];
  const lines = [];
  const feeders = [];
  const dts = [];
  const meters = [];
  const flows = []; // full substation → meter paths for the pulses

  substations.forEach((s, si) => {
    const feederYs = si === 0 ? [140, 300, 460] : [640, 800, 930];
    feederYs.forEach((fy, fi) => {
      const f = { x: 380, y: fy };
      feeders.push(f);
      const toFeeder = route(s.x + 16, s.y, f.x, f.y);
      lines.push(toFeeder);
      const dtYs = [fy - 45, fy + 45];
      dtYs.forEach((dy, di) => {
        const d = { x: 700 + ((fi + di) % 2) * 60, y: dy };
        dts.push(d);
        const toDt = route(f.x, f.y, d.x, d.y);
        lines.push(toDt);
        const meterCount = 3;
        for (let m = 0; m < meterCount; m += 1) {
          const mx = 1000 + m * 170 + ((si + fi + di) % 2) * 50;
          const my = dy + (m - 1) * 16;
          meters.push({ x: mx, y: my });
          const toMeter = route(d.x, d.y, mx, my);
          lines.push(toMeter);
          if (m === (fi + di) % meterCount) {
            // Each segment starts where the previous one ends, so drop its "M x y" and join them.
            flows.push([toFeeder, toDt, toMeter].map((seg, k) => (k ? seg.replace(/^M\S+ \S+ /, '') : seg)).join(' '));
          }
        }
      });
    });
  });

  return { substations, feeders, dts, meters, lines, flows };
}

const NET = buildNetwork();

function GridFlowBackground({ className = '' }) {
  const { substations, feeders, dts, meters, lines, flows } = NET;
  return (
    <svg
      aria-hidden="true"
      className={`grid-flow pointer-events-none absolute inset-0 h-full w-full ${className}`}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="gf-pulse">
          <stop offset="0%" stopColor="var(--flow-pulse)" stopOpacity="1" />
          <stop offset="45%" stopColor="var(--flow-pulse)" stopOpacity="0.55" />
          <stop offset="100%" stopColor="var(--flow-pulse)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gf-fade" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="75%" stopColor="white" stopOpacity="0.85" />
          <stop offset="100%" stopColor="white" stopOpacity="0.35" />
        </linearGradient>
        <mask id="gf-mask">
          <rect width={W} height={H} fill="url(#gf-fade)" />
        </mask>
        {flows.map((d, i) => (
          <path key={i} id={`gf-flow-${i}`} d={d} />
        ))}
      </defs>

      <g mask="url(#gf-mask)">
        {/* Lines */}
        <g fill="none" stroke="var(--flow-line)" strokeWidth="1.25" strokeLinejoin="round">
          {lines.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>

        {/* Consumer meters */}
        <g fill="var(--flow-node)">
          {meters.map((m, i) => (
            <circle key={i} cx={m.x} cy={m.y} r="3" />
          ))}
        </g>

        {/* Distribution transformers: two linked rings, the schematic transformer symbol */}
        <g fill="var(--flow-bg)" stroke="var(--flow-node-strong)" strokeWidth="1.5">
          {dts.map((d, i) => (
            <g key={i}>
              <circle cx={d.x - 4} cy={d.y} r="6" />
              <circle cx={d.x + 4} cy={d.y} r="6" />
            </g>
          ))}
        </g>

        {/* Feeders */}
        <g fill="var(--flow-node-strong)">
          {feeders.map((f, i) => (
            <rect key={i} x={f.x - 4} y={f.y - 4} width="8" height="8" rx="1.5" />
          ))}
        </g>

        {/* Substations */}
        <g>
          {substations.map((s, i) => (
            <g key={i}>
              <rect x={s.x - 16} y={s.y - 16} width="32" height="32" rx="7" fill="var(--flow-bg)" stroke="var(--flow-node-strong)" strokeWidth="1.5" />
              <path d={`M${s.x - 3} ${s.y - 8} L${s.x - 6} ${s.y + 1} H${s.x} L${s.x - 2} ${s.y + 8} L${s.x + 6} ${s.y - 2} H${s.x} Z`} fill="var(--flow-node-strong)" />
            </g>
          ))}
        </g>

        {/* Power pulses */}
        <g className="grid-flow-pulses">
          {flows.map((_, i) => (
            <circle key={i} r="7" fill="url(#gf-pulse)">
              <animateMotion dur={`${5.5 + (i % 4) * 0.9}s`} begin={`${-((i * 1.3) % 6)}s`} repeatCount="indefinite" rotate="auto">
                <mpath href={`#gf-flow-${i}`} />
              </animateMotion>
            </circle>
          ))}
        </g>
      </g>
    </svg>
  );
}

export default memo(GridFlowBackground);
