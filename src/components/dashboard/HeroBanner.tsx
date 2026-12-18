"use client";

import type { RealtimeKpis } from "@/lib/types";
import { RealtimeKpiRow } from "./RealtimeKpiRow";

interface HeroBannerProps {
  realtimeKpis?: RealtimeKpis;
  isLoadingKpis: boolean;
}

export function HeroBanner({ realtimeKpis, isLoadingKpis }: HeroBannerProps) {
  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#001D5E] via-[#002C8C] to-[#1D4ED8] p-5 text-white shadow-md sm:p-6 space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-blue-100">
            Cổng dữ liệu doanh nghiệp quốc gia
          </span>
          <h1 className="mt-2 text-xl font-bold tracking-tight sm:text-2xl">
            Hệ thống Theo dõi Sức khỏe Doanh nghiệp
          </h1>
          <p className="mt-1 text-xs text-blue-100/90 max-w-2xl">
            Báo cáo thống kê tình hình đăng ký, hoạt động, năng lực tài chính và đóng góp của doanh nghiệp trên phạm vi cả nước &amp; từng địa phương.
          </p>
        </div>

        {realtimeKpis?.activeAgeBuckets &&
          realtimeKpis.activeAgeBuckets.length > 0 && (
            <div className="flex flex-wrap gap-2 rounded-xl bg-white/10 px-3.5 py-2.5 backdrop-blur-sm border border-white/15">
              <div className="w-full text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                Cơ cấu tuổi đời DN đang hoạt động
              </div>
              {realtimeKpis.activeAgeBuckets.map((b) => (
                <div
                  key={b.label}
                  className="rounded-lg bg-white/10 px-2.5 py-1 text-[11px]"
                >
                  <span className="text-blue-100">{b.label}: </span>
                  <span className="font-bold text-white">{b.percent}%</span>
                </div>
              ))}
            </div>
          )}
      </div>

      {/* KpiCardRow embedded in Hero section above tabs */}
      <div className="text-slate-900">
        <RealtimeKpiRow data={realtimeKpis} isLoading={isLoadingKpis} />
      </div>
    </section>
  );
}
