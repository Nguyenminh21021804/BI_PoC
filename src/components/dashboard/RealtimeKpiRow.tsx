"use client";

import type { RealtimeKpis } from "@/lib/types";
import {
  Activity,
  ArrowUpRight,
  Building,
  Coins,
  RefreshCw,
  Store,
} from "lucide-react";

interface RealtimeKpiRowProps {
  data?: RealtimeKpis;
  isLoading: boolean;
}

function formatNumber(n?: number) {
  if (n === undefined || n === null) return "—";
  return new Intl.NumberFormat("vi-VN").format(n);
}

function formatBillionVnd(n?: number) {
  if (n === undefined || n === null) return "—";
  const billion = n / 1_000_000_000;
  return `${new Intl.NumberFormat("vi-VN", {
    maximumFractionDigits: 1,
  }).format(billion)} tỷ`;
}

export function RealtimeKpiRow({ data, isLoading }: RealtimeKpiRowProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white p-4"
          >
            <div className="h-3 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-7 w-20 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-32 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "DN thành lập mới (hôm nay)",
      value: formatNumber(data?.numberNew),
      sub: `Ngày ${data?.date ?? "—"} • Toàn quốc`,
      icon: Building,
      color: "text-[#002C8C] bg-[#EEF4FF]",
    },
    {
      title: "Vốn đăng ký mới (hôm nay)",
      value: formatBillionVnd(data?.capitalNew),
      sub: "Tổng vốn điều lệ đăng ký mới",
      icon: Coins,
      color: "text-amber-700 bg-amber-50",
    },
    {
      title: "DN đang hoạt động",
      value: formatNumber(data?.numberActive),
      sub:
        data?.activeAgeBuckets?.[0]
          ? `${data.activeAgeBuckets[0].label}: ${data.activeAgeBuckets[0].percent}%`
          : "Tổng số DN đang hoạt động",
      icon: Activity,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      title: "DN quay lại hoạt động",
      value: formatNumber(data?.numberResumed),
      sub: "Cập nhật theo ngày",
      icon: RefreshCw,
      color: "text-sky-700 bg-sky-50",
    },
    {
      title: "Tỷ lệ chuyển đổi từ HKD",
      value:
        data?.householdConvertedRatio !== undefined
          ? `${data.householdConvertedRatio}%`
          : "—",
      sub: "Hộ kinh doanh chuyển đổi lên DN",
      icon: Store,
      color: "text-violet-700 bg-violet-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                {card.title}
              </span>
              <span className={`rounded-lg p-1.5 ${card.color}`}>
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold tracking-tight text-slate-900">
                {card.value}
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" />
            </div>
            <p className="mt-1 text-[11px] text-slate-500 truncate">
              {card.sub}
            </p>
          </div>
        );
      })}
    </div>
  );
}
