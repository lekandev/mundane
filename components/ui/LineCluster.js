"use client";

/**
 * LineCluster — the Mundane signature graphic element.
 * Vertical line clusters at irregular heights, directly inspired by DeepJudge.
 */

const PRESETS = {
  hero:    { count: 48, minH: 20, maxH: 120 },
  divider: { count: 24, minH: 10, maxH:  48 },
  card:    { count: 12, minH:  8, maxH:  32 },
  loading: { count: 16, minH: 12, maxH:  40 },
};

// Seeded pseudo-random for consistent SSR/CSR
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function generateLines(count, minH, maxH, seed = 42) {
  const rand = seededRandom(seed);
  const lines = [];

  // Group into clusters of 3–7 lines with gaps between clusters
  let x = 0;
  for (let i = 0; i < count; i++) {
    const height = minH + rand() * (maxH - minH);
    const yOffset = rand() * (maxH - height);
    lines.push({ x, height, yOffset });

    // Small gap within cluster, larger gap between clusters
    const isClusterBreak = (i + 1) % Math.floor(3 + rand() * 4) === 0;
    x += isClusterBreak ? 10 + rand() * 16 : 2 + rand() * 3;
  }

  return { lines, totalWidth: x + 2 };
}

export default function LineCluster({
  count,
  color = "var(--border)",
  animated = false,
  preset,
  className = "",
  height: fixedHeight,
}) {
  const cfg = preset ? PRESETS[preset] : {};
  const resolvedCount = count ?? cfg.count ?? 24;
  const minH  = cfg.minH ?? 10;
  const maxH  = cfg.maxH ?? 60;
  const viewH = fixedHeight ?? maxH + 8;

  const { lines, totalWidth } = generateLines(resolvedCount, minH, maxH);

  return (
    <svg
      viewBox={`0 0 ${totalWidth} ${viewH}`}
      preserveAspectRatio="xMidYMid meet"
      className={className}
      aria-hidden="true"
      style={{ overflow: "visible" }}
    >
      {animated && (
        <style>{`
          @keyframes linePulse {
            0%, 100% { transform: scaleY(1);   opacity: 1;   }
            50%       { transform: scaleY(0.4); opacity: 0.4; }
          }
          @media (prefers-reduced-motion: reduce) {
            .lc-line { animation: none !important; opacity: 0.6; }
          }
        `}</style>
      )}
      {lines.map(({ x, height, yOffset }, i) => (
        <rect
          key={i}
          className={animated ? "lc-line" : undefined}
          x={x}
          y={yOffset}
          width={1}
          height={height}
          fill={color}
          style={
            animated
              ? {
                  animation: `linePulse ${1.2 + (i % 5) * 0.3}s var(--ease-in-out) infinite`,
                  animationDelay: `${(i % 8) * 80}ms`,
                  transformOrigin: `${x}px ${yOffset + height}px`,
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
}
