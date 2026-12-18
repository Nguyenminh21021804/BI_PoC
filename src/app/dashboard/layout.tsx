"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Layers, Activity } from "lucide-react";

const NAV_ITEMS = [
  {
    href: "/dashboard/business-reports",
    label: "Báo cáo doanh nghiệp",
    icon: BarChart3,
  },
  {
    href: "/dashboard/nang-cao",
    label: "Phân tích nâng cao",
    icon: Layers,
  },
  {
    href: "/dashboard/van-hanh",
    label: "Vận hành hệ thống",
    icon: Activity,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/images/figma/logo-btc.png"
              alt="Bộ Tài chính"
              className="h-9 w-auto object-contain"
            />
            <div className="h-6 w-px bg-slate-200 hidden sm:block" />
            <img
              src="/images/figma/logo-aped.png"
              alt="APED"
              className="h-8 w-auto object-contain hidden sm:block"
            />
            <div className="ml-1">
              <div className="text-sm font-bold text-[#002C8C] sm:text-base leading-tight">
                Thống kê &amp; Theo dõi Sức khỏe Doanh nghiệp
              </div>
              <div className="text-[11px] text-slate-500">
                Cổng thông tin phân tích tình hình đăng ký &amp; hoạt động doanh nghiệp
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-[#EEF4FF] text-[#002C8C]"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Hệ thống theo dõi sức khỏe doanh nghiệp — Clone UX/UI PoC (Dữ liệu proxy từ{" "}
        <span className="font-medium text-slate-700">testskdn.dkkd.gov.vn</span>)
      </footer>
    </div>
  );
}
