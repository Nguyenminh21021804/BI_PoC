import { Suspense } from "react";
import { BusinessReportsDashboard } from "@/components/dashboard/BusinessReportsDashboard";

export default function BusinessReportsPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <div className="h-32 animate-pulse rounded-xl bg-white border border-slate-200" />
          <div className="h-28 animate-pulse rounded-xl bg-white border border-slate-200" />
          <div className="h-96 animate-pulse rounded-xl bg-white border border-slate-200" />
        </div>
      }
    >
      <BusinessReportsDashboard />
    </Suspense>
  );
}
