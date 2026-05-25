"use client";

import type { ReplicationLag } from "@/lib/types";

interface ChartProps {
  data: ReplicationLag[];
  height?: number;
}

export function ReplicationLagChart({ data, height = 180 }: ChartProps) {
  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-[180px] text-xs text-zinc-400">
        No data available
      </div>
    );
  }

  const maxLag = Math.max(...data.map((d) => d.replayLag), 1);
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * 100,
    y: (d.replayLag / maxLag) * 100,
    lag: d.replayLag,
    writeLag: d.writeLag,
    flushLag: d.flushLag,
  }));

  return (
    <div className="space-y-2">
      {/* Chart */}
      <div className="relative" style={{ height: `${height}px` }}>
        {/* Grid lines */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          {[25, 50, 75].map((pct) => (
            <line
              key={pct}
              x1="0"
              y1={`${100 - pct}%`}
              x2="100%"
              y2={`${100 - pct}%`}
              stroke="currentColor"
              className="text-zinc-200 dark:text-zinc-800"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}
        </svg>

        {/* SVG Line chart */}
        <svg
          className="absolute inset-0 w-full h-full"
          preserveAspectRatio="none"
          viewBox={`0 0 ${data.length - 1} 100`}
        >
          {/* Area fill */}
          <defs>
            <linearGradient id="lagGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgb(124, 58, 237)" stopOpacity="0.25" />
              <stop offset="100%" stopColor="rgb(124, 58, 237)" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path
            d={`M0 ${100 - points[0].y} ${points
              .map((p, i) => `L${i} ${100 - p.y}`)
              .join(" ")} L${data.length - 1} 100 L0 100 Z`}
            fill="url(#lagGradient)"
          />

          {/* Line */}
          <polyline
            points={points.map((p, i) => `${i},${100 - p.y}`).join(" ")}
            fill="none"
            stroke="rgb(124, 58, 237)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points */}
          {points.filter((_, i) => i % Math.max(1, Math.floor(points.length / 12)) === 0).map((p, i) => (
            <circle
              key={i}
              cx={points.indexOf(p)}
              cy={100 - p.y}
              r="3"
              fill="rgb(124, 58, 237)"
              stroke="white"
              strokeWidth="2"
            />
          ))}
        </svg>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-[11px] text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 rounded bg-violet-500" />
          Replay Lag
        </div>
        <div className="flex items-center gap-4 ml-auto">
          <span>
            Current:{" "}
            <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
              {data[data.length - 1].replayLag}ms
            </span>
          </span>
          <span>
            Max:{" "}
            <span className="font-mono font-semibold text-zinc-800 dark:text-zinc-200">
              {maxLag}ms
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
