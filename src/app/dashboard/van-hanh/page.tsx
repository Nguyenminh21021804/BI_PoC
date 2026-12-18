import Link from "next/link";
import { Activity, ArrowRight } from "lucide-react";

export default function VanHanhPage() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
      <div className="inline-flex items-center gap-2 rounded-lg bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#002C8C]">
        <Activity className="h-4 w-4" />
        Vận hành hệ thống
      </div>
      <h1 className="text-xl font-bold text-slate-900">
        Bảng điều khiển Vận hành &amp; Cấu hình
      </h1>
      <p className="text-sm text-slate-600 max-w-2xl">
        Khu vực dành cho quản lý cấu hình hiển thị thẻ, nhãn tùy biến và cảnh báo dữ liệu. Sẵn sàng để bạn tích hợp các chức năng quản trị mới.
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
