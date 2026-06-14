"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, animate } from "motion/react";

export type MetricRow =
  | { type: "metric"; key: string; value: string; highlight?: boolean }
  | { type: "spark"; key: string; bars: number[] };

const DEFAULT_METRICS: MetricRow[] = [
  { type: "metric", key: "OEE", value: "+18.4%", highlight: true },
  { type: "metric", key: "Unplanned downtime", value: "−41%" },
  { type: "metric", key: "Signals / sec", value: "12,840" },
  { type: "spark", key: "Scope-2 variance", bars: [40, 60, 45, 80, 55, 95, 70] },
];

interface InstrumentPanelProps {
  label?: string;
  metrics?: MetricRow[];
}

function AnimatedValue({ value, highlight }: { value: string; highlight?: boolean }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (reduced || !ref.current) return;

    // Try to extract a numeric core and animate it
    // Supports formats like "+18.4%", "−41%", "12,840"
    const raw = value.replace(/,/g, "");
    const match = raw.match(/([+−-]?)(\d+\.?\d*)(.*)/);
    if (!match) return;

    const prefix = match[1];
    const num = parseFloat(match[2]);
    const suffix = match[3];
    const isNeg = prefix === "−" || prefix === "-";

    if (isNaN(num)) return;

    const node = ref.current;
    const controls = animate(0, num, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(v) {
        const formatted =
          num >= 1000
            ? Math.round(v).toLocaleString()
            : num % 1 !== 0
            ? v.toFixed(1)
            : Math.round(v).toString();
        node.textContent = `${isNeg ? "−" : prefix}${formatted}${suffix}`;
      },
    });

    return () => controls.stop();
  }, [value, reduced]);

  return (
    <span
      ref={ref}
      className={`ipanel-val${highlight ? " ipanel-val--up" : ""}`}
    >
      {value}
    </span>
  );
}

export default function InstrumentPanel({
  label = "LINE_07 · LIVE",
  metrics = DEFAULT_METRICS,
}: InstrumentPanelProps) {
  return (
    <div className="ipanel" role="region" aria-label="Live factory instrument panel">
      {/* Top bar */}
      <div className="ipanel-top">
        <span className="ipanel-label">{label}</span>
        <span className="ipanel-led" aria-label="Streaming live">
          <span className="ipanel-dot" aria-hidden="true" />
          STREAMING
        </span>
      </div>

      {/* Metric rows */}
      <div className="ipanel-rows">
        {metrics.map((row, i) => (
          <div key={i} className="ipanel-row">
            <span className="ipanel-key">{row.key}</span>
            {row.type === "spark" ? (
              <span className="ipanel-spark" aria-label={`${row.key} sparkline`}>
                {row.bars.map((h, j) => (
                  <i key={j} style={{ height: `${h}%` }} aria-hidden="true" />
                ))}
              </span>
            ) : (
              <AnimatedValue value={row.value} highlight={row.highlight} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
