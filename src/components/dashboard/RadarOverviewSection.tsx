"use client";

import type { OverviewPanelResponse, RadarPanelBlock } from "@/lib/types";
import { Info } from "lucide-react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface RadarOverviewSectionProps {
  data?: OverviewPanelResponse;
  isLoading: boolean;
  titlePrefix?: string;
}

function normalizeRadarData(block?: RadarPanelBlock) {
  const indicators = block?.data?.indicators ?? [];
  if (!indicators.length) {
    return { rows: [], domain: [0, 100] as [number, number] };
  }

  const comparisonData = block?.data?.comparisonData;
  const hasComparison = Boolean(comparisonData && comparisonData.length > 0);
  const compMap = new Map((comparisonData ?? []).map((c) => [c.metric, c]));

  const calcScore = (val: number, base: number, unit: string) => {
    if (!hasComparison) return val;
    if (unit === "%") return 100 + (val - base);
    if (base === 0) return val === 0 ? 100 : 200;
    return (val / Math.abs(base)) * 100;
  };

  const rows = indicators.map((item) => {
    const comp = compMap.get(item.metric);
    const base = comp !== undefined ? comp.value : item.value;
    return {
      metric: item.metric,
      primaryScore: calcScore(item.value, base, item.unit),
      comparisonScore:
        comp !== undefined ? calcScore(comp.value, base, item.unit) : undefined,
      primaryRaw: item.value,
      comparisonRaw: comp?.value ?? null,
      unit: item.unit,
    };
  });

  const allScores = rows.flatMap((r) =>
    r.comparisonScore !== undefined
      ? [r.primaryScore, r.comparisonScore]
      : [r.primaryScore]
  );
  const maxScore = Math.max(...allScores);
  const minScore = Math.min(...allScores);

  let domainMin = 0;
  let domainMax = 100;
  if (hasComparison) {
    const low = Math.min(minScore, 100);
    const high = Math.max(maxScore, 100);
    const span = high - low;
    domainMin = low - (0.6 * span + 4);
    domainMax = high + (0.2 * span + 4);
  } else {
    domainMax = maxScore > 0 ? 1.35 * maxScore : 1;
    domainMin = minScore < 0 ? 1.15 * minScore : 0;
  }

  return {
    rows,
    domain: [domainMin, domainMax] as [number, number],
  };
}

function formatVal(val: number | null | undefined, unit: string) {
  if (val === null || val === undefined) return "—";
  return `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
  }).format(val)} ${unit}`;
}

function wrapLabel(text: string, maxChars = 18): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    if ((current + " " + w).trim().length <= maxChars) {
      current = (current + " " + w).trim();
    } else {
      if (current) lines.push(current);
      current = w;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function AngleTick(props: {
  x?: number;
  y?: number;
  cy?: number;
  textAnchor?: "start" | "middle" | "end" | "inherit";
  payload?: { value: string };
}) {
  const { x = 0, y = 0, cy = 150, textAnchor = "middle", payload } = props;
  const label = payload?.value ?? "";
  const lines = wrapLabel(label, 18);
  const isTop = y < cy;
  const startDy = isTop ? -(lines.length - 1) * 12 : 4;

  return (
    <text
      x={x}
      y={y}
      textAnchor={textAnchor}
      fill="#334155"
      fontSize={11}
      fontWeight={500}
    >
      {lines.map((line, i) => (
        <tspan
          key={i}
          x={x}
          dy={i === 0 ? startDy : 13}
        >
          {line}
        </tspan>
      ))}
    </text>
  );
}

function SingleRadarCard({
  title,
  block,
}: {
  title: string;
  block?: RadarPanelBlock;
}) {
  const { rows: chartData, domain } = normalizeRadarData(block);
  const primaryLabel = block?.data?.label ?? "Địa phương";
  const comparisonLabel =
    block?.data?.comparisonLabel ?? "Trung bình một địa phương";
  const periodLabel = block?.data?.periodLabel ?? "";
  const noteText = block?.data?.dataNotes?.[0]?.reason;

  return (
    <div className="rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm flex flex-col overflow-hidden">
      <div className="flex min-h-[68px] items-start justify-between gap-2 bg-slate-50/70 px-5 py-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">
            {periodLabel
              ? `Kỳ báo cáo: ${periodLabel} • di chuột để xem chi tiết`
              : "Di chuột vào biểu đồ để xem chi tiết"}
          </p>
        </div>
        <span
          title={
            noteText ||
            "So sánh quy mô địa phương với trung bình một địa phương"
          }
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-400 text-amber-600 bg-amber-50 cursor-help shrink-0"
        >
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="h-[340px] p-4 flex flex-col justify-center min-w-0">
        {chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Không có dữ liệu biểu đồ
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart
              cx="50%"
              cy="50%"
              outerRadius="56%"
              margin={{ top: 24, right: 48, bottom: 16, left: 48 }}
              data={chartData}
            >
              <PolarGrid stroke="#CBD5E1" strokeDasharray="3 3" />
              <PolarAngleAxis
                dataKey="metric"
                tick={<AngleTick />}
              />
              <PolarRadiusAxis
                angle={30}
                domain={domain}
                tick={false}
                axisLine={false}
              />
              <Radar
                name={primaryLabel}
                dataKey="primaryScore"
                stroke="#2563EB"
                strokeWidth={2}
                fill="#2563EB"
                fillOpacity={0.22}
                dot={{ r: 3, fill: "#2563EB" }}
              />
              <Radar
                name={comparisonLabel}
                dataKey="comparisonScore"
                stroke="#9333EA"
                strokeWidth={2}
                fill="#9333EA"
                fillOpacity={0.18}
                dot={{ r: 3, fill: "#9333EA" }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", color: "#334155" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#FFFFFF",
                  borderColor: "#E2E8F0",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#0F172A",
                }}
                formatter={(_val, name, props) => {
                  const p = props?.payload;
                  if (!p) return ["—", name];
                  if (name === primaryLabel) {
                    return [formatVal(p.primaryRaw, p.unit), name];
                  }
                  return [formatVal(p.comparisonRaw, p.unit), name];
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

function DivergingGrowthCard({
  title,
  block,
}: {
  title: string;
  block?: RadarPanelBlock;
}) {
  const indicators = block?.data?.indicators ?? [];
  const compMap = new Map(
    (block?.data?.comparisonData ?? []).map((c) => [c.metric, c])
  );
  const primaryLabel = block?.data?.label ?? "Địa phương";
  const comparisonLabel = block?.data?.comparisonLabel ?? "Cả nước";
  const periodLabel = block?.data?.periodLabel ?? "";

  const allValues = [
    ...indicators.map((i) => Math.abs(i.value)),
    ...(block?.data?.comparisonData ?? []).map((c) => Math.abs(c.value)),
    10,
  ];
  const maxAbs = Math.max(...allValues);

  return (
    <div className="rounded-xl border border-slate-200 bg-white text-slate-900 shadow-sm flex flex-col overflow-hidden">
      <div className="flex min-h-[68px] items-start justify-between gap-2 bg-slate-50/70 px-5 py-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-500">
            {periodLabel || "So sánh tốc độ tăng trưởng cùng kỳ"}
          </p>
        </div>
        <span
          title="Thanh xanh: tốc độ tăng trưởng của địa phương. Kim cương tím: tốc độ tăng trưởng của cả nước."
          className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-amber-400 text-amber-600 bg-amber-50 cursor-help shrink-0"
        >
          <Info className="h-3.5 w-3.5" />
        </span>
      </div>

      <div className="h-[340px] p-5 flex flex-col justify-between">
        {indicators.length === 0 ? (
          <div className="flex h-full items-center justify-center text-xs text-slate-400">
            Không có dữ liệu tăng trưởng
          </div>
        ) : (
          <>
            <div className="flex-1 flex flex-col justify-around">
              {indicators.map((item) => {
                const comp = compMap.get(item.metric);
                const val = item.value;
                const compVal = comp?.value ?? null;

                const barPct = Math.min(50, (Math.abs(val) / maxAbs) * 46);
                const barLeft = val >= 0 ? 50 : 50 - barPct;
                const compPos =
                  compVal !== null
                    ? 50 + Math.max(-46, Math.min(46, (compVal / maxAbs) * 46))
                    : null;

                return (
                  <div
                    key={item.metric}
                    className="grid grid-cols-12 items-center gap-3 border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div
                      className="col-span-5 text-xs text-slate-700 leading-snug"
                      title={`${primaryLabel}: ${val > 0 ? "+" : ""}${val}%${
                        compVal !== null
                          ? ` | ${comparisonLabel}: ${compVal > 0 ? "+" : ""}${compVal}%`
                          : ""
                      }`}
                    >
                      {item.metric}
                    </div>

                    <div className="col-span-7 relative h-6 flex items-center">
                      <div className="relative h-4 w-full rounded bg-slate-100 overflow-visible">
                        <div className="absolute left-1/2 top-[-4px] bottom-[-4px] w-px bg-slate-400 z-10" />

                        <div
                          title={`${primaryLabel}: ${val > 0 ? "+" : ""}${val}%`}
                          className="absolute top-0 bottom-0 rounded-sm bg-[#2563EB] transition-all"
                          style={{
                            left: `${barLeft}%`,
                            width: `${Math.max(1.5, barPct)}%`,
                          }}
                        />

                        {compPos !== null && (
                          <div
                            title={`${comparisonLabel}: ${
                              compVal !== null && compVal > 0 ? "+" : ""
                            }${compVal}%`}
                            className="absolute top-1/2 z-20 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px] border border-white bg-[#9333EA] shadow"
                            style={{ left: `${compPos}%` }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-center gap-6 pt-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#2563EB]" />
                {primaryLabel}
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-2.5 w-2.5 rotate-45 rounded-[2px] border border-white bg-[#9333EA] shadow-sm" />
                {comparisonLabel}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function RadarOverviewSection({
  data,
  isLoading,
  titlePrefix = "Tổng quan",
}: RadarOverviewSectionProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="h-[408px] animate-pulse rounded-xl border border-slate-200 bg-white p-5"
          />
        ))}
      </div>
    );
  }

  const radarTitle =
    titlePrefix === "Tổng quan"
      ? "Tổng quan phát triển doanh nghiệp"
      : `${titlePrefix} — Tổng quan`;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 items-stretch">
      <SingleRadarCard title={radarTitle} block={data?.overview} />
      <DivergingGrowthCard
        title="Tốc độ tăng trưởng các chỉ tiêu (%)"
        block={data?.growth}
      />
    </div>
  );
}
