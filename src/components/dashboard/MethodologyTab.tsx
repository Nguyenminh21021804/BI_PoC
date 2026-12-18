"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMethodology } from "@/lib/api";
import { BookOpen, Search } from "lucide-react";

const CATEGORY_LABELS: Record<string, string> = {
  all: "Tất cả nhóm",
  overview: "Tổng quan",
  financial: "Chỉ số tài chính",
  "non-financial": "Chỉ số phi tài chính",
};

export function MethodologyTab() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["methodology"],
    queryFn: getMethodology,
    staleTime: 3_600_000,
  });

  const filtered = items.filter((item) => {
    const matchCat = category === "all" || item.category === category;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      item.indexName.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q) ||
      item.formula.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#002C8C]" />
          <h2 className="text-sm font-bold text-slate-900">
            Phương pháp luận &amp; Công thức tính ({filtered.length} chỉ tiêu)
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm chỉ tiêu, công thức..."
              className="h-8 rounded-lg border border-slate-200 pl-8 pr-3 text-xs outline-none focus:border-[#3972EC]"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#3972EC]"
          >
            {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {item.indexName}
                </h3>
                <span className="shrink-0 rounded-full bg-[#EEF4FF] px-2 py-0.5 text-[10px] font-semibold text-[#002C8C]">
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </span>
              </div>
              <p className="text-xs text-slate-600">{item.definition}</p>
              <div className="rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-700">
                <span className="font-semibold text-slate-900">Công thức: </span>
                {item.formula}
              </div>
              <div className="text-[11px] text-slate-500">
                <span className="font-medium text-slate-700">Nguồn dữ liệu: </span>
                {item.dataSource}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
