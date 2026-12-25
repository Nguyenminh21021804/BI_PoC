"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { OptionItem, ReportTab } from "@/lib/types";
import {
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Coins,
  Filter,
  Layers,
  MapPin,
  Search,
  X,
} from "lucide-react";

const MAX_PROVINCES = 5;

function stripVietnamese(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

interface FilterBarProps {
  activeTab: ReportTab;
  onTabChange: (tab: ReportTab) => void;
  province: string;
  onProvinceChange: (province: string) => void;
  selectedProvinces: string[];
  onSelectedProvincesChange: (provinces: string[]) => void;
  includeNational: boolean;
  onIncludeNationalChange: (val: boolean) => void;
  fromYear: number;
  toYear: number;
  onYearRangeChange: (fromYear: number, toYear: number) => void;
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
  selectedProvinces,
  onSelectedProvincesChange,
  includeNational,
  onIncludeNationalChange,
  fromYear,
  toYear,
  onYearRangeChange,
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
  const isFinancialTab = activeTab === "tai-chinh";

  const [provDropdownOpen, setProvDropdownOpen] = useState(false);
  const [provSearch, setProvSearch] = useState("");
  const [limitNotice, setLimitNotice] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!provDropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProvDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [provDropdownOpen]);

  const sortedYearsDesc = useMemo(() => {
    const base =
      availableYears.length > 0
        ? [...availableYears]
        : [2021, 2022, 2023, 2024, 2025];
    return Array.from(new Set(base)).sort((a, b) => b - a);
  }, [availableYears]);

  const sortedYearsAsc = useMemo(
    () => [...sortedYearsDesc].reverse(),
    [sortedYearsDesc]
  );

  const provinceLabelMap = useMemo(
    () => new Map(provinces.map((p) => [p.value, p.label])),
    [provinces]
  );

  const filteredProvinces = useMemo(() => {
    const q = stripVietnamese(provSearch.trim());
    if (!q) return provinces;
    return provinces.filter((p) => stripVietnamese(p.label).includes(q));
  }, [provinces, provSearch]);

  const toggleProvince = (val: string) => {
    const exists = selectedProvinces.includes(val);
    if (exists) {
      setLimitNotice(false);
      onSelectedProvincesChange(selectedProvinces.filter((v) => v !== val));
    } else {
      if (selectedProvinces.length >= MAX_PROVINCES) {
        setLimitNotice(true);
        return;
      }
      setLimitNotice(false);
      onSelectedProvincesChange([...selectedProvinces, val]);
    }
  };

  const multiProvSummary = useMemo(() => {
    if (selectedProvinces.length === 0) return "Toàn quốc (Cả nước)";
    if (selectedProvinces.length === 1) {
      const name =
        provinceLabelMap.get(selectedProvinces[0]) ?? selectedProvinces[0];
      return includeNational ? `${name} & Cả nước` : name;
    }
    const first =
      provinceLabelMap.get(selectedProvinces[0]) ?? selectedProvinces[0];
    return `${first} +${selectedProvinces.length - 1}${includeNational ? " & Cả nước" : ""} (${selectedProvinces.length}/${MAX_PROVINCES})`;
  }, [selectedProvinces, provinceLabelMap, includeNational]);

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
        <div className="space-y-2.5 border-t border-slate-100 pt-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
            {/* 1. Địa bàn: Tỉnh / Thành phố (checkbox tối đa 5 + Cả nước cho cả Tài chính & Phi tài chính) */}
            {showAdvancedFilters ? (
              <div
                className={`relative flex flex-col gap-1 ${
                  isFinancialTab ? "lg:col-span-3" : "lg:col-span-2"
                }`}
                ref={dropdownRef}
              >
                <span className="inline-flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-[#3972EC]" />
                    Tỉnh / Thành phố
                  </span>
                  <span className="text-[10px] font-bold normal-case text-[#002C8C]">
                    {selectedProvinces.length}/{MAX_PROVINCES}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setProvDropdownOpen((o) => !o);
                    setLimitNotice(false);
                  }}
                  className={`flex h-9 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 text-left text-xs font-medium text-slate-800 outline-none transition ${
                    provDropdownOpen
                      ? "border-[#3972EC] ring-2 ring-blue-100"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="truncate">{multiProvSummary}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                      provDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {provDropdownOpen && (
                  <div className="absolute left-0 top-[62px] z-40 w-72 rounded-xl border border-slate-200 bg-white p-2.5 shadow-xl">
                    <div className="relative mb-2">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={provSearch}
                        onChange={(e) => setProvSearch(e.target.value)}
                        placeholder="Tìm tỉnh / thành phố..."
                        className="h-8 w-full rounded-lg border border-slate-200 bg-slate-50 pl-8 pr-2.5 text-xs text-slate-800 outline-none focus:border-[#3972EC] focus:bg-white"
                      />
                    </div>

                    {/* Pinned National (Cả nước) comparison checkbox */}
                    <label
                      className={`mb-1.5 flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 text-xs transition ${
                        includeNational || selectedProvinces.length === 0
                          ? "border-emerald-200 bg-emerald-50 font-semibold text-emerald-800"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      } ${selectedProvinces.length === 0 ? "cursor-default" : "cursor-pointer"}`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={includeNational || selectedProvinces.length === 0}
                          disabled={selectedProvinces.length === 0}
                          onChange={(e) =>
                            onIncludeNationalChange(e.target.checked)
                          }
                          className="sr-only"
                        />
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                            includeNational || selectedProvinces.length === 0
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-slate-300 bg-white"
                          }`}
                        >
                          {(includeNational || selectedProvinces.length === 0) && (
                            <Check className="h-3 w-3 stroke-[3]" />
                          )}
                        </span>
                        <span>Cả nước (Toàn quốc)</span>
                      </span>
                      <span className="text-[10px] font-medium opacity-80">
                        Mốc đối chiếu
                      </span>
                    </label>

                    <div className="mb-1.5 flex items-center justify-between px-1 text-[11px]">
                      <span className="font-semibold text-slate-500">
                        Chọn tối đa {MAX_PROVINCES} thành phố ({selectedProvinces.length}/{MAX_PROVINCES})
                      </span>
                      {selectedProvinces.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setLimitNotice(false);
                            onIncludeNationalChange(true);
                            onSelectedProvincesChange([]);
                          }}
                          className="font-semibold text-[#002C8C] hover:underline"
                        >
                          Chỉ xem Cả nước
                        </button>
                      )}
                    </div>

                    {(limitNotice || selectedProvinces.length >= MAX_PROVINCES) && (
                      <div className="mb-1.5 rounded-md border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-800">
                        Đã đạt tối đa {MAX_PROVINCES} tỉnh/thành phố. Bỏ chọn bớt để chọn tỉnh khác.
                      </div>
                    )}

                    <div className="max-h-56 space-y-0.5 overflow-y-auto pr-1">
                      {filteredProvinces.length === 0 ? (
                        <div className="py-4 text-center text-xs text-slate-400">
                          Không tìm thấy tỉnh/thành phù hợp
                        </div>
                      ) : (
                        filteredProvinces.map((p) => {
                          const checked = selectedProvinces.includes(p.value);
                          const disabled =
                            !checked && selectedProvinces.length >= MAX_PROVINCES;
                          return (
                            <label
                              key={p.value}
                              className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-xs transition ${
                                checked
                                  ? "bg-blue-50 font-semibold text-[#002C8C]"
                                  : disabled
                                    ? "cursor-not-allowed text-slate-400"
                                    : "cursor-pointer text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                disabled={disabled}
                                onChange={() => toggleProvince(p.value)}
                                className="sr-only"
                              />
                              <span
                                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                                  checked
                                    ? "border-[#002C8C] bg-[#002C8C] text-white"
                                    : disabled
                                      ? "border-slate-200 bg-slate-100"
                                      : "border-slate-300 bg-white"
                                }`}
                              >
                                {checked && <Check className="h-3 w-3 stroke-[3]" />}
                              </span>
                              <span className="truncate">{p.label}</span>
                            </label>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <label
                className={`flex flex-col gap-1 ${
                  showAdvancedFilters ? "lg:col-span-2" : "lg:col-span-3"
                }`}
              >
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
            )}

            {/* 2. Thời gian: Khoảng năm (Tài chính) | Năm + Kỳ (Phi tài chính) | Năm (Tổng quan) */}
            {isFinancialTab ? (
              <div className="flex flex-col gap-1 lg:col-span-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-[#3972EC]" />
                  Khoảng năm
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="Từ năm"
                    value={fromYear}
                    onChange={(e) => {
                      const nextFrom = Number(e.target.value);
                      onYearRangeChange(nextFrom, Math.max(nextFrom, toYear));
                    }}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    {sortedYearsAsc.map((y) => (
                      <option key={y} value={y}>
                        Từ {y}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Đến năm"
                    value={toYear}
                    onChange={(e) => {
                      const nextTo = Number(e.target.value);
                      onYearRangeChange(Math.min(fromYear, nextTo), nextTo);
                    }}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    {sortedYearsDesc.map((y) => (
                      <option key={y} value={y}>
                        Đến {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : activeTab === "phi-tai-chinh" ? (
              <div className="flex flex-col gap-1 lg:col-span-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-[#3972EC]" />
                  Thời gian (Năm · Kỳ)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <select
                    aria-label="Năm báo cáo"
                    value={year}
                    onChange={(e) => onYearChange(Number(e.target.value))}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    {sortedYearsDesc.map((y) => (
                      <option key={y} value={y}>
                        Năm {y}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label="Kỳ xem báo cáo"
                    value={granularity}
                    onChange={(e) => onGranularityChange(e.target.value)}
                    className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    <option value="year">Theo Năm</option>
                    <option value="quarter">Theo Quý</option>
                    <option value="month">Theo Tháng</option>
                  </select>
                </div>
              </div>
            ) : (
              <label className="flex flex-col gap-1 lg:col-span-3">
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-[#3972EC]" />
                  Năm báo cáo
                </span>
                <select
                  value={year}
                  onChange={(e) => onYearChange(Number(e.target.value))}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                >
                  {sortedYearsDesc.map((y) => (
                    <option key={y} value={y}>
                      Năm {y}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* 3. Ngành kinh tế cấp 1 */}
            <label
              className={`flex flex-col gap-1 ${
                showAdvancedFilters ? "lg:col-span-3" : "lg:col-span-6"
              }`}
            >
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

            {/* 4 & 5. Nguồn vốn & Quy mô DN (đứng độc lập rõ ràng) */}
            {showAdvancedFilters && (
              <>
                <label className="flex flex-col gap-1 lg:col-span-2">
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

                <label className="flex flex-col gap-1 lg:col-span-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <Layers className="h-3.5 w-3.5 text-[#3972EC]" />
                    Quy mô DN
                  </span>
                  <select
                    value={scale}
                    onChange={(e) => onScaleChange(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-800 outline-none focus:border-[#3972EC]"
                  >
                    {SCALES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>

          {/* Selected cities chips bar on Financial & Non-Financial tabs */}
          {showAdvancedFilters && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
              <span className="text-[11px] font-semibold text-slate-500">
                Đang so sánh:
              </span>
              {(includeNational || selectedProvinces.length === 0) && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                  Cả nước (Toàn quốc)
                  {selectedProvinces.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onIncludeNationalChange(false)}
                      className="rounded-full p-0.5 hover:bg-emerald-200/70"
                      aria-label="Ẩn mốc Cả nước"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              )}
              {selectedProvinces.map((pid) => (
                <span
                  key={pid}
                  className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#002C8C]"
                >
                  {provinceLabelMap.get(pid) ?? pid}
                  <button
                    type="button"
                    onClick={() => toggleProvince(pid)}
                    className="rounded-full p-0.5 hover:bg-blue-200/70"
                    aria-label={`Bỏ chọn ${provinceLabelMap.get(pid) ?? pid}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {isFinancialTab
                  ? `Giai đoạn: ${fromYear} – ${toYear}`
                  : `Năm ${year} (${
                      granularity === "quarter"
                        ? "Theo Quý"
                        : granularity === "month"
                          ? "Theo Tháng"
                          : "Theo Năm"
                    })`}
              </span>
              {selectedProvinces.length > 0 && !includeNational && (
                <button
                  type="button"
                  onClick={() => onIncludeNationalChange(true)}
                  className="ml-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  + So sánh với Cả nước
                </button>
              )}
              {selectedProvinces.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onIncludeNationalChange(true);
                    onSelectedProvincesChange([]);
                  }}
                  className="ml-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600 hover:underline"
                >
                  Xóa chọn tỉnh
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
