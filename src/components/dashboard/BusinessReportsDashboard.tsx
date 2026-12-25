"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  getBusinessLinesL1,
  getFinancialPanel,
  getLatestDataYear,
  getOverviewPanel,
  getProvincesList,
  getRealtimeKpis,
} from "@/lib/api";
import type { ReportTab } from "@/lib/types";
import { HeroBanner } from "./HeroBanner";
import { FilterBar } from "./FilterBar";
import { RadarOverviewSection } from "./RadarOverviewSection";
import {
  DensityMapSection,
  IndustryRankingSection,
} from "./IndustryAndMapSection";
import {
  FinancialTab,
  NonFinancialTab,
} from "./FinancialAndNonFinancialSection";
import { MethodologyTab } from "./MethodologyTab";

function normalizeTab(raw: string | null): ReportTab {
  if (raw === "tai-chinh" || raw === "financial") return "tai-chinh";
  if (raw === "phi-tai-chinh" || raw === "non-financial") return "phi-tai-chinh";
  if (raw === "phuong-phap-luan" || raw === "methodology")
    return "phuong-phap-luan";
  return "tong-quan";
}

export function BusinessReportsDashboard() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = normalizeTab(searchParams.get("tab"));
  const rawTinh = searchParams.get("tinh");
  const selectedProvinces: string[] =
    rawTinh === null
      ? ["83"]
      : rawTinh === "all" || rawTinh.trim() === ""
        ? []
        : Array.from(
            new Set(
              rawTinh
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          ).slice(0, 5);
  const province = selectedProvinces[0] ?? "";
  const includeNational = searchParams.get("caNuoc") !== "0";
  const year = Number(searchParams.get("nam") ?? "2024") || 2024;
  const rawTuNam = searchParams.get("tuNam");
  const parsedFromYear = rawTuNam ? Number(rawTuNam) : NaN;
  const fromYear =
    Number.isFinite(parsedFromYear) && parsedFromYear >= 2015
      ? Math.min(parsedFromYear, year)
      : Math.max(2021, year - 4);
  const businessLine = searchParams.get("nganh") ?? "";
  const capitalSource = searchParams.get("von") ?? "";
  const scale = searchParams.get("quymo") ?? "";
  const granularity = searchParams.get("ky") ?? "year";

  const updateParams = (updates: Record<string, string>) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) next.set(k, v);
      else next.delete(k);
    });
    router.replace(`/dashboard/business-reports?${next.toString()}`, {
      scroll: false,
    });
  };

  const { data: latestYears } = useQuery({
    queryKey: ["latest-data-year"],
    queryFn: getLatestDataYear,
    staleTime: 3_600_000,
  });

  const { data: provinces = [] } = useQuery({
    queryKey: ["provinces-list"],
    queryFn: getProvincesList,
    staleTime: 1_800_000,
  });

  const { data: businessLines = [] } = useQuery({
    queryKey: ["business-lines-l1"],
    queryFn: getBusinessLinesL1,
    staleTime: 1_800_000,
  });

  const { data: realtimeKpis, isLoading: loadingKpis } = useQuery({
    queryKey: ["realtime-kpis"],
    queryFn: getRealtimeKpis,
    staleTime: 60_000,
    refetchInterval: 30_000,
  });

  const { data: overviewPanel, isLoading: loadingOverview } = useQuery({
    queryKey: ["overview-panel", year, province, businessLine],
    queryFn: () =>
      getOverviewPanel({
        year,
        province: province || undefined,
        businessLine: businessLine || undefined,
      }),
    enabled: activeTab === "tong-quan",
    staleTime: 300_000,
  });

  const { data: financialPanel, isLoading: loadingFinancialPanel } = useQuery({
    queryKey: ["financial-panel", year, province],
    queryFn: () =>
      getFinancialPanel({
        year,
        province: province || undefined,
      }),
    enabled: activeTab === "tong-quan",
    staleTime: 300_000,
  });

  return (
    <div className="space-y-5">
      {/* 1. Hero Banner + Realtime KPIs above tabs */}
      <HeroBanner realtimeKpis={realtimeKpis} isLoadingKpis={loadingKpis} />

      {/* 2. Tab Navigator + Filters */}
      <FilterBar
        activeTab={activeTab}
        onTabChange={(tab) => updateParams({ tab })}
        province={province}
        onProvinceChange={(tinh) => updateParams({ tinh: tinh || "all" })}
        selectedProvinces={selectedProvinces}
        onSelectedProvincesChange={(list) =>
          updateParams({ tinh: list.length > 0 ? list.slice(0, 5).join(",") : "all" })
        }
        includeNational={includeNational}
        onIncludeNationalChange={(val) =>
          updateParams({ caNuoc: val ? "" : "0" })
        }
        fromYear={fromYear}
        toYear={year}
        onYearRangeChange={(f, t) =>
          updateParams({ tuNam: String(f), nam: String(t) })
        }
        year={year}
        onYearChange={(nam) => updateParams({ nam: String(nam) })}
        businessLine={businessLine}
        onBusinessLineChange={(nganh) => updateParams({ nganh })}
        capitalSource={capitalSource}
        onCapitalSourceChange={(von) => updateParams({ von })}
        scale={scale}
        onScaleChange={(quymo) => updateParams({ quymo })}
        granularity={granularity}
        onGranularityChange={(ky) => updateParams({ ky })}
        provinces={provinces}
        businessLines={businessLines}
        availableYears={
          latestYears?.availableYears ?? [2021, 2022, 2023, 2024, 2025]
        }
      />

      {/* 3. Tab Contents matching original hierarchy */}
      {activeTab === "tong-quan" && (
        <div className="space-y-5">
          <DensityMapSection
            year={year}
            provinces={provinces}
            selectedProvince={province}
            onSelectProvince={(tinh) => updateParams({ tinh })}
          />
          <RadarOverviewSection
            data={overviewPanel}
            isLoading={loadingOverview}
            titlePrefix="Tổng quan"
          />
          <RadarOverviewSection
            data={financialPanel}
            isLoading={loadingFinancialPanel}
            titlePrefix="Chỉ số Tài chính"
          />
          <IndustryRankingSection year={year} province={province} />
        </div>
      )}

      {activeTab === "tai-chinh" && (
        <FinancialTab
          year={year}
          fromYear={fromYear}
          province={province}
          selectedProvinces={selectedProvinces}
          includeNational={includeNational}
          provincesList={provinces}
          businessLine={businessLine}
          capitalSource={capitalSource}
          scale={scale}
        />
      )}

      {activeTab === "phi-tai-chinh" && (
        <NonFinancialTab
          year={year}
          province={province}
          selectedProvinces={selectedProvinces}
          includeNational={includeNational}
          provincesList={provinces}
          businessLine={businessLine}
          capitalSource={capitalSource}
          scale={scale}
          granularity={granularity}
        />
      )}

      {activeTab === "phuong-phap-luan" && <MethodologyTab />}
    </div>
  );
}
