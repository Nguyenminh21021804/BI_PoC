"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { IndicatorMeta } from "@/lib/types";

interface GroupOption {
  id: string;
  label: string;
}

interface IndicatorMenuNavProps {
  groups: GroupOption[];
  activeGroup: string;
  onGroupChange: (groupId: string) => void;
  indicators: IndicatorMeta[];
  activeIndicator: string;
  onIndicatorChange: (indicatorId: string) => void;
  isLoadingIndicators?: boolean;
}

export function IndicatorMenuNav({
  groups,
  activeGroup,
  onGroupChange,
  indicators,
  activeIndicator,
  onIndicatorChange,
  isLoadingIndicators,
}: IndicatorMenuNavProps) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
      {/* Collapse / Expand toggle */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
      >
        {open ? (
          <>
            <ChevronUp className="h-4 w-4" />
            Thu gọn menu
          </>
        ) : (
          <>
            <ChevronDown className="h-4 w-4" />
            Mở menu chỉ tiêu
          </>
        )}
      </button>

      {open && (
        <div className="space-y-3">
          {/* Tier 1: Group Pill Buttons */}
          <div
            className="grid gap-2"
            style={{
              gridTemplateColumns: `repeat(${Math.min(groups.length, 4)}, minmax(0, 1fr))`,
            }}
          >
            {groups.map((g) => {
              const isActive = g.id === activeGroup;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onGroupChange(g.id)}
                  className={`rounded-lg px-3 py-2.5 text-center text-xs font-bold uppercase tracking-wide transition-all ${
                    isActive
                      ? "bg-[#1677FF] text-white shadow-sm"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {g.label}
                </button>
              );
            })}
          </div>

          {/* Tier 2: Sub-indicator Tabs with bottom underline */}
          <div className="border-b border-slate-200">
            {isLoadingIndicators && indicators.length === 0 ? (
              <div className="flex gap-4 pb-2">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-5 w-40 animate-pulse rounded bg-slate-100"
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-wrap gap-1">
                {indicators.map((ind) => {
                  const isActive = ind.id === activeIndicator;
                  return (
                    <button
                      key={ind.id}
                      type="button"
                      onClick={() => onIndicatorChange(ind.id)}
                      className={`relative px-4 py-2.5 text-xs font-medium transition-colors border-b-2 -mb-px text-center ${
                        isActive
                          ? "border-[#1677FF] text-[#1677FF] font-semibold bg-[#1677FF]/5"
                          : "border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      {ind.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
