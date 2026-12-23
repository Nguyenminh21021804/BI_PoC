import { Suspense } from "react";
import { AdvancedAnalyticsWorkspace } from "@/components/advanced/AdvancedAnalyticsWorkspace";

export default function NangCaoPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
          Đang tải khu vực Phân tích nâng cao...
        </div>
      }
    >
      <AdvancedAnalyticsWorkspace />
    </Suspense>
  );
}
