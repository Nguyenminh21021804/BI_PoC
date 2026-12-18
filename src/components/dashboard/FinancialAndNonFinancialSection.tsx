"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getEnterpriseRanking,
  getFinancialIndices,
  getGrowthStreak,
  getNonFinancialIndices,
} from "@/lib/api";
import type { EnterpriseRankingTrendPoint } from "@/lib/types";
import { AlertCircle, BarChart2 } from "lucide-react";
import { TimeSeriesChartCard } from "./TimeSeriesChartCard";
import { IndicatorMenuNav } from "./IndicatorMenuNav";

interface TabPanelProps {
  year: number;
  province: string;
  businessLine: string;
  capitalSource: string;
  scale: string;
  granularity?: string;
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
  province,
  businessLine,
  capitalSource,
  scale,
}: TabPanelProps) {
  const [group, setGroup] = useState("profitability");
  const [indicator, setIndicator] = useState("");
  const fromYear = Math.max(2021, year - 4);

  const { data: indicesData, isLoading: loadingIndices } = useQuery({
    queryKey: [
      "financial-indices",
      group,
      indicator,
      fromYear,
      year,
      province,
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
        province: province || undefined,
        businessLine: businessLine || undefined,
        capitalSource: capitalSource || undefined,
        scale: scale || undefined,
      }),
    staleTime: 300_000,
  });

  const activeIndicatorId = indicator || indicesData?.indicatorId || "";

  const { data: growthStreak } = useQuery({
    queryKey: [
      "growth-streak",
      "financial",
      activeIndicatorId,
      fromYear,
      year,
      province,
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
        province: province || undefined,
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
      province,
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
        province: province || undefined,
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
                title={`${indicesData?.indicatorName ?? "Chỉ số"} (Địa phương vs Cả nước)`}
                block={indicesData?.localVsNational}
                variant="bar"
              />
            </div>
            <TimeSeriesChartCard
              title={`${indicesData?.indicatorName ?? "Chỉ số"} theo nguồn vốn`}
              block={indicesData?.byCapitalSource}
              variant="line"
            />
            <TimeSeriesChartCard
              title={`${indicesData?.indicatorName ?? "Chỉ số"} theo quy mô vốn`}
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
  businessLine,
  capitalSource,
  scale,
  granularity = "year",
}: TabPanelProps) {
  const [group, setGroup] = useState("enterprise-count");
  const [indicator, setIndicator] = useState("");
  const fromYear = Math.max(2021, year - 3);

  const { data: indicesData, isLoading } = useQuery({
    queryKey: [
      "non-financial-indices",
      group,
      indicator,
      fromYear,
      year,
      granularity,
      province,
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
        province: province || undefined,
        businessLine: businessLine || undefined,
        capitalSource: capitalSource || undefined,
        scale: scale || undefined,
      }),
    staleTime: 300_000,
  });

  const activeIndicatorId = indicator || indicesData?.indicatorId || "";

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
              title={`${indicesData?.indicatorName ?? "Chỉ số"} (Theo Tỉnh/TP vs Cả nước)`}
              block={indicesData?.byProvince ?? indicesData?.localVsNational}
              variant="bar"
            />
          </div>
          <TimeSeriesChartCard
            title={`${indicesData?.indicatorName ?? "Chỉ số"} theo nguồn vốn`}
            block={indicesData?.byCapitalSource}
            variant="bar"
            showBarLabels={false}
          />
          <TimeSeriesChartCard
            title={`${indicesData?.indicatorName ?? "Chỉ số"} theo quy mô doanh nghiệp`}
            block={indicesData?.byScale}
            variant="bar"
            showBarLabels={false}
          />
        </div>
      )}
    </div>
  );
}
