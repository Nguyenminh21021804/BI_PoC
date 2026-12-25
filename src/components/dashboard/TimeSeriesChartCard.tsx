"use client";

import { useEffect, useState } from "react";
import type { TimeSeriesBlock, TimeSeriesSeries } from "@/lib/types";
import {
  BarChart3,
  Info,
  LineChart as LineChartIcon,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const SERIES_COLORS = [
  "#2563EB",
  "#F59E0B",
  "#10B981",
  "#9333EA",
  "#EF4444",
  "#06B6D4",
];

interface TimeSeriesChartCardProps {
  title: string;
  block?: TimeSeriesBlock;
  variant?: "bar" | "line";
  onlyNational?: boolean;
  showBarLabels?: boolean;
}

export function TimeSeriesChartCard({
  title,
  block,
  variant = "line",
  onlyNational = false,
  showBarLabels,
}: TimeSeriesChartCardProps) {
  const [chartVariant, setChartVariant] = useState<"bar" | "line">(variant);

  useEffect(() => {
    setChartVariant(variant);
  }, [variant]);

  const rawSeries: TimeSeriesSeries[] = block
    ? block.benchmark
      ? [...(block.series ?? []), block.benchmark]
      : (block.series ?? [])
    : [];
  const nationalOnly = rawSeries.filter((s) => s.key === "national");
  const allSeries: TimeSeriesSeries[] =
    onlyNational && nationalOnly.length > 0 ? nationalOnly : rawSeries;

  if (!block || allSeries.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        <div className="mt-4 flex h-48 items-center justify-center rounded-lg border border-dashed border-slate-200 text-xs text-slate-400">
          Dữ liệu sẽ hiển thị sau
        </div>
      </div>
    );
  }

  const missingPeriods: string[] = [];
  const validPeriods: string[] = [];

  block.periods.forEach((period) => {
    const hasAnyValue = allSeries.some((s) => {
      const pt = s.points.find((p) => p.period === period);
      return pt?.value !== null && pt?.value !== undefined;
    });
    if (hasAnyValue) validPeriods.push(period);
    else missingPeriods.push(period);
  });

  const chartData = validPeriods.map((period) => {
    const row: Record<string, string | number | null> = { period };
    allSeries.forEach((s) => {
      const pt = s.points.find((p) => p.period === period);
      row[s.key] = pt?.value ?? null;
    });
    return row;
  });

  const periodRange =
    validPeriods.length > 0
      ? `${validPeriods[0]} – ${validPeriods[validPeriods.length - 1]}`
      : "";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">
            {periodRange ? `Kỳ báo cáo: ${periodRange} • ` : ""}
            {block.metricName} ({block.unit})
          </p>
          {missingPeriods.length > 0 && (
            <p className="mt-0.5 text-[11px] text-amber-600">
              {missingPeriods.join(", ")}: chưa có số liệu cho chỉ tiêu này nên không vẽ.
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-1.5 shrink-0">
          <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setChartVariant("bar")}
              title="Xem dạng cột"
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                chartVariant === "bar"
                  ? "bg-white text-[#002C8C] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <BarChart3 className="h-3 w-3" />
              Cột
            </button>
            <button
              type="button"
              onClick={() => setChartVariant("line")}
              title="Xem dạng đường"
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                chartVariant === "line"
                  ? "bg-white text-[#002C8C] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <LineChartIcon className="h-3 w-3" />
              Đường
            </button>
          </div>
          {block.formula && (
            <span
              title={block.formula}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] text-slate-600 cursor-help"
            >
              <Info className="h-3 w-3" />
              Công thức
            </span>
          )}
        </div>
      </div>

      {/* CAGR badges */}
      <div className="flex flex-wrap gap-2 mb-3">
        {allSeries.map((s, idx) => (
          <span
            key={s.key}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
          >
            <span
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length],
              }}
            />
            {s.label}
            {s.cagr !== null && s.cagr !== undefined && (
              <span
                className={`font-semibold ${
                  s.cagr >= 0 ? "text-emerald-600" : "text-rose-600"
                }`}
              >
                (CAGR {s.cagr > 0 ? "+" : ""}
                {s.cagr}%)
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartVariant === "bar" ? (
            <BarChart
              data={chartData}
              margin={{ top: 20, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: "#64748B" }}
              />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip
                formatter={(val: number) =>
                  `${new Intl.NumberFormat("vi-VN", {
                    maximumFractionDigits: 2,
                  }).format(val)} ${block.unit}`
                }
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              {allSeries.map((s, idx) => (
                <Bar
                  key={s.key}
                  dataKey={s.key}
                  name={s.label}
                  fill={SERIES_COLORS[idx % SERIES_COLORS.length]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={72}
                >
                  {(showBarLabels ?? allSeries.length <= 2) && (
                    <LabelList
                      dataKey={s.key}
                      position="top"
                      formatter={(v: unknown) =>
                        typeof v === "number"
                          ? new Intl.NumberFormat("vi-VN", {
                              maximumFractionDigits: 2,
                            }).format(v)
                          : ""
                      }
                      style={{ fontSize: 11, fill: "#334155", fontWeight: 600 }}
                    />
                  )}
                </Bar>
              ))}
            </BarChart>
          ) : (
            <LineChart
              data={chartData}
              margin={{ top: 8, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: "#64748B" }}
              />
              <YAxis tick={{ fontSize: 11, fill: "#64748B" }} />
              <Tooltip
                formatter={(val: number) =>
                  `${new Intl.NumberFormat("vi-VN", {
                    maximumFractionDigits: 2,
                  }).format(val)} ${block.unit}`
                }
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              {allSeries.map((s, idx) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={SERIES_COLORS[idx % SERIES_COLORS.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                  connectNulls
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
