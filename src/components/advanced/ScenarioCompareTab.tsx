"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Plus, RotateCcw, SlidersHorizontal, Trash2 } from "lucide-react";
import {
  computeSim,
  fmtDec,
  fmtInt,
  getScopeShortName,
  type LiveBaselineConfig,
  type SavedScenario,
} from "@/lib/advanced-poc-data";

export interface ScenarioCompareTabProps {
  scenarios: SavedScenario[];
  baseline: LiveBaselineConfig;
  onLoadScenario: (sc: SavedScenario) => void;
  onDeleteScenario: (idx: number) => void;
  onDeleteAll: () => void;
  onSeedSamples: () => void;
  onGoSim: () => void;
}

interface CompareCol {
  id: string;
  name: string;
  tax: number;
  rate: number;
  scope: string;
  totNew: number;
  totBud: number;
  beLabel: string;
  avgRoe: number;
  isBase?: boolean;
  scIdx?: number;
}

function CompareBarChart({
  title,
  unit,
  cols,
  metricKey,
  color,
  onHover,
}: {
  title: string;
  unit: string;
  cols: CompareCol[];
  metricKey: "totBud" | "totNew";
  color: string;
  onHover: (
    tt: { x: number; y: number; title: string; value: string } | null
  ) => void;
}) {
  const W = 480;
  const H = 224;
  const pad = { top: 26, right: 16, bottom: 44, left: 68 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const mx = Math.max(...cols.map((c) => c[metricKey]), 1) * 1.15;
  const sl = cw / cols.length;
  const bw = Math.min(54, sl * 0.56);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-extrabold text-slate-900">
        {title} ({unit})
      </h3>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full overflow-visible"
        onMouseLeave={() => onHover(null)}
      >
        {[0, 1, 2, 3, 4].map((k) => {
          const v = (mx * k) / 4;
          const y = pad.top + ch - (v / mx) * ch;
          return (
            <g key={k}>
              <line
                x1={pad.left}
                y1={y}
                x2={W - pad.right}
                y2={y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={pad.left - 8}
                y={y + 4}
                textAnchor="end"
                fontSize={9.5}
                fill="#64748B"
                className="tabular-nums"
              >
                {fmtInt(v)}
              </text>
            </g>
          );
        })}
        {cols.map((c, i) => {
          const x = pad.left + i * sl + (sl - bw) / 2;
          const bh = Math.max(4, (c[metricKey] / mx) * ch);
          const y = pad.top + ch - bh;
          return (
            <g
              key={c.id}
              className="cursor-pointer transition-opacity hover:opacity-85"
              onMouseMove={(e) =>
                onHover({
                  x: e.clientX,
                  y: e.clientY,
                  title: c.name,
                  value: `${fmtInt(c[metricKey])} ${unit}`,
                })
              }
              onMouseLeave={() => onHover(null)}
            >
              <rect
                x={x}
                y={y}
                width={bw}
                height={bh}
                rx={5}
                fill={c.isBase ? "#94A3B8" : color}
              />
              <text
                x={x + bw / 2}
                y={y - 6}
                textAnchor="middle"
                fontSize={10}
                fontWeight={700}
                fill="#0F172A"
                className="tabular-nums"
              >
                {fmtInt(c[metricKey])}
              </text>
              <text
                x={x + bw / 2}
                y={pad.top + ch + 16}
                textAnchor="middle"
                fontSize={10}
                fill="#334155"
              >
                {c.isBase ? "Baseline" : c.name.slice(0, 14)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function ScenarioCompareTab({
  scenarios,
  baseline,
  onLoadScenario,
  onDeleteScenario,
  onDeleteAll,
  onSeedSamples,
  onGoSim,
}: ScenarioCompareTabProps) {
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    value: string;
  } | null>(null);

  useEffect(() => {
    setTooltip(null);
  }, [scenarios]);

  const cols = useMemo<CompareCol[]>(() => {
    const base = computeSim(10, 0, "ALL", baseline);
    const list: CompareCol[] = [
      {
        id: "base",
        name: "Kịch bản cơ sở (Baseline 10%)",
        tax: 10,
        rate: 0,
        scope: "ALL",
        totNew: base.totBaseNew,
        totBud: base.totBaseBud,
        beLabel: "Mốc gốc",
        avgRoe: base.avgBaseRoe,
        isBase: true,
      },
    ];
    scenarios.forEach((sc, idx) => {
      // Re-evaluate against active live baseline so comparison with Baseline 10% stays consistent
      const sim = computeSim(sc.tax, sc.rate, sc.scope, baseline);
      list.push({
        id: sc.id,
        name: sc.name,
        tax: sc.tax,
        rate: sc.rate,
        scope: sc.scope,
        totNew: sim.totNew,
        totBud: sim.totBud,
        beLabel: sim.cumBeLabel,
        avgRoe: sim.avgRoe,
        scIdx: idx,
      });
    });
    return list;
  }, [scenarios, baseline]);

  const maxNew = Math.max(...cols.map((c) => c.totNew));
  const maxBud = Math.max(...cols.map((c) => c.totBud));
  const maxRoe = Math.max(...cols.map((c) => c.avgRoe));

  return (
    <div className="space-y-4">
      {/* Saved Scenario Management Cards (F4.1) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[15px] font-extrabold text-slate-900">
              Quản lý kịch bản đã lưu ({scenarios.length}/3)
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Lưu trên LocalStorage · Xóa tức thì không hiện hộp thoại chặn, kèm
              nút Hoàn tác trong 6 giây
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {scenarios.length >= 1 && (
              <button
                type="button"
                onClick={onDeleteAll}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa tất cả
              </button>
            )}
            <button
              type="button"
              onClick={onSeedSamples}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Nạp 2 kịch bản mẫu
            </button>
            <button
              type="button"
              onClick={onGoSim}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E40AF]"
            >
              <Plus className="h-3.5 w-3.5" />
              Tạo kịch bản mới
            </button>
          </div>
        </div>

        {scenarios.length > 0 ? (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {scenarios.map((sc, idx) => (
              <div
                key={sc.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {sc.name}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      Thuế: {sc.tax}%
                    </span>
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      Lãi suất: {sc.rate > 0 ? `+${sc.rate}` : sc.rate}%
                    </span>
                    <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      {getScopeShortName(sc.scope)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                  <button
                    type="button"
                    onClick={() => onLoadScenario(sc)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11.5px] font-bold text-slate-700 hover:bg-blue-50 hover:text-[#1D4ED8]"
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                    Mở trên What-if
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteScenario(idx)}
                    className="rounded-md border border-red-200 bg-red-50 px-2.5 py-1 text-[11.5px] font-bold text-red-600 hover:bg-red-100"
                  >
                    × Xóa kịch bản
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center text-slate-500">
            <div className="text-sm font-bold text-slate-900">
              Chưa có kịch bản nào được lưu (0/3)
            </div>
            <p className="mt-1 text-xs">
              Bấm <b>+ Tạo kịch bản mới</b> để mô phỏng ở mục F3 hoặc bấm{" "}
              <b>Nạp 2 kịch bản mẫu</b> để xem nhanh bảng so sánh.
            </p>
          </div>
        )}
      </div>

      {/* Comparison Matrix Table (F4.2 — BR-12) */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3">
          <h2 className="text-[15px] font-extrabold text-slate-900">
            Bảng ma trận đối chiếu đa kịch bản
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Cột Baseline 10% luôn đứng đầu · Tự động tô xanh ô đạt hiệu quả cao
            nhất ở từng dòng chỉ tiêu
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50">
                <th className="border-b border-slate-200 px-3 py-2.5 text-left font-bold text-slate-700">
                  Chỉ tiêu đối chiếu
                </th>
                {cols.map((c) => (
                  <th
                    key={c.id}
                    className="border-b border-slate-200 px-3 py-2.5 text-right font-bold text-slate-700"
                  >
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <span>{c.name}</span>
                      {!c.isBase && c.scIdx !== undefined && (
                        <button
                          type="button"
                          onClick={() => onDeleteScenario(c.scIdx!)}
                          className="rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10.5px] font-bold text-red-600 hover:bg-red-100"
                        >
                          × Xóa
                        </button>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800">
                  Thuế suất &amp; Lãi suất
                </td>
                {cols.map((c) => (
                  <td
                    key={c.id}
                    className="border-b border-slate-100 px-3 py-2 text-right tabular-nums text-slate-700"
                  >
                    {c.tax}% / {c.rate > 0 ? `+${c.rate}` : c.rate}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800">
                  Phạm vi tác động
                </td>
                {cols.map((c) => (
                  <td
                    key={c.id}
                    className="border-b border-slate-100 px-3 py-2 text-right text-slate-700"
                  >
                    {getScopeShortName(c.scope)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800">
                  Tổng DN thành lập mới (12 quý)
                </td>
                {cols.map((c) => {
                  const isOpt = c.totNew === maxNew;
                  return (
                    <td
                      key={c.id}
                      className={`border-b border-slate-100 px-3 py-2 text-right tabular-nums ${
                        isOpt
                          ? "bg-emerald-50 font-extrabold text-emerald-800"
                          : "text-slate-700"
                      }`}
                    >
                      {fmtInt(c.totNew)} DN
                      {isOpt && (
                        <span className="ml-1.5 inline-block rounded bg-emerald-600 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                          Tối ưu
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800">
                  Tổng nguồn thu ngân sách (12 quý)
                </td>
                {cols.map((c) => {
                  const isOpt = c.totBud === maxBud;
                  return (
                    <td
                      key={c.id}
                      className={`border-b border-slate-100 px-3 py-2 text-right tabular-nums ${
                        isOpt
                          ? "bg-emerald-50 font-extrabold text-emerald-800"
                          : "text-slate-700"
                      }`}
                    >
                      {fmtInt(c.totBud)} tỷ
                      {isOpt && (
                        <span className="ml-1.5 inline-block rounded bg-emerald-600 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                          Tối ưu
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <td className="border-b border-slate-100 px-3 py-2 font-bold text-slate-800">
                  Hòa vốn lũy kế ngân sách
                </td>
                {cols.map((c) => (
                  <td
                    key={c.id}
                    className="border-b border-slate-100 px-3 py-2 text-right tabular-nums text-slate-700"
                  >
                    {c.beLabel}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="px-3 py-2 font-bold text-slate-800">
                  ROE bình quân (%)
                </td>
                {cols.map((c) => {
                  const isOpt = c.avgRoe === maxRoe;
                  return (
                    <td
                      key={c.id}
                      className={`px-3 py-2 text-right tabular-nums ${
                        isOpt
                          ? "bg-emerald-50 font-extrabold text-emerald-800"
                          : "text-slate-700"
                      }`}
                    >
                      {fmtDec(c.avgRoe)}%
                      {isOpt && (
                        <span className="ml-1.5 inline-block rounded bg-emerald-600 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                          Tối ưu
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 2 Cumulative Bar Charts */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CompareBarChart
          title="Tổng nguồn thu tích lũy 12 quý"
          unit="Tỷ VNĐ"
          cols={cols}
          metricKey="totBud"
          color="#1D4ED8"
          onHover={setTooltip}
        />
        <CompareBarChart
          title="Tổng DN thành lập mới 12 quý"
          unit="DN"
          cols={cols}
          metricKey="totNew"
          color="#16A34A"
          onHover={setTooltip}
        />
      </div>

      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 max-w-[280px] rounded-lg bg-slate-900/95 px-3 py-2 text-xs text-slate-50 shadow-xl"
          style={{
            left: Math.min(
              tooltip.x + 14,
              typeof window !== "undefined" ? window.innerWidth - 240 : tooltip.x + 14
            ),
            top: Math.min(
              tooltip.y + 14,
              typeof window !== "undefined" ? window.innerHeight - 100 : tooltip.y + 14
            ),
          }}
        >
          <div className="border-b border-white/15 pb-1 font-bold text-white">
            {tooltip.title}
          </div>
          <div className="mt-1 font-bold tabular-nums">{tooltip.value}</div>
        </div>
      )}
    </div>
  );
}
