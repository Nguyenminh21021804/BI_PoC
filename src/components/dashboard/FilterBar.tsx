"use client";

import type { OptionItem, ReportTab } from "@/lib/types";
import {
  Building2,
  Calendar,
  Coins,
  Filter,
  Layers,
  MapPin,
} from "lucide-react";

interface FilterBarProps {
  activeTab: ReportTab;
  onTabChange: (tab: ReportTab) => void;
  province: string;
  onProvinceChange: (province: string) => void;
  year: number;
  onYearChange: (year: number) => void;
  businessLine: string;
  onBusinessLineChange: (line: string) => void;
  capitalSource: string;
  onCapitalSourceChange: (val: string) => void;
  scale: string;
  onScaleChange: (val: string) => void;
  granularity: string;
  onGranularityChange: (val: string) => void;
  provinces: OptionItem[];
  businessLines: OptionItem[];
  availableYears: number[];
}

const TABS: Array<{ id: ReportTab; label: string }> = [
  { id: "tong-quan", label: "Tổng quan" },
  { id: "tai-chinh", label: "Chỉ số tài chính" },
  { id: "phi-tai-chinh", label: "Chỉ số phi tài chính" },
  { id: "phuong-phap-luan", label: "Phương pháp luận" },
];

const CAPITAL_SOURCES = [
  { value: "", label: "Tất cả nguồn vốn" },
  { value: "STATE", label: "Nhà nước" },
  { value: "PRIVATE", label: "Tư nhân" },
  { value: "FDI", label: "Vốn đầu tư nước ngoài (FDI)" },
];

const SCALES = [
  { value: "", label: "Tất cả quy mô" },
  { value: "LARGE", label: "Quy mô lớn" },
  { value: "MEDIUM", label: "Quy mô vừa" },
  { value: "SMALL", label: "Quy mô nhỏ" },
  { value: "MICRO", label: "Quy mô siêu nhỏ" },
];

export function FilterBar({
  activeTab,
  onTabChange,
  province,
  onProvinceChange,
  year,
  onYearChange,
  businessLine,
  onBusinessLineChange,
  capitalSource,
  onCapitalSourceChange,
  scale,
  onScaleChange,
  granularity,
  onGranularityChange,
  provinces,
  businessLines,
  availableYears,
}: FilterBarProps) {
  const showAdvancedFilters =
    activeTab === "tai-chinh" || activeTab === "phi-tai-chinh";

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-lg font-bold text-slate-900">
            Báo cáo Tình hình Doanh nghiệp
          </h1>
          <p className="text-xs text-slate-500">
            Theo dõi chỉ số đăng ký, hoạt động tài chính &amp; phi tài chính doanh nghiệp
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1 self-start">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? "bg-[#002C8C] text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {activeTab !== "phuong-phap-luan" && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 lg:grid-cols-6">
          <label className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <MapPin className="h-3.5 w-3.5 text-[#3972EC]" />
              Tỉnh / Thành phố
            </span>
            <select
              value={province}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
            >
              <option value="">Toàn quốc (Cả nước)</option>
              {provinces.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-[#3972EC]" />
              Năm báo cáo
            </span>
            <select
              value={year}
              onChange={(e) => onYearChange(Number(e.target.value))}
              className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
            >
              {(availableYears.length > 0
                ? [...availableYears].sort((a, b) => b - a)
                : [2025, 2024, 2023, 2022, 2021]
              ).map((y) => (
                <option key={y} value={y}>
                  Năm {y}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1 lg:col-span-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <Building2 className="h-3.5 w-3.5 text-[#3972EC]" />
              Ngành kinh tế cấp 1
            </span>
            <div className="relative flex items-center">
              <Filter className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400" />
              <select
                value={businessLine}
                onChange={(e) => onBusinessLineChange(e.target.value)}
                className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
              >
                <option value="">Tất cả ngành kinh tế</option>
                {businessLines.map((b) => (
                  <option key={b.value} value={b.value}>
                    {b.value} — {b.label}
                  </option>
                ))}
              </select>
            </div>
          </label>

          {showAdvancedFilters && (
            <>
              <label className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <Coins className="h-3.5 w-3.5 text-[#3972EC]" />
                  Nguồn vốn
                </span>
                <select
                  value={capitalSource}
                  onChange={(e) => onCapitalSourceChange(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                >
                  {CAPITAL_SOURCES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <Layers className="h-3.5 w-3.5 text-[#3972EC]" />
                  {activeTab === "phi-tai-chinh" ? "Kỳ / Quy mô" : "Quy mô DN"}
                </span>
                <div className="flex gap-1.5">
                  <select
                    value={scale}
                    onChange={(e) => onScaleChange(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    {SCALES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                  {activeTab === "phi-tai-chinh" && (
                    <select
                      value={granularity}
                      onChange={(e) => onGranularityChange(e.target.value)}
                      className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                    >
                      <option value="year">Năm</option>
                      <option value="quarter">Quý</option>
                      <option value="month">Tháng</option>
                    </select>
                  )}
                </div>
              </label>
            </>
          )}
        </div>
      )}
    </div>
  );
}
