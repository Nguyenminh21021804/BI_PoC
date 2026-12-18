"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getDensityMap, getIndustryRanking } from "@/lib/api";
import type { OptionItem } from "@/lib/types";
import { VIETNAM_MAP } from "@/lib/vietnam-map-paths";
import { TrendingDown, TrendingUp } from "lucide-react";

const RANKING_INDICATORS = [
  { id: "new", label: "DN thành lập mới" },
  { id: "profitable", label: "DN có lãi" },
  { id: "exporter", label: "DN xuất khẩu" },
  { id: "tax", label: "Lợi nhuận sau thuế" },
];

const METRIC_LABELS: Record<"new" | "resumed" | "active", string> = {
  new: "DN thành lập mới / 1.000 dân",
  resumed: "DN quay lại hoạt động / 1.000 dân",
  active: "DN đang hoạt động / 1.000 dân",
};

const MAP_COLORS = ["#E2E8F0", "#93C5FD", "#3B82F6", "#1D4ED8", "#002C8C"];

function computeQuantileThresholds(values: number[]): number[] {
  const sorted = [...values].filter((v) => v > 0).sort((a, b) => a - b);
  if (sorted.length === 0) return [0, 0, 0, 0, 0];
  return [0, 0.2, 0.4, 0.6, 0.8].map((q) => {
    const idx = Math.min(
      sorted.length - 1,
      Math.floor(q * (sorted.length - 1))
    );
    return sorted[idx];
  });
}

function getQuantileFill(
  density: number | null,
  thresholds: number[]
): string {
  if (density === null || density <= 0) return "#E2E8F0";
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (density >= thresholds[i]) return MAP_COLORS[i];
  }
  return MAP_COLORS[0];
}

function fmtDensity(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 2,
  }).format(v);
}

function fmtInt(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return new Intl.NumberFormat("vi-VN").format(v);
}

export function DensityMapSection({
  year,
  provinces,
  selectedProvince,
  onSelectProvince,
}: {
  year: number;
  provinces: OptionItem[];
  selectedProvince?: string;
  onSelectProvince?: (provinceId: string) => void;
}) {
  const [densityMetric, setDensityMetric] = useState<
    "new" | "resumed" | "active"
  >("new");
  const [hoveredSiteId, setHoveredSiteId] = useState<number | null>(null);

  const { data: densityData, isLoading: loadingDensity } = useQuery({
    queryKey: ["density-map", year],
    queryFn: () => getDensityMap(year),
    staleTime: 300_000,
  });

  const provinceMap = new Map(provinces.map((p) => [Number(p.value), p.label]));
  const statsBySiteId = new Map(
    (densityData?.provinces ?? []).map((p) => [p.siteId, p])
  );

  const getRankedList = (metric: "new" | "resumed" | "active") =>
    (densityData?.provinces ?? [])
      .map((p) => ({
        siteId: p.siteId,
        name: provinceMap.get(p.siteId) ?? `Tỉnh #${p.siteId}`,
        count: p.metrics?.[metric]?.count ?? null,
        density: p.metrics?.[metric]?.density ?? null,
        population: p.population,
      }))
      .filter((r) => r.density !== null && r.density > 0)
      .sort((a, b) => (b.density ?? 0) - (a.density ?? 0));

  const rankedNew = getRankedList("new");
  const rankedResumed = getRankedList("resumed");
  const rankedActive = getRankedList("active");

  const rankOf = (
    list: ReturnType<typeof getRankedList>,
    siteId: number | null
  ) => {
    if (!siteId) return null;
    const idx = list.findIndex((r) => r.siteId === siteId);
    return idx >= 0 ? `${idx + 1}/${list.length}` : null;
  };

  const activeList =
    densityMetric === "new"
      ? rankedNew
      : densityMetric === "resumed"
        ? rankedResumed
        : rankedActive;

  const thresholds = computeQuantileThresholds(
    activeList.map((r) => r.density ?? 0)
  );

  const selectedIdNum = selectedProvince ? Number(selectedProvince) : 83;
  const activeSiteId = hoveredSiteId ?? selectedIdNum;
  const activeStat = activeSiteId ? statsBySiteId.get(activeSiteId) : null;
  const activeMapMeta = VIETNAM_MAP.provinces.find(
    (p) => p.siteId === activeSiteId
  );

  const top5 = activeList.slice(0, 5);
  const bottom5 = activeList.length > 5 ? activeList.slice(-5) : [];
  const bottomStartRank = activeList.length - bottom5.length + 1;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Bản đồ mật độ Doanh nghiệp theo Tỉnh/TP
          </h2>
          <p className="text-xs text-slate-500">
            Năm {year} • Di chuột lên bản đồ hoặc bảng xếp hạng để xem chi tiết từng địa phương
          </p>
        </div>
        <select
          value={densityMetric}
          onChange={(e) =>
            setDensityMetric(e.target.value as "new" | "resumed" | "active")
          }
          className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#3972EC]"
        >
          <option value="new">DN thành lập mới / 1.000 dân</option>
          <option value="resumed">DN quay lại hoạt động / 1.000 dân</option>
          <option value="active">DN đang hoạt động / 1.000 dân</option>
        </select>
      </div>

      {loadingDensity ? (
        <div className="h-[480px] animate-pulse rounded-lg bg-slate-100" />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
          {/* Left: Vietnam SVG Map with floating legend */}
          <div className="xl:col-span-6 relative rounded-xl border border-slate-100 bg-slate-50/70 p-4 flex flex-col items-center">
            {/* Floating Legend Box (top-right) */}
            <div className="sm:absolute sm:right-4 sm:top-4 z-10 mb-3 sm:mb-0 rounded-lg border border-slate-200 bg-white/95 p-2.5 shadow-sm backdrop-blur">
              <div className="text-[11px] font-semibold text-slate-700 mb-1.5">
                {METRIC_LABELS[densityMetric]}
              </div>
              <div className="grid grid-cols-5 gap-1 text-center text-[10px] text-slate-500">
                {MAP_COLORS.map((color, i) => (
                  <div key={color} className="flex flex-col items-center gap-1">
                    <span
                      className="h-2 w-8 rounded-sm border border-slate-200"
                      style={{ backgroundColor: color }}
                    />
                    <span>≥{fmtDensity(thresholds[i])}</span>
                  </div>
                ))}
              </div>
            </div>

            <svg
              viewBox={`0 0 ${VIETNAM_MAP.width} ${VIETNAM_MAP.height}`}
              className="h-[460px] w-full max-w-[460px]"
              role="img"
              aria-label="Bản đồ 34 tỉnh, thành phố"
            >
              {VIETNAM_MAP.provinces.map((prov) => {
                const stat = statsBySiteId.get(prov.siteId);
                const density = stat?.metrics?.[densityMetric]?.density ?? null;
                const isActive = prov.siteId === activeSiteId;

                return (
                  <path
                    key={prov.siteId}
                    d={prov.path}
                    fill={getQuantileFill(density, thresholds)}
                    stroke={isActive ? "#F79108" : "#FFFFFF"}
                    strokeWidth={isActive ? 2.4 : 0.75}
                    className="cursor-pointer transition-opacity hover:opacity-90"
                    onMouseEnter={() => setHoveredSiteId(prov.siteId)}
                    onMouseLeave={() => setHoveredSiteId(null)}
                    onClick={() => onSelectProvince?.(String(prov.siteId))}
                  />
                );
              })}

              {/* Center orange dot for active province */}
              {activeMapMeta && (
                <circle
                  cx={activeMapMeta.cx}
                  cy={activeMapMeta.cy}
                  r={3.5}
                  fill="#F79108"
                  stroke="#FFFFFF"
                  strokeWidth={1.2}
                  className="pointer-events-none"
                />
              )}

              {VIETNAM_MAP.dots?.map(([x, y], idx) => (
                <circle
                  key={idx}
                  cx={x}
                  cy={y}
                  r={1.4}
                  fill="#3B82F6"
                  opacity={0.75}
                />
              ))}

              {VIETNAM_MAP.labels?.map((lbl) => (
                <text
                  key={lbl.text}
                  x={lbl.x}
                  y={lbl.y}
                  fontSize={10}
                  fill="#475569"
                  fontWeight={500}
                >
                  {lbl.text}
                </text>
              ))}
            </svg>
          </div>

          {/* Right: Blue Province Hero Card + Ranked Table */}
          <div className="xl:col-span-6 space-y-4">
            {/* Blue Summary Card */}
            <div className="rounded-xl bg-gradient-to-r from-[#0038A8] to-[#0052CC] p-5 text-white shadow-sm space-y-4">
              <div className="text-base font-bold">
                {activeSiteId
                  ? (provinceMap.get(activeSiteId) ?? `Tỉnh #${activeSiteId}`)
                  : "Toàn quốc"}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <div className="text-[11px] text-blue-100">
                    DN thành lập mới / 1.000 dân
                  </div>
                  <div className="mt-1 text-2xl font-bold tabular-nums">
                    {fmtDensity(activeStat?.metrics?.new?.density)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-blue-100/90">
                    {fmtInt(activeStat?.metrics?.new?.count)} DN
                    {rankOf(rankedNew, activeSiteId)
                      ? ` • Hạng ${rankOf(rankedNew, activeSiteId)}`
                      : ""}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-blue-100">
                    DN quay lại hoạt động / 1.000 dân
                  </div>
                  <div className="mt-1 text-2xl font-bold tabular-nums">
                    {fmtDensity(activeStat?.metrics?.resumed?.density)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-blue-100/90">
                    {fmtInt(activeStat?.metrics?.resumed?.count)} DN
                    {rankOf(rankedResumed, activeSiteId)
                      ? ` • Hạng ${rankOf(rankedResumed, activeSiteId)}`
                      : ""}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] text-blue-100">
                    DN đang hoạt động / 1.000 dân
                  </div>
                  <div className="mt-1 text-2xl font-bold tabular-nums">
                    {fmtDensity(activeStat?.metrics?.active?.density)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-blue-100/90">
                    {fmtInt(activeStat?.metrics?.active?.count)} DN
                    {rankOf(rankedActive, activeSiteId)
                      ? ` • Hạng ${rankOf(rankedActive, activeSiteId)}`
                      : ""}
                  </div>
                </div>
              </div>

              <div className="border-t border-white/15 pt-2.5 text-xs text-blue-100">
                Dân số trung bình năm {year}:{" "}
                <span className="font-semibold text-white">
                  {activeStat?.population
                    ? `${fmtInt(activeStat.population)} người`
                    : "—"}
                </span>
              </div>
            </div>

            {/* Top 5 & Bottom 5 Table */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="text-sm font-bold text-slate-900 mb-3">
                Xếp hạng theo từng tỉnh, thành phố
              </h3>

              {activeList.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Chưa có dữ liệu xếp hạng cho chỉ tiêu này năm {year}
                </div>
              ) : (
                <div className="text-xs">
                  <div className="grid grid-cols-12 items-center rounded-lg bg-slate-50 px-3 py-2 font-semibold text-slate-500 border border-slate-100">
                    <div className="col-span-2">Hạng</div>
                    <div className="col-span-6">Tỉnh/Thành phố</div>
                    <div className="col-span-4 text-right">
                      {METRIC_LABELS[densityMetric]}
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {top5.map((row, idx) => {
                      const isActive = row.siteId === activeSiteId;
                      return (
                        <div
                          key={row.siteId}
                          onMouseEnter={() => setHoveredSiteId(row.siteId)}
                          onMouseLeave={() => setHoveredSiteId(null)}
                          onClick={() => onSelectProvince?.(String(row.siteId))}
                          className={`grid grid-cols-12 items-center px-3 py-2 cursor-pointer transition-colors ${
                            isActive ? "bg-blue-50/80" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="col-span-2 font-medium text-slate-500">
                            {String(idx + 1).padStart(2, "0")}
                          </div>
                          <div className="col-span-7 font-semibold uppercase text-slate-800 truncate">
                            {row.name}
                          </div>
                          <div className="col-span-3 text-right font-bold text-emerald-600 tabular-nums">
                            {fmtDensity(row.density)}
                          </div>
                        </div>
                      );
                    })}

                    {bottom5.length > 0 && (
                      <div className="px-3 py-1.5 text-slate-400">...</div>
                    )}

                    {bottom5.map((row, idx) => {
                      const isActive = row.siteId === activeSiteId;
                      const rank = bottomStartRank + idx;
                      return (
                        <div
                          key={row.siteId}
                          onMouseEnter={() => setHoveredSiteId(row.siteId)}
                          onMouseLeave={() => setHoveredSiteId(null)}
                          onClick={() => onSelectProvince?.(String(row.siteId))}
                          className={`grid grid-cols-12 items-center px-3 py-2 cursor-pointer transition-colors ${
                            isActive ? "bg-blue-50/80" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="col-span-2 font-medium text-slate-500">
                            {rank}
                          </div>
                          <div className="col-span-7 font-semibold uppercase text-slate-800 truncate">
                            {row.name}
                          </div>
                          <div className="col-span-3 text-right font-bold text-rose-600 tabular-nums">
                            {fmtDensity(row.density)}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <p className="text-[11px] text-slate-400">
              Nguồn: Ranh giới hành chính: Nguyễn Duy Liêm (2025), Dữ liệu GIS Việt Nam (đã đơn giản hóa); Dân số: Cục Thống kê, Biểu V02.01.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function toTitleCaseVi(text: string): string {
  return text
    .toLocaleLowerCase("vi-VN")
    .replace(
      /(^|[\s(\-–,;/])(\S)/g,
      (_m, sep, ch) => sep + ch.toLocaleUpperCase("vi-VN")
    );
}

export function IndustryRankingSection({
  year,
  province,
}: {
  year: number;
  province: string;
}) {
  const [indicator, setIndicator] = useState("new");

  const { data: rankingData, isLoading: loadingRanking } = useQuery({
    queryKey: ["industry-ranking", year, province, indicator],
    queryFn: () =>
      getIndustryRanking({
        year,
        indicator,
        province: province || undefined,
      }),
    staleTime: 300_000,
  });

  const items = rankingData?.items ?? [];
  const maxVal = Math.max(...items.map((i) => Math.abs(i.value)), 1);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-slate-900">
            Xếp hạng ngành theo{" "}
            {rankingData?.indicatorName ??
              "SỐ LƯỢNG DOANH NGHIỆP THÀNH LẬP MỚI"}
          </h2>
          <p className="text-xs text-slate-500">
            {rankingData?.periodLabel ?? `Năm ${year}`} • di chuyển và đặt trỏ chuột tại tên Ngành kinh tế để xem đầy đủ
          </p>
        </div>
        <select
          value={indicator}
          onChange={(e) => setIndicator(e.target.value)}
          className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#3972EC]"
        >
          {RANKING_INDICATORS.map((ind) => (
            <option key={ind.id} value={ind.id}>
              {ind.label}
            </option>
          ))}
        </select>
      </div>

      {loadingRanking ? (
        <div className="h-72 animate-pulse rounded-lg bg-slate-100" />
      ) : items.length === 0 ? (
        <div className="flex h-60 items-center justify-center text-xs text-slate-400">
          Chưa có dữ liệu xếp hạng ngành cho bộ lọc hiện tại
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[680px]">
            <div className="grid grid-cols-12 items-center gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 border border-slate-100">
              <div className="col-span-1">Hạng</div>
              <div className="col-span-1">Mã ngành</div>
              <div className="col-span-4">Ngành kinh tế</div>
              <div className="col-span-3" />
              <div className="col-span-1 text-right">
                {rankingData?.unit === "doanh nghiệp" ? "Số DN" : "Giá trị"}
              </div>
              <div className="col-span-2 text-right">Biến động</div>
            </div>

            <div className="divide-y divide-slate-100">
              {items.map((item, idx) => {
                const rankStr = String(idx + 1).padStart(2, "0");
                const pct = Math.max(
                  2,
                  Math.round((Math.abs(item.value) / maxVal) * 100)
                );
                const g = item.growthPercent;
                const isPos = g !== null && g !== undefined && g >= 0;

                return (
                  <div
                    key={item.industryCode}
                    className="grid grid-cols-12 items-center gap-3 px-3 py-2.5 text-xs hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="col-span-1 font-medium text-slate-500">
                      {rankStr}
                    </div>
                    <div className="col-span-1 font-semibold text-slate-700">
                      {item.industryCode}
                    </div>
                    <div
                      className="col-span-4 truncate font-medium text-slate-800"
                      title={item.industryName}
                    >
                      {toTitleCaseVi(item.industryName)}
                    </div>
                    <div className="col-span-3">
                      <div className="h-3.5 w-full rounded bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded bg-[#2563EB] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <div className="col-span-1 text-right font-semibold text-slate-900 tabular-nums">
                      {new Intl.NumberFormat("vi-VN", {
                        maximumFractionDigits: 2,
                      }).format(item.value)}
                    </div>
                    <div className="col-span-2 text-right font-semibold tabular-nums">
                      {g === null || g === undefined ? (
                        <span className="text-slate-400">—</span>
                      ) : (
                        <span
                          className={`inline-flex items-center justify-end gap-1 ${
                            isPos ? "text-emerald-600" : "text-rose-600"
                          }`}
                        >
                          {isPos ? (
                            <TrendingUp className="h-3.5 w-3.5" />
                          ) : (
                            <TrendingDown className="h-3.5 w-3.5" />
                          )}
                          {new Intl.NumberFormat("vi-VN", {
                            maximumFractionDigits: 2,
                          }).format(Math.abs(g))}
                          %
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
