"use client";

import React, { useEffect, useMemo, useState } from "react";
import { VIETNAM_MAP } from "@/lib/vietnam-map-paths";
import {
  PROVINCE_BY_SITE_ID,
  type ProvinceMeta,
  clamp,
  fmtDec,
} from "@/lib/advanced-poc-data";

const SEQ_PALETTE = ["#D4DBE9", "#91CAFF", "#4096FF", "#0958D9", "#002C8C"];

function getSeqBreaks(vals: number[]): number[] {
  const sorted = vals
    .filter((v) => v !== null && !Number.isNaN(v))
    .sort((a, b) => a - b);
  if (!sorted.length) return [0, 1, 2, 3, 4];
  const q = (p: number) =>
    sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  return [q(0), q(0.2), q(0.4), q(0.6), q(0.8)];
}

function getDivColor(val: number): string {
  if (val <= -6) return "#DC2626";
  if (val <= -2.5) return "#EA580C";
  if (val < -0.3) return "#F97316";
  if (val < 1.5) return "#FDE047";
  if (val < 4.5) return "#34D399";
  return "#059669";
}

function getSeqColor(val: number, breaks: number[] | null): string {
  if (breaks) {
    let idx = 0;
    for (let i = 1; i < breaks.length; i++) {
      if (val >= breaks[i]) idx = i;
    }
    return SEQ_PALETTE[idx];
  }
  return SEQ_PALETTE[clamp(Math.floor(val * SEQ_PALETTE.length), 0, SEQ_PALETTE.length - 1)];
}

export interface AdvancedVietnamMapProps {
  /** Keyed by ProvinceMeta.id (e.g. 'HN', 'HCM') */
  values: Record<string, number>;
  mode?: "seq" | "div";
  pulse?: boolean;
  focusId?: string | null;
  legendTitle?: string;
  showLegend?: boolean;
  maxHeight?: number;
  renderTooltip?: (prov: ProvinceMeta, value: number) => React.ReactNode;
  onSelectProvince?: (prov: ProvinceMeta) => void;
}

export function AdvancedVietnamMap({
  values,
  mode = "seq",
  pulse = false,
  focusId = null,
  legendTitle = "Mật độ doanh nghiệp",
  showLegend = true,
  maxHeight = 430,
  renderTooltip,
  onSelectProvince,
}: AdvancedVietnamMapProps) {
  const [hovered, setHovered] = useState<{
    prov: ProvinceMeta;
    val: number;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    setHovered(null);
  }, [mode, focusId, values]);

  const breaks = useMemo(() => {
    if (mode !== "seq") return null;
    return getSeqBreaks(Object.values(values));
  }, [mode, values]);

  const focusedPoly = useMemo(() => {
    if (!focusId) return null;
    return (
      VIETNAM_MAP.provinces.find(
        (poly) => PROVINCE_BY_SITE_ID.get(poly.siteId)?.id === focusId
      ) ?? null
    );
  }, [focusId]);

  return (
    <div className="relative w-full">
      {mode === "seq" && showLegend && breaks && (
        <div className="absolute right-2.5 top-2.5 z-10 w-[220px] max-w-[56%] rounded-lg border border-slate-200 bg-white/95 p-2.5 text-[10.5px] shadow-sm">
          <div className="font-bold text-slate-900">{legendTitle}</div>
          <div className="my-1.5 grid grid-cols-5 gap-1">
            {SEQ_PALETTE.map((c) => (
              <span
                key={c}
                className="block h-1.5 rounded-sm"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="grid grid-cols-5 gap-1 text-center text-[9.5px] tabular-nums text-slate-600">
            {breaks.map((b, idx) => (
              <span key={idx}>
                ≥{fmtDec(b, b >= 100 ? 0 : b >= 10 ? 1 : 2)}
              </span>
            ))}
          </div>
        </div>
      )}

      <svg
        viewBox={`0 0 ${VIETNAM_MAP.width} ${VIETNAM_MAP.height}`}
        className="mx-auto block h-auto w-full overflow-visible"
        style={{ maxHeight }}
        onMouseLeave={() => setHovered(null)}
      >
        {VIETNAM_MAP.provinces.map((poly) => {
          const prov = PROVINCE_BY_SITE_ID.get(poly.siteId);
          if (!prov) return null;
          const v = values[prov.id] ?? 0;
          const fill =
            mode === "seq" ? getSeqColor(v, breaks) : getDivColor(v);
          const isFocus = focusId === prov.id;
          return (
            <path
              key={poly.siteId}
              d={poly.path}
              fill={fill}
              stroke={isFocus ? "#F79108" : "#FFFFFF"}
              strokeWidth={isFocus ? 2.6 : 0.85}
              className="cursor-pointer outline-none transition-[filter,fill] duration-150 hover:brightness-90"
              onMouseMove={(e) =>
                setHovered({ prov, val: v, x: e.clientX, y: e.clientY })
              }
              onMouseLeave={() => setHovered(null)}
              onClick={() => {
                setHovered(null);
                onSelectProvince?.(prov);
              }}
            />
          );
        })}

        {/* Hoàng Sa & Trường Sa islands */}
        {VIETNAM_MAP.dots && (
          <g fill="#0958D9" opacity={0.88} className="pointer-events-none">
            {VIETNAM_MAP.dots.map(([dx, dy], idx) => (
              <rect
                key={idx}
                x={dx - 1}
                y={dy - 1}
                width={2}
                height={2}
              />
            ))}
          </g>
        )}
        {VIETNAM_MAP.labels &&
          VIETNAM_MAP.labels.map((lb) => (
            <text
              key={lb.text}
              x={lb.x}
              y={lb.y}
              fontSize={14}
              fontWeight={600}
              fill="#334155"
              className="pointer-events-none select-none"
            >
              {lb.text}
            </text>
          ))}

        {/* Radar pulse rings when |δ| >= 5% (BR-09) */}
        {pulse &&
          VIETNAM_MAP.provinces.map((poly) => {
            const prov = PROVINCE_BY_SITE_ID.get(poly.siteId);
            if (!prov) return null;
            const v = values[prov.id] ?? 0;
            if (Math.abs(v) < 5) return null;
            return (
              <circle
                key={`ring-${poly.siteId}`}
                className="radar-ring"
                cx={poly.cx}
                cy={poly.cy}
                r={6}
                stroke={getDivColor(v)}
              />
            );
          })}

        {focusedPoly && (
          <circle
            cx={focusedPoly.cx}
            cy={focusedPoly.cy}
            r={4.8}
            fill="#F79108"
            stroke="#FFFFFF"
            strokeWidth={1.8}
            className="pointer-events-none"
          />
        )}
      </svg>

      {/* Fixed cursor-following tooltip */}
      {hovered && (
        <div
          className="pointer-events-none fixed z-50 max-w-[300px] rounded-lg bg-slate-900/95 px-3 py-2 text-xs text-slate-50 shadow-xl"
          style={{
            left: Math.min(
              hovered.x + 14,
              typeof window !== "undefined" ? window.innerWidth - 260 : hovered.x + 14
            ),
            top: Math.min(
              hovered.y + 14,
              typeof window !== "undefined" ? window.innerHeight - 130 : hovered.y + 14
            ),
          }}
        >
          {renderTooltip ? (
            renderTooltip(hovered.prov, hovered.val)
          ) : (
            <div>
              <div className="font-bold text-white">{hovered.prov.fullName}</div>
              <div className="mt-0.5 tabular-nums">{fmtDec(hovered.val)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
