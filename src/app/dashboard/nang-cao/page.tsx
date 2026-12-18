import Link from "next/link";
import { Layers, ArrowRight } from "lucide-react";

export default function NangCaoPage() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
      <div className="inline-flex items-center gap-2 rounded-lg bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#002C8C]">
        <Layers className="h-4 w-4" />
        Phân tích nâng cao
      </div>
      <h1 className="text-xl font-bold text-slate-900">
        Khu vực Phân tích Nâng cao
      </h1>
      <p className="text-sm text-slate-600 max-w-2xl">
        Trên hệ thống gốc, khu vực này gắn với quyền chuyên viên (
        <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">SPECIALIST</code>
        ). Bạn có thể bổ sung các module phân tích chuyên sâu, so sánh đa tỉnh hoặc mô hình dự báo tại đây.
      </p>
      <Link
        href="/dashboard/business-reports?tab=tong-quan&tinh=83&nam=2024"
        className="inline-flex items-center gap-1.5 rounded-lg bg-[#002C8C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#002370]"
      >
        Quay lại Báo cáo doanh nghiệp
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
