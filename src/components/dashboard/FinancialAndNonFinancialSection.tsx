"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  getEnterpriseRanking,
  getFinancialIndices,
  getGrowthStreak,
  getNonFinancialIndices,
} from "@/lib/api";
import type {
  EnterpriseRankingTrendPoint,
  OptionItem,
  TimeSeriesBlock,
  TimeSeriesSeries,
} from "@/lib/types";
import { AlertCircle, BarChart2 } from "lucide-react";
import { TimeSeriesChartCard } from "./TimeSeriesChartCard";
import { IndicatorMenuNav } from "./IndicatorMenuNav";

interface TabPanelProps {
  year: number;
  fromYear?: number;
  province: string;
  selectedProvinces?: string[];
  includeNational?: boolean;
  provincesList?: OptionItem[];
  businessLine: string;
  capitalSource: string;
  scale: string;
  granularity?: string;
}

function isNationalSeries(s: TimeSeriesSeries): boolean {
  const k = s.key.toLowerCase();
  const l = s.label.toLowerCase();
  return (
    k === "national" ||
    k === "all" ||
    k === "vietnam" ||
    k === "vn" ||
    l.includes("cả nước") ||
    l.includes("toàn quốc")
  );
}

const FINANCIAL_GROUPS = [
  { id: "profitability", label: "HIỆU SUẤT SINH LỜI" },
  { id: "growth", label: "TỐC ĐỘ TĂNG TRƯỞNG" },
  { id: "efficiency", label: "HIỆU QUẢ HOẠT ĐỘNG" },
  { id: "capital-structure", label: "CẤU TRÚC VỐN VÀ THANH KHOẢN" },
];

const NON_FINANCIAL_GROUPS = [
  { id: "enterprise-count", label: "SỐ LƯỢNG DOANH NGHIỆP" },
  { id: "labor", label: "TÌNH HÌNH LAO ĐỘNG" },
  { id: "tax", label: "ĐÓNG GÓP VÀO NGÂN SÁCH" },
  { id: "trade", label: "XUẤT NHẬP KHẨU" },
  { id: "investment", label: "ĐẦU TƯ" },
  { id: "credit", label: "TÍN DỤNG" },
];

function IndicatorPlaceholderCard({
  indicatorName,
  reason,
}: {
  indicatorName?: string;
  reason?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-amber-300 bg-amber-50/50 p-8 text-center space-y-2">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700">
        <AlertCircle className="h-5 w-5" />
      </div>
      <h3 className="text-sm font-bold text-slate-900">
        {indicatorName || "Chỉ tiêu đang chờ dữ liệu"}
      </h3>
      <p className="text-xs text-slate-600 max-w-md mx-auto">
        {reason ||
          "Dữ liệu cho chỉ tiêu này hiện chưa có trên hệ thống nguồn và sẽ hiển thị khi được bổ sung."}
      </p>
    </div>
  );
}

function TrendSparkline({
  trend,
}: {
  trend?: EnterpriseRankingTrendPoint[];
}) {
  if (!trend || trend.length === 0) {
    return <span className="text-slate-400">—</span>;
  }
  const vals = trend
    .map((t) => t.value)
    .filter((v): v is number => v !== null && v !== undefined);
  const maxAbs = Math.max(...vals.map((v) => Math.abs(v)), 1);

  return (
    <div className="inline-flex items-end gap-1 h-5">
      {trend.map((pt, i) => {
        if (pt.value === null || pt.value === undefined) {
          return (
            <span
              key={pt.year}
              title={`${pt.year}: Không có dữ liệu`}
              className="w-2.5 h-0.5 bg-slate-200 rounded-sm"
            />
          );
        }
        const prev = i > 0 ? trend[i - 1].value : null;
        let barColor = "bg-slate-400";
        if (prev !== null && prev !== undefined) {
          barColor = pt.value >= prev ? "bg-emerald-500" : "bg-rose-500";
        }
        const hPct = Math.max(20, Math.round((Math.abs(pt.value) / maxAbs) * 100));
        return (
          <span
            key={pt.year}
            title={`${pt.year}: ${new Intl.NumberFormat("vi-VN").format(pt.value)}`}
            className={`w-2.5 rounded-t-sm ${barColor}`}
            style={{ height: `${hPct}%` }}
          />
        );
      })}
    </div>
  );
}

export function FinancialTab({
  year,
  fromYear: fromYearProp,
  province,
  selectedProvinces,
  includeNational = true,
  provincesList = [],
  businessLine,
  capitalSource,
  scale,
}: TabPanelProps) {
  const [group, setGroup] = useState("profitability");
  const [indicator, setIndicator] = useState("");
  const fromYear = Math.min(fromYearProp ?? Math.max(2021, year - 4), year);

  const activeProvinces = useMemo(() => {
    if (selectedProvinces !== undefined) {
      return selectedProvinces.slice(0, 5);
    }
    return province ? [province] : [];
  }, [selectedProvinces, province]);

  const showNational = includeNational || activeProvinces.length === 0;

  // Which scope is focused for the detail breakdowns (capital/scale/streak/Top 10): "" = Cả nước
  const [detailProvince, setDetailProvince] = useState<string>(
    activeProvinces[0] ?? ""
  );

  useEffect(() => {
    if (activeProvinces.length === 0) {
      setDetailProvince("");
    } else if (
      detailProvince !== "" &&
      !activeProvinces.includes(detailProvince)
    ) {
      setDetailProvince(activeProvinces[0]);
    } else if (detailProvince === "" && !showNational) {
      setDetailProvince(activeProvinces[0]);
    }
  }, [activeProvinces, detailProvince, showNational]);

  // Always fetch national (province="") when showNational is true, plus each selected province
  const queryTargets = useMemo(() => {
    const list: string[] = [];
    if (showNational) list.push("");
    activeProvinces.forEach((p) => {
      if (!list.includes(p)) list.push(p);
    });
    return list.length > 0 ? list : [""];
  }, [showNational, activeProvinces]);

  const multiQueries = useQueries({
    queries: queryTargets.map((provId) => ({
      queryKey: [
        "financial-indices",
        group,
        indicator,
        fromYear,
        year,
        provId,
        businessLine,
        capitalSource,
        scale,
      ],
      queryFn: () =>
        getFinancialIndices({
          group,
          indicator: indicator || undefined,
          fromYear,
          toYear: year,
          province: provId || undefined,
          businessLine: businessLine || undefined,
          capitalSource: capitalSource || undefined,
          scale: scale || undefined,
        }),
      staleTime: 300_000,
    })),
  });

  const loadingIndices = multiQueries.some((q) => q.isLoading);
  const queryByProv = useMemo(() => {
    const map = new Map<string, (typeof multiQueries)[number]["data"]>();
    queryTargets.forEach((p, idx) => {
      map.set(p, multiQueries[idx]?.data);
    });
    return map;
  }, [queryTargets, multiQueries]);

  const indicesData =
    queryByProv.get(detailProvince) ?? multiQueries.find((q) => q.data)?.data;

  const activeIndicatorId = indicator || indicesData?.indicatorId || "";

  const provinceLabelMap = useMemo(
    () => new Map(provincesList.map((p) => [p.value, p.label])),
    [provincesList]
  );

  // Merge selected provinces (up to 5) + optional Cả nước benchmark into one comparison chart
  const combinedLocalVsNational: TimeSeriesBlock | undefined = useMemo(() => {
    const baseBlock = multiQueries.find((q) => q.data?.localVsNational)?.data
      ?.localVsNational;
    if (!baseBlock) return undefined;

    const mergedSeries: TimeSeriesSeries[] = [];

    activeProvinces.forEach((provId) => {
      const block = queryByProv.get(provId)?.localVsNational;
      if (!block) return;
      const localSeries =
        block.series.find((s) => !isNationalSeries(s)) ?? block.series[0];
      if (localSeries && !isNationalSeries(localSeries)) {
        mergedSeries.push({
          ...localSeries,
          key: `prov_${provId}`,
          label: provinceLabelMap.get(provId) ?? localSeries.label,
        });
      }
    });

    let nationalSeries: TimeSeriesSeries | undefined;
    if (showNational) {
      const natBlock = queryByProv.get("")?.localVsNational;
      const candidate =
        natBlock?.benchmark ??
        natBlock?.series.find(isNationalSeries) ??
        natBlock?.series[0] ??
        baseBlock.benchmark ??
        baseBlock.series.find(isNationalSeries);
      if (candidate) {
        nationalSeries = {
          ...candidate,
          key: "national",
          label: "Cả nước",
        };
      }
    }

    if (mergedSeries.length === 0 && nationalSeries) {
      return {
        ...baseBlock,
        series: [nationalSeries],
        benchmark: undefined,
      };
    }

    return {
      ...baseBlock,
      series: mergedSeries,
      benchmark: showNational ? nationalSeries : undefined,
    };
  }, [activeProvinces, showNational, multiQueries, queryByProv, provinceLabelMap]);

  const { data: growthStreak } = useQuery({
    queryKey: [
      "growth-streak",
      "financial",
      activeIndicatorId,
      fromYear,
      year,
      detailProvince,
      businessLine,
      capitalSource,
      scale,
    ],
    queryFn: () =>
      getGrowthStreak({
        group: "financial",
        indicator: activeIndicatorId,
        fromYear,
        toYear: year,
        province: detailProvince || undefined,
        businessLine: businessLine || undefined,
        capitalSource: capitalSource || undefined,
        scale: scale || undefined,
      }),
    enabled: Boolean(activeIndicatorId) && !indicesData?.isPlaceholder,
    staleTime: 300_000,
  });

  const { data: rankingData } = useQuery({
    queryKey: [
      "enterprise-ranking",
      group,
      activeIndicatorId,
      fromYear,
      year,
      detailProvince,
      businessLine,
      capitalSource,
      scale,
    ],
    queryFn: () =>
      getEnterpriseRanking({
        group,
        indicator: activeIndicatorId || undefined,
        fromYear,
        toYear: year,
        province: detailProvince || undefined,
        businessLine: businessLine || undefined,
        capitalSource: capitalSource || undefined,
        scale: scale || undefined,
      }),
    enabled: Boolean(activeIndicatorId) && !indicesData?.isPlaceholder,
    staleTime: 300_000,
  });

  return (
    <div className="space-y-5">
      <IndicatorMenuNav
        groups={FINANCIAL_GROUPS}
        activeGroup={group}
        onGroupChange={(g) => {
          setGroup(g);
          setIndicator("");
        }}
        indicators={indicesData?.indicators ?? []}
        activeIndicator={activeIndicatorId}
        onIndicatorChange={setIndicator}
        isLoadingIndicators={loadingIndices}
      />

      {loadingIndices ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : indicesData?.isPlaceholder ? (
        <IndicatorPlaceholderCard
          indicatorName={indicesData.indicatorName}
          reason={indicesData.placeholderReason}
        />
      ) : (
        <div className="space-y-5">
          {growthStreak && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="text-xs font-medium text-slate-600">
                  Tỷ lệ doanh nghiệp có{" "}
                  <span className="font-semibold text-slate-900">
                    {growthStreak.indicatorName}
                  </span>{" "}
                  tăng trưởng dương liên tiếp trong giai đoạn{" "}
                  {growthStreak.fromYear} - {growthStreak.toYear}
                </div>
                <div className="text-2xl font-bold text-emerald-600 tabular-nums">
                  {new Intl.NumberFormat("vi-VN").format(
                    growthStreak.positiveStreakRatio
                  )}
                  %
                </div>
                <div className="text-[11px] text-slate-500">
                  Trên{" "}
                  {new Intl.NumberFormat("vi-VN").format(
                    growthStreak.fullDataCount
                  )}{" "}
                  DN có đầy đủ dữ liệu trong giai đoạn
                </div>
                <div className="flex items-center gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF4FF] text-[#002C8C]">
                    <BarChart2 className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Tỷ lệ doanh nghiệp tăng trưởng{" "}
                      {growthStreak.indicatorName.toLowerCase()} liên tiếp trên 20%
                    </div>
                    <div className="text-sm font-bold text-[#002C8C] tabular-nums">
                      {new Intl.NumberFormat("vi-VN").format(
                        growthStreak.strongGrowthRatio
                      )}
                      %
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
                <div className="text-xs font-medium text-slate-600">
                  Tỷ lệ doanh nghiệp có{" "}
                  <span className="font-semibold text-slate-900">
                    {growthStreak.indicatorName}
                  </span>{" "}
                  tăng trưởng âm liên tiếp trong giai đoạn{" "}
                  {growthStreak.fromYear} - {growthStreak.toYear}
                </div>
                <div className="text-2xl font-bold text-rose-600 tabular-nums">
                  {new Intl.NumberFormat("vi-VN").format(
                    growthStreak.negativeStreakRatio
                  )}
                  %
                </div>
                <div className="text-[11px] text-slate-500">
                  Trên{" "}
                  {new Intl.NumberFormat("vi-VN").format(
                    growthStreak.fullDataCount
                  )}{" "}
                  DN có đầy đủ dữ liệu trong giai đoạn
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="lg:col-span-2">
              <TimeSeriesChartCard
                title={
                  activeProvinces.length === 0
                    ? `${indicesData?.indicatorName ?? "Chỉ số"} (Cả nước)`
                    : activeProvinces.length > 1
                      ? `${indicesData?.indicatorName ?? "Chỉ số"} (So sánh ${activeProvinces.length} tỉnh/thành${showNational ? " vs Cả nước" : ""})`
                      : `${indicesData?.indicatorName ?? "Chỉ số"} (${
                          provinceLabelMap.get(activeProvinces[0]) ?? "Địa phương"
                        }${showNational ? " vs Cả nước" : ""})`
                }
                block={combinedLocalVsNational}
                variant="bar"
                showBarLabels={
                  activeProvinces.length + (showNational ? 1 : 0) <= 2
                }
              />
            </div>

            {activeProvinces.length >= 1 && (activeProvinces.length > 1 || showNational) && (
              <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <span className="text-xs font-semibold text-slate-600">
                  Xem chi tiết theo nguồn vốn, quy mô &amp; Top 10 của:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {showNational && (
                    <button
                      type="button"
                      onClick={() => setDetailProvince("")}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        detailProvince === ""
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      Cả nước
                    </button>
                  )}
                  {activeProvinces.map((pid) => {
                    const isFocused = pid === detailProvince;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setDetailProvince(pid)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isFocused
                            ? "bg-[#002C8C] text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {provinceLabelMap.get(pid) ?? pid}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <TimeSeriesChartCard
              title={`${indicesData?.indicatorName ?? "Chỉ số"} theo nguồn vốn — ${
                detailProvince
                  ? (provinceLabelMap.get(detailProvince) ?? detailProvince)
                  : "Cả nước"
              }`}
              block={indicesData?.byCapitalSource}
              variant="line"
            />
            <TimeSeriesChartCard
              title={`${indicesData?.indicatorName ?? "Chỉ số"} theo quy mô vốn — ${
                detailProvince
                  ? (provinceLabelMap.get(detailProvince) ?? detailProvince)
                  : "Cả nước"
              }`}
              block={indicesData?.byScale}
              variant="line"
            />

            {rankingData?.items && rankingData.items.length > 0 && (
              <div className="lg:col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-baseline gap-2 mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Top 10 - {rankingData.metricName ?? indicesData?.indicatorName ?? ""}
                  </h3>
                  <span className="text-xs text-slate-500">
                    Năm {rankingData.year ?? year}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                        <th className="py-2.5 px-3 w-24">Thứ hạng</th>
                        <th className="py-2.5 px-3">Tên doanh nghiệp</th>
                        <th className="py-2.5 px-3 text-right">
                          Xu hướng ({fromYear} - {year})
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rankingData.items.slice(0, 10).map((row, idx) => (
                        <tr
                          key={row.taxId ?? row.taxCode ?? idx}
                          className="hover:bg-slate-50/70"
                        >
                          <td className="py-2.5 px-3">
                            <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-[11px] font-bold text-[#002C8C]">
                              {row.rank ?? idx + 1}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="font-semibold text-slate-900">
                              {row.enterpriseName ?? "—"}
                            </span>
                            {(row.taxId ?? row.taxCode) && (
                              <span className="ml-2 text-[11px] text-slate-500">
                                MST: {row.taxId ?? row.taxCode}
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-right">
                            <TrendSparkline trend={row.trend} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function NonFinancialTab({
  year,
  province,
  selectedProvinces,
  includeNational = true,
  provincesList = [],
  businessLine,
  capitalSource,
  scale,
  granularity = "year",
}: TabPanelProps) {
  const [group, setGroup] = useState("enterprise-count");
  const [indicator, setIndicator] = useState("");
  const fromYear = Math.max(2021, year - 3);

  const activeProvinces = useMemo(() => {
    if (selectedProvinces !== undefined) {
      return selectedProvinces.slice(0, 5);
    }
    return province ? [province] : [];
  }, [selectedProvinces, province]);

  const showNational = includeNational || activeProvinces.length === 0;

  const [detailProvince, setDetailProvince] = useState<string>(
    activeProvinces[0] ?? ""
  );

  useEffect(() => {
    if (activeProvinces.length === 0) {
      setDetailProvince("");
    } else if (
      detailProvince !== "" &&
      !activeProvinces.includes(detailProvince)
    ) {
      setDetailProvince(activeProvinces[0]);
    } else if (detailProvince === "" && !showNational) {
      setDetailProvince(activeProvinces[0]);
    }
  }, [activeProvinces, detailProvince, showNational]);

  const queryTargets = useMemo(() => {
    const list: string[] = [];
    if (showNational) list.push("");
    activeProvinces.forEach((p) => {
      if (!list.includes(p)) list.push(p);
    });
    return list.length > 0 ? list : [""];
  }, [showNational, activeProvinces]);

  const multiQueries = useQueries({
    queries: queryTargets.map((provId) => ({
      queryKey: [
        "non-financial-indices",
        group,
        indicator,
        fromYear,
        year,
        granularity,
        provId,
        businessLine,
        capitalSource,
        scale,
      ],
      queryFn: () =>
        getNonFinancialIndices({
          group,
          indicator: indicator || undefined,
          fromYear,
          toYear: year,
          granularity,
          province: provId || undefined,
          businessLine: businessLine || undefined,
          capitalSource: capitalSource || undefined,
          scale: scale || undefined,
        }),
      staleTime: 300_000,
    })),
  });

  const isLoading = multiQueries.some((q) => q.isLoading);
  const queryByProv = useMemo(() => {
    const map = new Map<string, (typeof multiQueries)[number]["data"]>();
    queryTargets.forEach((p, idx) => {
      map.set(p, multiQueries[idx]?.data);
    });
    return map;
  }, [queryTargets, multiQueries]);

  const indicesData =
    queryByProv.get(detailProvince) ?? multiQueries.find((q) => q.data)?.data;

  const activeIndicatorId = indicator || indicesData?.indicatorId || "";

  const provinceLabelMap = useMemo(
    () => new Map(provincesList.map((p) => [p.value, p.label])),
    [provincesList]
  );

  const combinedTopBlock: TimeSeriesBlock | undefined = useMemo(() => {
    const getMain = (d?: (typeof multiQueries)[number]["data"]) =>
      d?.byProvince ?? d?.localVsNational;
    const baseBlock = getMain(multiQueries.find((q) => getMain(q.data))?.data);
    if (!baseBlock) return undefined;

    const mergedSeries: TimeSeriesSeries[] = [];

    activeProvinces.forEach((provId) => {
      const block = getMain(queryByProv.get(provId));
      if (!block) return;
      const localSeries =
        block.series.find((s) => !isNationalSeries(s)) ?? block.series[0];
      if (localSeries && !isNationalSeries(localSeries)) {
        mergedSeries.push({
          ...localSeries,
          key: `prov_${provId}`,
          label: provinceLabelMap.get(provId) ?? localSeries.label,
        });
      }
    });

    let nationalSeries: TimeSeriesSeries | undefined;
    if (showNational) {
      const natBlock = getMain(queryByProv.get(""));
      const candidate =
        natBlock?.benchmark ??
        natBlock?.series.find(isNationalSeries) ??
        natBlock?.series[0] ??
        baseBlock.benchmark ??
        baseBlock.series.find(isNationalSeries);
      if (candidate) {
        nationalSeries = {
          ...candidate,
          key: "national",
          label: "Cả nước",
        };
      }
    }

    if (mergedSeries.length === 0 && nationalSeries) {
      return {
        ...baseBlock,
        series: [nationalSeries],
        benchmark: undefined,
      };
    }

    return {
      ...baseBlock,
      series: mergedSeries,
      benchmark: showNational ? nationalSeries : undefined,
    };
  }, [activeProvinces, showNational, multiQueries, queryByProv, provinceLabelMap]);

  return (
    <div className="space-y-5">
      <IndicatorMenuNav
        groups={NON_FINANCIAL_GROUPS}
        activeGroup={group}
        onGroupChange={(g) => {
          setGroup(g);
          setIndicator("");
        }}
        indicators={indicesData?.indicators ?? []}
        activeIndicator={activeIndicatorId}
        onIndicatorChange={setIndicator}
        isLoadingIndicators={isLoading}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : indicesData?.isPlaceholder ? (
        <IndicatorPlaceholderCard
          indicatorName={indicesData.indicatorName}
          reason={indicesData.placeholderReason}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <TimeSeriesChartCard
              title={
                activeProvinces.length === 0
                  ? `${indicesData?.indicatorName ?? "Chỉ số"} (Cả nước)`
                  : activeProvinces.length > 1
                    ? `${indicesData?.indicatorName ?? "Chỉ số"} (So sánh ${activeProvinces.length} tỉnh/thành${showNational ? " vs Cả nước" : ""})`
                    : `${indicesData?.indicatorName ?? "Chỉ số"} (${
                        provinceLabelMap.get(activeProvinces[0]) ?? "Địa phương"
                      }${showNational ? " vs Cả nước" : ""})`
              }
              block={combinedTopBlock}
              variant="bar"
              showBarLabels={
                granularity === "year" &&
                activeProvinces.length + (showNational ? 1 : 0) <= 2
              }
            />
          </div>

          {activeProvinces.length >= 1 &&
            (activeProvinces.length > 1 || showNational) && (
              <div className="lg:col-span-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
                <span className="text-xs font-semibold text-slate-600">
                  Xem chi tiết theo nguồn vốn &amp; quy mô của:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {showNational && (
                    <button
                      type="button"
                      onClick={() => setDetailProvince("")}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                        detailProvince === ""
                          ? "bg-emerald-600 text-white shadow-sm"
                          : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                      }`}
                    >
                      Cả nước
                    </button>
                  )}
                  {activeProvinces.map((pid) => {
                    const isFocused = pid === detailProvince;
                    return (
                      <button
                        key={pid}
                        type="button"
                        onClick={() => setDetailProvince(pid)}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                          isFocused
                            ? "bg-[#002C8C] text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {provinceLabelMap.get(pid) ?? pid}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

          <TimeSeriesChartCard
            title={`${indicesData?.indicatorName ?? "Chỉ số"} theo nguồn vốn — ${
              detailProvince
                ? (provinceLabelMap.get(detailProvince) ?? detailProvince)
                : "Cả nước"
            }`}
            block={indicesData?.byCapitalSource}
            variant="bar"
            showBarLabels={false}
          />
          <TimeSeriesChartCard
            title={`${indicesData?.indicatorName ?? "Chỉ số"} theo quy mô doanh nghiệp — ${
              detailProvince
                ? (provinceLabelMap.get(detailProvince) ?? detailProvince)
                : "Cả nước"
            }`}
            block={indicesData?.byScale}
            variant="bar"
            showBarLabels={false}
          />
        </div>
      )}
    </div>
  );
}
