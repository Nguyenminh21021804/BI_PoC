"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  BI_DIMS,
  BI_MEAS,
  PROVINCES,
  SERIES_COLORS,
  computeBI,
  fmtDec,
  fmtInt,
  type BiChartType,
  type BiComputeResult,
  type BiDimId,
  type BiMeaId,
  type BiRow,
  type BiState,
} from "@/lib/advanced-poc-data";
import { AdvancedVietnamMap } from "./AdvancedVietnamMap";

export interface SelfServiceBiTabProps {
  bi: BiState;
  setBi: React.Dispatch<React.SetStateAction<BiState>>;
  dataset: BiRow[];
  onToast: (msg: string, type?: "info" | "warn" | "ok") => void;
}

const CHART_TYPE_BUTTONS: Array<{
  id: Exclude<BiChartType, "auto">;
  label: string;
}> = [
  { id: "hbar", label: "Cột ngang" },
  { id: "vbar", label: "Cột dọc" },
  { id: "line", label: "Đường" },
  { id: "map", label: "Bản đồ" },
  { id: "pie", label: "Tròn" },
  { id: "pivot", label: "Bảng Pivot" },
];

const PIE_COLORS = [
  "#1D4ED8",
  "#EA580C",
  "#16A34A",
  "#7C3AED",
  "#BE123C",
  "#0891B2",
  "#CA8A04",
  "#DB2777",
  "#4F46E5",
  "#0D9488",
  "#65A30D",
  "#9333EA",
  "#E11D48",
  "#0284C7",
  "#D97706",
];
const PIE_OTHER_COLOR = "#94A3B8";

type TopKOption = 5 | 10 | 15 | "ALL";
const PAGE_SIZE = 10;

function describePieSlice(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(startDeg));
  const y1 = cy + r * Math.sin(toRad(startDeg));
  const x2 = cx + r * Math.cos(toRad(endDeg));
  const y2 = cy + r * Math.sin(toRad(endDeg));
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

export function SelfServiceBiTab({
  bi,
  setBi,
  dataset,
  onToast,
}: SelfServiceBiTabProps) {
  const [dragOverZone, setDragOverZone] = useState<"x" | "y" | "group" | null>(
    null
  );
  const [invalidZone, setInvalidZone] = useState<"x" | "y" | "group" | null>(
    null
  );
  const [topK, setTopK] = useState<TopKOption>(10);
  const [page, setPage] = useState(1);
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    title: string;
    value: string;
    sub?: string;
  } | null>(null);

  const res = useMemo(() => computeBI(bi, dataset), [bi, dataset]);
  const yObj = BI_MEAS.find((m) => m.id === bi.y);
  const activeDimX = res?.dimX ?? bi.x;
  const mapLocked = activeDimX !== "tinh";
  const lineLocked = activeDimX !== "nam";
  const pieLocked =
    yObj?.agg === "AVG" || Boolean(res?.items.some((it) => it.total < 0));
  const showTopKSelector =
    Boolean(res) &&
    res!.items.length > 5 &&
    res!.finalType !== "map" &&
    res!.finalType !== "line";

  // Reset pagination & clear tooltip when BI view or topK changes
  useEffect(() => {
    setPage(1);
    setTooltip(null);
  }, [bi, topK]);

  useEffect(() => {
    setTooltip(null);
  }, [page]);

  const flashInvalid = (zone: "x" | "y" | "group") => {
    setInvalidZone(zone);
    setTimeout(() => {
      setInvalidZone((prev) => (prev === zone ? null : prev));
    }, 400);
  };

  const handleFieldClick = (kind: "dim" | "mea", id: string) => {
    setBi((prev) => {
      if (kind === "mea") {
        return { ...prev, y: id as BiMeaId, chartType: "auto" };
      }
      const dimId = id as BiDimId;
      if (!prev.x || prev.x === dimId) {
        return { ...prev, x: dimId, drillSector: null, chartType: "auto" };
      }
      return { ...prev, group: dimId, drillSector: null, chartType: "auto" };
    });
  };

  const handleDrop = (
    e: React.DragEvent<HTMLDivElement>,
    zone: "x" | "y" | "group"
  ) => {
    e.preventDefault();
    setDragOverZone(null);
    try {
      const payload = JSON.parse(e.dataTransfer.getData("text/plain")) as {
        k: "dim" | "mea";
        id: string;
      };
      if (zone === "y" && payload.k !== "mea") {
        flashInvalid(zone);
        onToast("Trục Y chỉ nhận Chỉ số định lượng (thẻ xanh lá)", "warn");
        return;
      }
      if ((zone === "x" || zone === "group") && payload.k !== "dim") {
        flashInvalid(zone);
        onToast("Ô này chỉ nhận Chiều dữ liệu (thẻ xanh dương)", "warn");
        return;
      }
      setBi((prev) => ({
        ...prev,
        [zone]: payload.id,
        drillSector: null,
        chartType: "auto",
      }));
    } catch {
      // ignore invalid drag payload
    }
  };

  const applyPreset = (preset: 1 | 2 | 3) => {
    if (preset === 1) {
      setBi({
        x: "nganh",
        y: "ec_new",
        group: "tinh",
        year: "2025",
        chartType: "auto",
        drillSector: null,
      });
    } else if (preset === 2) {
      setBi((prev) => ({
        ...prev,
        x: "nam",
        y: "p_roe",
        group: "quy_mo",
        chartType: "auto",
        drillSector: null,
      }));
    } else {
      setBi({
        x: "tuoi_doi",
        y: "ec_new",
        group: null,
        year: "2025",
        chartType: "auto",
        drillSector: null,
      });
    }
  };

  const renderDropPill = (
    kind: "dim" | "mea",
    id: string | null,
    zone: "x" | "y" | "group"
  ) => {
    if (!id) {
      return (
        <span className="text-[11px] italic text-slate-400">
          Thả hoặc click thẻ...
        </span>
      );
    }
    const label =
      kind === "dim"
        ? BI_DIMS.find((d) => d.id === id)?.label
        : BI_MEAS.find((m) => m.id === id)?.label;
    return (
      <span
        className={`inline-flex items-center justify-between gap-1.5 rounded-md border px-2 py-1 text-[11.5px] font-bold ${
          kind === "dim"
            ? "border-blue-300 bg-blue-50 text-blue-800"
            : "border-emerald-300 bg-emerald-50 text-emerald-800"
        }`}
      >
        <span className="truncate">{label}</span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setBi((prev) => ({
              ...prev,
              [zone]: null,
              drillSector: null,
              chartType: "auto",
            }));
          }}
          className="rounded p-0.5 hover:bg-black/10"
          aria-label="Xóa trường"
        >
          <X className="h-3 w-3" />
        </button>
      </span>
    );
  };

  const renderChartBody = (result: BiComputeResult | null) => {
    if (!result) {
      return (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center text-slate-500">
          <div className="mb-1.5 text-sm font-bold text-slate-900">
            Vùng thả đang trống hoặc chưa đủ Trục X &amp; Y
          </div>
          <p className="mb-4 max-w-md text-xs">
            Kéo hoặc click 1 Chiều dữ liệu (xanh dương) và 1 Chỉ số (xanh lá),
            hoặc chọn nhanh một mẫu gợi ý bên dưới:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset(1)}
              className="rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E40AF]"
            >
              DN mới theo Ngành × Tỉnh
            </button>
            <button
              type="button"
              onClick={() => applyPreset(2)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              ROE theo Quy mô vốn
            </button>
            <button
              type="button"
              onClick={() => applyPreset(3)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cơ cấu DN theo Tuổi đời
            </button>
          </div>
        </div>
      );
    }

    const { dimX, mea, grp, items, groups, finalType } = result;
    const fmtM = (v: number) => (mea.agg === "AVG" ? fmtDec(v) : fmtInt(v));

    const paginate = <T,>(list: T[]) => {
      const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
      const safePage = Math.min(page, totalPages);
      const startIdx = (safePage - 1) * PAGE_SIZE;
      const pageItems = list.slice(startIdx, startIdx + PAGE_SIZE);
      return {
        pageItems,
        totalPages,
        safePage,
        startNum: list.length === 0 ? 0 : startIdx + 1,
        endNum: startIdx + pageItems.length,
        totalCount: list.length,
      };
    };

    const renderPaginationBar = (p: ReturnType<typeof paginate>) => {
      if (p.totalPages <= 1) return null;
      return (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
          <span className="text-slate-500">
            Hiển thị{" "}
            <b className="tabular-nums text-slate-800">
              {p.startNum}–{p.endNum}
            </b>{" "}
            / <b className="tabular-nums text-slate-800">{p.totalCount}</b> bản
            ghi (Trang {p.safePage}/{p.totalPages})
          </span>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={p.safePage <= 1}
              onClick={() => setPage((cur) => Math.max(1, cur - 1))}
              className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Trước
            </button>
            {Array.from({ length: p.totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={`min-w-[28px] rounded-md border px-2 py-1 text-xs font-bold tabular-nums transition ${
                  n === p.safePage
                    ? "border-[#002C8C] bg-[#002C8C] text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              disabled={p.safePage >= p.totalPages}
              onClick={() => setPage((cur) => Math.min(p.totalPages, cur + 1))}
              className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Sau
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      );
    };

    if (finalType === "pivot") {
      const disp = topK === "ALL" ? items : items.slice(0, topK);
      const pg = paginate(disp);
      const isTruncated = disp.length < items.length;
      const grand =
        mea.agg === "AVG"
          ? disp.reduce((s, it) => s + it.total, 0) / (disp.length || 1)
          : disp.reduce((s, it) => s + it.total, 0);
      return (
        <div>
          <div className="max-h-[430px] overflow-auto rounded-lg border border-slate-200">
            <table className="w-full border-collapse text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50">
                <tr>
                  <th className="border-b border-slate-200 px-3 py-2 text-left font-bold text-slate-700">
                    {BI_DIMS.find((d) => d.id === dimX)?.label ?? dimX}
                  </th>
                  {grp &&
                    groups.map((g) => (
                      <th
                        key={g}
                        className="border-b border-slate-200 px-3 py-2 text-right font-bold text-slate-700"
                      >
                        {g}
                      </th>
                    ))}
                  <th className="border-b border-slate-200 px-3 py-2 text-right font-bold text-slate-700">
                    {mea.agg === "AVG" ? "Trung bình" : "Tổng cộng"} ({mea.unit})
                  </th>
                </tr>
              </thead>
              <tbody>
                {pg.pageItems.map((it) => (
                  <tr key={it.key} className="hover:bg-blue-50/50">
                    <td className="border-b border-slate-100 px-3 py-2 font-semibold text-slate-900">
                      {it.key}
                    </td>
                    {grp &&
                      groups.map((g) => (
                        <td
                          key={g}
                          className="border-b border-slate-100 px-3 py-2 text-right tabular-nums text-slate-700"
                        >
                          {fmtM(it.gVals[g] || 0)}
                        </td>
                      ))}
                    <td className="border-b border-slate-100 px-3 py-2 text-right font-bold tabular-nums text-slate-900">
                      {fmtM(it.total)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-50 font-extrabold text-slate-900">
                  <td className="border-t border-slate-300 px-3 py-2">
                    {mea.agg === "AVG"
                      ? isTruncated
                        ? `TB (Top ${disp.length})`
                        : "TB chung"
                      : isTruncated
                        ? `TỔNG (Top ${disp.length})`
                        : "TỔNG CỘNG"}
                  </td>
                  {grp &&
                    groups.map((g) => (
                      <td
                        key={g}
                        className="border-t border-slate-300 px-3 py-2"
                      />
                    ))}
                  <td className="border-t border-slate-300 px-3 py-2 text-right tabular-nums">
                    {fmtM(grand)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {renderPaginationBar(pg)}
        </div>
      );
    }

    if (finalType === "map" && dimX === "tinh") {
      const mv: Record<string, number> = {};
      items.forEach((it) => {
        const p = PROVINCES.find((x) => x.name === it.key);
        if (p) mv[p.id] = it.total;
      });
      return (
        <div className="mx-auto max-w-[540px] rounded-xl border border-blue-200 bg-gradient-to-b from-[#EEF5FC] to-[#E3EEF9] p-3">
          <AdvancedVietnamMap
            values={mv}
            mode="seq"
            maxHeight={430}
            legendTitle={`${mea.label} (${mea.unit})`}
            renderTooltip={(p, v) => (
              <div>
                <div className="border-b border-white/15 pb-1 font-bold text-white">
                  {p.fullName}
                </div>
                <div className="mt-1 tabular-nums">
                  {mea.label}:{" "}
                  <b>
                    {fmtM(v)} {mea.unit}
                  </b>
                </div>
              </div>
            )}
          />
        </div>
      );
    }

    if (finalType === "pie") {
      // Solid Pie chart: honor Top K (or Top 10 + Khác when ALL has > 12 items) so total = 100%
      const positiveItems = items.filter((it) => it.total > 0);
      const pieLimit =
        topK === "ALL"
          ? positiveItems.length > 12
            ? 10
            : positiveItems.length
          : topK;
      const grandTotal =
        positiveItems.reduce((s, it) => s + it.total, 0) || 1;

      const slices: Array<{
        key: string;
        total: number;
        color: string;
        isOther?: boolean;
        otherCount?: number;
      }> = [];

      if (positiveItems.length > pieLimit) {
        const head = positiveItems.slice(0, pieLimit);
        const tail = positiveItems.slice(pieLimit);
        head.forEach((it, i) => {
          slices.push({
            key: it.key,
            total: it.total,
            color: PIE_COLORS[i % PIE_COLORS.length],
          });
        });
        const tailSum = tail.reduce((s, it) => s + it.total, 0);
        if (tailSum > 0) {
          slices.push({
            key: `Khác (${tail.length} mục)`,
            total: tailSum,
            color: PIE_OTHER_COLOR,
            isOther: true,
            otherCount: tail.length,
          });
        }
      } else {
        positiveItems.forEach((it, i) => {
          slices.push({
            key: it.key,
            total: it.total,
            color: PIE_COLORS[i % PIE_COLORS.length],
          });
        });
      }

      const cx = 130;
      const cy = 130;
      const r = 108;
      let startDeg = 0;

      return (
        <div className="flex flex-wrap items-center justify-center gap-8 py-3">
          <svg viewBox="0 0 260 260" className="h-[244px] w-[244px] shrink-0">
              {slices.length === 1 ? (
                <circle
                  cx={cx}
                  cy={cy}
                  r={r}
                  fill={slices[0].color}
                  stroke="#FFFFFF"
                  strokeWidth={1.8}
                  className="cursor-pointer transition-opacity hover:opacity-85"
                  onMouseMove={(e) =>
                    setTooltip({
                      x: e.clientX,
                      y: e.clientY,
                      title: slices[0].key,
                      value: `${fmtM(slices[0].total)} ${mea.unit} (100,0%)`,
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                />
              ) : (
                slices.map((sl) => {
                  const pct = (sl.total / grandTotal) * 100;
                  const sweep = Math.max(0.5, (sl.total / grandTotal) * 360);
                  const curStart = startDeg;
                  const curEnd = Math.min(360, curStart + sweep);
                  startDeg = curEnd;
                  const d = describePieSlice(cx, cy, r, curStart, curEnd);
                  return (
                    <path
                      key={sl.key}
                      d={d}
                      fill={sl.color}
                      stroke="#FFFFFF"
                      strokeWidth={1.8}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-opacity hover:opacity-85"
                      onMouseMove={(e) =>
                        setTooltip({
                          x: e.clientX,
                          y: e.clientY,
                          title: sl.key,
                          value: `${fmtM(sl.total)} ${mea.unit} (${fmtDec(pct, 1)}%)`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                    />
                  );
                })
              )}
            </svg>

            <div className="min-w-[230px] max-w-[340px] space-y-2">
              {slices.map((sl) => {
                const pct = (sl.total / grandTotal) * 100;
                return (
                  <div
                    key={sl.key}
                    className="flex items-center justify-between gap-4 text-xs"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2 text-slate-700">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: sl.color }}
                      />
                      <span className="truncate" title={sl.key}>
                        {sl.key}
                      </span>
                    </span>
                    <span className="shrink-0 font-bold tabular-nums text-slate-900">
                      {fmtDec(pct, 1)}%
                    </span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-xs font-extrabold text-slate-900">
                <span>Tổng cộng (100%)</span>
                <span className="tabular-nums">
                  {fmtM(grandTotal)} {mea.unit}
                </span>
              </div>
            </div>
        </div>
      );
    }

    if (finalType === "line") {
      const W = 760;
      const H = 290;
      const pad = { top: 24, right: 20, bottom: 38, left: 72 };
      const cw = W - pad.left - pad.right;
      const ch = H - pad.top - pad.bottom;
      const mx =
        Math.max(
          ...items.flatMap((it) =>
            grp ? groups.map((g) => it.gVals[g] || 0) : [it.total]
          ),
          1
        ) * 1.15;
      const xP = (i: number) =>
        items.length === 1
          ? pad.left + cw / 2
          : pad.left + (i / (items.length - 1)) * cw;
      const yP = (v: number) => pad.top + ch - (v / mx) * ch;

      return (
        <div>
          {grp && (
            <div className="mb-2 flex flex-wrap gap-3 text-xs text-slate-600">
              {groups.map((g, gi) => (
                <span key={g} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-1 w-4 rounded"
                    style={{
                      backgroundColor: SERIES_COLORS[gi % SERIES_COLORS.length],
                    }}
                  />
                  {g}
                </span>
              ))}
            </div>
          )}
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
            {[0, 1, 2, 3, 4].map((k) => {
              const v = (mx * k) / 4;
              return (
                <g key={k}>
                  <line
                    x1={pad.left}
                    y1={yP(v)}
                    x2={W - pad.right}
                    y2={yP(v)}
                    stroke="#E2E8F0"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad.left - 8}
                    y={yP(v) + 4}
                    textAnchor="end"
                    fontSize={10}
                    fill="#64748B"
                  >
                    {fmtM(v)}
                  </text>
                </g>
              );
            })}
            {groups.map((g, gi) => {
              const c = SERIES_COLORS[gi % SERIES_COLORS.length];
              const vals = items.map((it) => (grp ? it.gVals[g] || 0 : it.total));
              const d = vals
                .map((v, i) => `${i ? "L" : "M"}${xP(i)},${yP(v)}`)
                .join(" ");
              return (
                <g key={g}>
                  <path d={d} fill="none" stroke={c} strokeWidth={2.4} />
                  {vals.map((v, i) => (
                    <circle
                      key={i}
                      cx={xP(i)}
                      cy={yP(v)}
                      r={4}
                      fill="#FFFFFF"
                      stroke={c}
                      strokeWidth={2}
                      className="cursor-pointer"
                      onMouseMove={(e) =>
                        setTooltip({
                          x: e.clientX,
                          y: e.clientY,
                          title: `${items[i].key}${grp ? ` · ${g}` : ""}`,
                          value: `${fmtM(v)} ${mea.unit}`,
                        })
                      }
                      onMouseLeave={() => setTooltip(null)}
                    />
                  ))}
                </g>
              );
            })}
            {items.map((it, i) => (
              <text
                key={it.key}
                x={xP(i)}
                y={H - 12}
                textAnchor="middle"
                fontSize={10.5}
                fill="#475569"
              >
                {String(it.key).slice(0, 11)}
              </text>
            ))}
          </svg>
        </div>
      );
    }

    if (finalType === "hbar") {
      const disp = topK === "ALL" ? items : items.slice(0, topK);
      const pg = paginate(disp);
      const rows = pg.pageItems;
      const isGroupedAvg = Boolean(grp && mea.agg === "AVG");
      const mx = Math.max(
        ...rows.flatMap((d) =>
          isGroupedAvg ? groups.map((g) => d.gVals[g] || 0) : [d.total]
        ),
        1
      );
      const canDrill = dimX === "nganh" && !bi.drillSector;
      const subH =
        groups.length >= 5 ? 9 : groups.length >= 4 ? 10 : 12;
      const subGap = 3;
      const groupBlockH =
        groups.length * subH + Math.max(0, groups.length - 1) * subGap;
      const rowH = isGroupedAvg ? groupBlockH + 18 : 35;

      return (
        <div>
          {grp && (
            <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              {groups.map((g, gi) => (
                <span key={g} className="inline-flex items-center gap-1.5">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-sm"
                    style={{
                      backgroundColor: SERIES_COLORS[gi % SERIES_COLORS.length],
                    }}
                  />
                  {g}
                </span>
              ))}
            </div>
          )}
          <svg
            viewBox={`0 0 695 ${16 + rows.length * rowH}`}
            className="block h-auto w-full overflow-visible"
          >
            {rows.map((it, i) => {
              const y = 10 + i * rowH;
              const bw = Math.max(8, (it.total / mx) * 390);
              const sumG =
                Object.values(it.gVals).reduce((a, b) => a + b, 0) || 1;
              let cx = 200;

              return (
                <g
                  key={it.key}
                  className={
                    canDrill
                      ? "cursor-pointer transition-opacity hover:opacity-90"
                      : "transition-opacity hover:opacity-90"
                  }
                  onClick={() => {
                    if (canDrill) {
                      setTooltip(null);
                      setBi((prev) => ({
                        ...prev,
                        drillSector: it.key,
                        chartType: "auto",
                      }));
                    }
                  }}
                  onMouseMove={(e) =>
                    setTooltip({
                      x: e.clientX,
                      y: e.clientY,
                      title: it.key,
                      value: `${fmtM(it.total)} ${mea.unit}`,
                      sub: canDrill
                        ? "Click để xem chi tiết tỉnh/thành"
                        : undefined,
                    })
                  }
                  onMouseLeave={() => setTooltip(null)}
                >
                  {isGroupedAvg && i > 0 && (
                    <line
                      x1={4}
                      y1={y - 9}
                      x2={690}
                      y2={y - 9}
                      stroke="#F1F5F9"
                      strokeWidth={1}
                    />
                  )}
                  <text
                    x={4}
                    y={isGroupedAvg ? y + groupBlockH / 2 - 2 : y + 15}
                    fontSize={10.8}
                    fontWeight={600}
                    fill="#1E293B"
                  >
                    {String(it.key).slice(0, 26)}
                  </text>
                  {isGroupedAvg && (
                    <text
                      x={4}
                      y={y + groupBlockH / 2 + 12}
                      fontSize={9.5}
                      fontWeight={500}
                      fill="#64748B"
                      className="tabular-nums"
                    >
                      TB chung: {fmtM(it.total)} {mea.unit}
                    </text>
                  )}

                  {grp && mea.agg !== "AVG" ? (
                    <>
                      {groups.map((g, gi) => {
                        const gv = it.gVals[g] || 0;
                        const sw = (gv / sumG) * bw;
                        const rx = cx;
                        cx += sw;
                        return (
                          <rect
                            key={g}
                            x={rx}
                            y={y}
                            width={sw}
                            height={22}
                            fill={SERIES_COLORS[gi % SERIES_COLORS.length]}
                            onMouseMove={(e) => {
                              e.stopPropagation();
                              setTooltip({
                                x: e.clientX,
                                y: e.clientY,
                                title: `${it.key} · ${g}`,
                                value: `${fmtM(gv)} ${mea.unit}`,
                                sub: `Tổng: ${fmtM(it.total)} ${mea.unit}${
                                  canDrill
                                    ? " · Click để xem chi tiết tỉnh/thành"
                                    : ""
                                }`,
                              });
                            }}
                          />
                        );
                      })}
                      <text
                        x={208 + bw}
                        y={y + 15}
                        fontSize={11}
                        fontWeight={700}
                        fill="#0F172A"
                        className="tabular-nums"
                      >
                        {fmtM(it.total)}
                      </text>
                    </>
                  ) : isGroupedAvg ? (
                    groups.map((g, gi) => {
                      const gv = it.gVals[g] || 0;
                      const gbw = gv > 0 ? Math.max(4, (gv / mx) * 390) : 0;
                      const gy = y + gi * (subH + subGap);
                      return (
                        <g
                          key={g}
                          onMouseMove={(e) => {
                            e.stopPropagation();
                            setTooltip({
                              x: e.clientX,
                              y: e.clientY,
                              title: `${it.key} · ${g}`,
                              value: `${fmtM(gv)} ${mea.unit}`,
                              sub: `TB chung: ${fmtM(it.total)} ${mea.unit}${
                                canDrill
                                  ? " · Click để xem chi tiết tỉnh/thành"
                                  : ""
                              }`,
                            });
                          }}
                        >
                          <rect
                            x={200}
                            y={gy}
                            width={480}
                            height={subH + subGap}
                            fill="transparent"
                          />
                          <rect
                            x={200}
                            y={gy}
                            width={gbw}
                            height={subH}
                            rx={2.5}
                            fill={SERIES_COLORS[gi % SERIES_COLORS.length]}
                          />
                          <text
                            x={206 + gbw}
                            y={gy + subH - 1}
                            fontSize={9.2}
                            fontWeight={600}
                            fill="#334155"
                            className="tabular-nums"
                          >
                            {fmtM(gv)}
                          </text>
                        </g>
                      );
                    })
                  ) : (
                    <>
                      <rect
                        x={200}
                        y={y}
                        width={bw}
                        height={22}
                        rx={4}
                        fill="#1D4ED8"
                      />
                      <text
                        x={208 + bw}
                        y={y + 15}
                        fontSize={11}
                        fontWeight={700}
                        fill="#0F172A"
                        className="tabular-nums"
                      >
                        {fmtM(it.total)}
                      </text>
                    </>
                  )}
                </g>
              );
            })}
          </svg>
          {renderPaginationBar(pg)}
        </div>
      );
    }

    // Vertical Bar (vbar)
    const disp = topK === "ALL" ? items : items.slice(0, topK);
    const pg = paginate(disp);
    const rows = pg.pageItems;
    const pad = { top: 24, right: 16, bottom: 72, left: 72 };
    const W = 760;
    const H = 315;
    const cw = W - pad.left - pad.right;
    const ch = H - pad.top - pad.bottom;
    const isGroupedAvg = Boolean(grp && mea.agg === "AVG");
    const mx =
      Math.max(
        ...rows.flatMap((d) =>
          isGroupedAvg
            ? groups.map((g) => d.gVals[g] || 0)
            : [d.total]
        ),
        1
      ) * 1.15;
    const sl = cw / Math.max(rows.length, 1);
    const bw = isGroupedAvg
      ? Math.min(56, sl * 0.78)
      : Math.min(46, sl * 0.62);
    const canDrill = dimX === "nganh" && !bi.drillSector;

    return (
      <div>
        {grp && (
          <div className="mb-2 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            {groups.map((g, gi) => (
              <span key={g} className="inline-flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 rounded-sm"
                  style={{
                    backgroundColor: SERIES_COLORS[gi % SERIES_COLORS.length],
                  }}
                />
                {g}
              </span>
            ))}
          </div>
        )}
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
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
                  fontSize={10}
                  fill="#64748B"
                >
                  {fmtM(v)}
                </text>
              </g>
            );
          })}
          {rows.map((it, i) => {
            const x = pad.left + i * sl + (sl - bw) / 2;
            const bh = Math.max(3, (it.total / mx) * ch);
            const y = pad.top + ch - bh;
            const sumG =
              Object.values(it.gVals).reduce((a, b) => a + b, 0) || 1;
            const shortLbl =
              String(it.key).length > 16
                ? `${String(it.key).slice(0, 15)}…`
                : String(it.key);

            let curBottom = pad.top + ch;

            return (
              <g
                key={it.key}
                className={
                  canDrill
                    ? "cursor-pointer transition-opacity hover:opacity-90"
                    : "transition-opacity hover:opacity-90"
                }
                onClick={() => {
                  if (canDrill) {
                    setTooltip(null);
                    setBi((prev) => ({
                      ...prev,
                      drillSector: it.key,
                      chartType: "auto",
                    }));
                  }
                }}
                onMouseMove={(e) =>
                  setTooltip({
                    x: e.clientX,
                    y: e.clientY,
                    title: it.key,
                    value: `${fmtM(it.total)} ${mea.unit}`,
                    sub: canDrill
                      ? "Click để xem chi tiết tỉnh/thành"
                      : undefined,
                  })
                }
                onMouseLeave={() => setTooltip(null)}
              >
                {grp && mea.agg !== "AVG" ? (
                  groups.map((g, gi) => {
                    const gv = it.gVals[g] || 0;
                    const sh = (gv / sumG) * bh;
                    curBottom -= sh;
                    return (
                      <rect
                        key={g}
                        x={x}
                        y={curBottom}
                        width={bw}
                        height={Math.max(0, sh)}
                        fill={SERIES_COLORS[gi % SERIES_COLORS.length]}
                        onMouseMove={(e) => {
                          e.stopPropagation();
                          setTooltip({
                            x: e.clientX,
                            y: e.clientY,
                            title: `${it.key} · ${g}`,
                            value: `${fmtM(gv)} ${mea.unit}`,
                            sub: `Tổng: ${fmtM(it.total)} ${mea.unit}${
                              canDrill
                                ? " · Click để xem chi tiết tỉnh/thành"
                                : ""
                            }`,
                          });
                        }}
                      />
                    );
                  })
                ) : isGroupedAvg ? (
                  (() => {
                    const gCount = Math.max(groups.length, 1);
                    const subW = Math.max(4, (bw - (gCount - 1) * 2) / gCount);
                    return groups.map((g, gi) => {
                      const gv = it.gVals[g] || 0;
                      const gbh = Math.max(2, (gv / mx) * ch);
                      const gx = x + gi * (subW + 2);
                      const gy = pad.top + ch - gbh;
                      return (
                        <rect
                          key={g}
                          x={gx}
                          y={gy}
                          width={subW}
                          height={gbh}
                          rx={2}
                          fill={SERIES_COLORS[gi % SERIES_COLORS.length]}
                          onMouseMove={(e) => {
                            e.stopPropagation();
                            setTooltip({
                              x: e.clientX,
                              y: e.clientY,
                              title: `${it.key} · ${g}`,
                              value: `${fmtM(gv)} ${mea.unit}`,
                              sub: `TB chung: ${fmtM(it.total)} ${mea.unit}${
                                canDrill
                                  ? " · Click để xem chi tiết tỉnh/thành"
                                  : ""
                              }`,
                            });
                          }}
                        />
                      );
                    });
                  })()
                ) : (
                  <rect x={x} y={y} width={bw} height={bh} rx={4} fill="#1D4ED8" />
                )}

                <text
                  x={x + bw / 2}
                  y={pad.top + ch + 14}
                  textAnchor="end"
                  fontSize={9.8}
                  fill="#334155"
                  transform={`rotate(-22 ${x + bw / 2} ${pad.top + ch + 14})`}
                >
                  {shortLbl}
                </text>
              </g>
            );
          })}
        </svg>
        {renderPaginationBar(pg)}
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[270px_minmax(0,1fr)]">
      {/* Left Field Library */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="text-sm font-extrabold text-slate-900">
          Kho trường dữ liệu
        </div>
        <div className="mt-0.5 text-[11px] text-slate-500">
          Kéo thả vào 3 vùng thả hoặc click chọn nhanh
        </div>

        <div className="mb-1.5 mt-3 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
          Chiều dữ liệu (6)
        </div>
        <div className="space-y-1.5">
          {BI_DIMS.map((d) => (
            <div
              key={d.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(
                  "text/plain",
                  JSON.stringify({ k: "dim", id: d.id })
                );
              }}
              onClick={() => handleFieldClick("dim", d.id)}
              className="flex cursor-grab items-center justify-between gap-2 rounded-lg border border-blue-200 bg-blue-50/90 px-2.5 py-1.5 text-xs font-semibold text-blue-900 transition hover:-translate-y-0.5 hover:shadow-sm active:cursor-grabbing"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <GripVertical className="h-3.5 w-3.5 shrink-0 text-blue-400" />
                <span className="truncate">{d.label}</span>
              </span>
              <Plus className="h-3.5 w-3.5 shrink-0 text-blue-500" />
            </div>
          ))}
        </div>

        <div className="mb-1.5 mt-4 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-500">
          Chỉ số chính thức (11)
        </div>
        <div className="space-y-1.5">
          {BI_MEAS.map((m) => (
            <div
              key={m.id}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData(
                  "text/plain",
                  JSON.stringify({ k: "mea", id: m.id })
                );
              }}
              onClick={() => handleFieldClick("mea", m.id)}
              className="flex cursor-grab items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/90 px-2.5 py-1.5 text-xs font-semibold text-emerald-900 transition hover:-translate-y-0.5 hover:shadow-sm active:cursor-grabbing"
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <GripVertical className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span className="truncate">{m.label}</span>
              </span>
              <Plus className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
            </div>
          ))}
        </div>
      </div>

      {/* Right BI Canvas */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {/* 3 Drop Zones + Year Selector */}
        <div className="mb-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1fr_120px]">
          {(
            [
              { zone: "x", label: "Trục X (Phân loại)", kind: "dim", val: bi.x },
              { zone: "y", label: "Trục Y (Giá trị)", kind: "mea", val: bi.y },
              {
                zone: "group",
                label: "Phân nhóm (Màu sắc)",
                kind: "dim",
                val: bi.group,
              },
            ] as const
          ).map((cfg) => {
            const isOver = dragOverZone === cfg.zone;
            const isInvalid = invalidZone === cfg.zone;
            return (
              <div
                key={cfg.zone}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverZone(cfg.zone);
                }}
                onDragLeave={() => setDragOverZone(null)}
                onDrop={(e) => handleDrop(e, cfg.zone)}
                className={`flex min-h-[60px] flex-col justify-center gap-1 rounded-xl border-[1.5px] border-dashed px-3 py-2 transition ${
                  isInvalid
                    ? "border-red-600 bg-red-50"
                    : isOver
                      ? "border-[#1D4ED8] bg-blue-50"
                      : "border-slate-300 bg-slate-50"
                }`}
              >
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  {cfg.label}
                </span>
                {renderDropPill(cfg.kind, cfg.val, cfg.zone)}
              </div>
            );
          })}

          <div
            className={`flex min-h-[60px] flex-col justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 ${
              bi.x === "nam" && !bi.drillSector ? "opacity-45" : ""
            }`}
          >
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
              Năm hiển thị
            </span>
            <select
              value={bi.year}
              disabled={bi.x === "nam" && !bi.drillSector}
              onChange={(e) =>
                setBi((prev) => ({ ...prev, year: e.target.value }))
              }
              className="h-7 rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-800 outline-none focus:border-[#1D4ED8]"
            >
              {["2025", "2024", "2023", "2022", "2021"].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
              <option value="ALL">Tất cả</option>
            </select>
          </div>
        </div>

        {/* Chart Header & Type Switcher */}
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            {bi.drillSector && (
              <div className="mb-1.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setBi((prev) => ({
                      ...prev,
                      drillSector: null,
                      chartType: "auto",
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3 w-3" />
                  Quay lại
                </button>
                <span className="rounded-md border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11.5px] font-bold text-[#1D4ED8]">
                  Tất cả ngành › {bi.drillSector}
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-extrabold text-slate-900">
                {res
                  ? `${res.mea.label} theo ${
                      bi.drillSector
                        ? `34 tỉnh/thành (${bi.drillSector})`
                        : BI_DIMS.find((d) => d.id === res.dimX)?.label
                    }`
                  : "Khám phá & Kéo thả đa chiều"}
              </h2>
              {yObj && (
                <span className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[10.5px] font-bold text-slate-700">
                  {yObj.badge}
                </span>
              )}
            </div>
            {res &&
              res.dimX === "nganh" &&
              !bi.drillSector &&
              (res.finalType === "hbar" || res.finalType === "vbar") && (
                <p className="mt-0.5 text-xs text-slate-500">
                  Click vào thanh cột ngành để xem chi tiết 34 tỉnh/thành
                </p>
              )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showTopKSelector && (
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11.5px] font-semibold text-slate-600">
                <span>Hiển thị:</span>
                <select
                  value={String(topK)}
                  onChange={(e) => {
                    const v = e.target.value;
                    setTopK(v === "ALL" ? "ALL" : (Number(v) as 5 | 10 | 15));
                  }}
                  className="bg-transparent font-bold text-slate-900 outline-none"
                >
                  <option value="5">Top 5</option>
                  <option value="10">Top 10</option>
                  {res!.items.length > 10 && <option value="15">Top 15</option>}
                  <option value="ALL">Tất cả ({res!.items.length})</option>
                </select>
              </label>
            )}

            <div className="inline-flex flex-wrap gap-0.5 rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              {CHART_TYPE_BUTTONS.map((btn) => {
                const isMapDisabled = btn.id === "map" && mapLocked;
                const isLineDisabled = btn.id === "line" && lineLocked;
                const isPieDisabled = btn.id === "pie" && pieLocked;
                const isDisabled =
                  isMapDisabled || isLineDisabled || isPieDisabled;
                const isActive = res?.finalType === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    disabled={isDisabled}
                    title={
                      isMapDisabled
                        ? "Đặt Trục X là Tỉnh / Thành phố (hoặc xem chi tiết từ ngành) để dùng Bản đồ 34 tỉnh"
                        : isLineDisabled
                          ? "Đặt Trục X là Kỳ báo cáo (Năm) để dùng Biểu đồ đường"
                          : isPieDisabled
                            ? "Biểu đồ tròn chỉ dùng cho chỉ số cộng gộp (SUM / LAST), không dùng cho chỉ số trung bình (AVG) hoặc giá trị âm"
                            : btn.label
                    }
                    onClick={() =>
                      setBi((prev) => ({ ...prev, chartType: btn.id }))
                    }
                    className={`rounded-md px-2.5 py-1 text-[11.5px] font-bold transition ${
                      isActive
                        ? "bg-white text-[#1D4ED8] shadow-sm"
                        : isDisabled
                          ? "cursor-not-allowed text-slate-400 opacity-60"
                          : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Chart Area */}
        <div
          className="min-h-[300px]"
          onMouseLeave={() => setTooltip(null)}
        >
          {renderChartBody(res)}
        </div>

        {/* Footer Presets & Clear */}
        <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3">
          <span className="text-xs font-bold text-slate-600">
            Gợi ý mẫu nhanh:
          </span>
          <button
            type="button"
            onClick={() => applyPreset(1)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            DN mới theo Ngành × Tỉnh
          </button>
          <button
            type="button"
            onClick={() => applyPreset(2)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            ROE theo Quy mô vốn
          </button>
          <button
            type="button"
            onClick={() => applyPreset(3)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cơ cấu DN theo Tuổi đời
          </button>
          <button
            type="button"
            onClick={() =>
              setBi((prev) => ({
                ...prev,
                x: null,
                y: null,
                group: null,
                drillSector: null,
                chartType: "auto",
              }))
            }
            className="ml-auto inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-100"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Xóa vùng thả
          </button>
        </div>
      </div>

      {/* Cursor Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none fixed z-50 max-w-[300px] rounded-lg bg-slate-900/95 px-3 py-2 text-xs text-slate-50 shadow-xl"
          style={{
            left: Math.min(
              tooltip.x + 14,
              typeof window !== "undefined" ? window.innerWidth - 260 : tooltip.x + 14
            ),
            top: Math.min(
              tooltip.y + 14,
              typeof window !== "undefined" ? window.innerHeight - 110 : tooltip.y + 14
            ),
          }}
        >
          <div className="border-b border-white/15 pb-1 font-bold text-white">
            {tooltip.title}
          </div>
          <div className="mt-1 font-bold tabular-nums">{tooltip.value}</div>
          {tooltip.sub && (
            <div className="mt-0.5 text-[10.5px] text-blue-300">
              {tooltip.sub}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
