"use client";

import React, { useMemo } from "react";
import {
  ArrowRight,
  BookOpen,
  Pause,
  Play,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  QUARTERS_12,
  computeSim,
  fmtDec,
  fmtInt,
  getScopeDisplayName,
  type LiveBaselineConfig,
  type SavedScenario,
  type SimQuarterPoint,
} from "@/lib/advanced-poc-data";
import { AdvancedVietnamMap } from "./AdvancedVietnamMap";

export interface SimState {
  tax: number;
  rate: number;
  scope: string;
  qIdx: number;
  playing: boolean;
  speed: 1 | 1.5 | 2;
}

export interface WhatIfSimulatorTabProps {
  sim: SimState;
  setSim: React.Dispatch<React.SetStateAction<SimState>>;
  baseline: LiveBaselineConfig;
  scenarios: SavedScenario[];
  panelOpen: boolean;
  setPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onTogglePlay: () => void;
  onResetSim: () => void;
  onOpenSaveModal: () => void;
  onOpenAssumptions: () => void;
  onLoadScenario: (sc: SavedScenario) => void;
  onDeleteScenario: (idx: number) => void;
  onGoCompare: () => void;
}

function SimMiniChart({
  title,
  unit,
  qs,
  bk,
  sk,
  cur,
  beIdx,
  shade,
}: {
  title: string;
  unit: string;
  qs: SimQuarterPoint[];
  bk: "bBud" | "bNew";
  sk: "sBud" | "sNew";
  cur: number;
  beIdx: number;
  shade: boolean;
}) {
  const W = 355;
  const H = 174;
  const pad = { top: 20, right: 12, bottom: 26, left: 58 };
  const cw = W - pad.left - pad.right;
  const ch = H - pad.top - pad.bottom;
  const vals = qs.flatMap((q) => [q[bk], q[sk]]);
  const mx = Math.max(...vals, 1) * 1.1;
  const mn = Math.max(0, Math.min(...vals) * 0.88);
  const xP = (i: number) => pad.left + (i / (qs.length - 1)) * cw;
  const yP = (v: number) => pad.top + ch - ((v - mn) / (mx - mn || 1)) * ch;

  const basePath = qs
    .map((q, i) => `${i ? "L" : "M"}${xP(i)},${yP(q[bk])}`)
    .join(" ");
  const simPath = qs
    .map((q, i) => `${i ? "L" : "M"}${xP(i)},${yP(q[sk])}`)
    .join(" ");

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
      <div className="mb-1 flex items-center justify-between text-xs font-extrabold text-slate-900">
        <span>{title}</span>
        <span className="font-semibold text-slate-500">{unit}</span>
      </div>
      <div className="mb-1.5 flex flex-wrap gap-3 text-[10.5px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block w-3.5 border-t-2 border-dashed border-slate-400" />
          Baseline (10%)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-[3px] w-3.5 rounded bg-[#1D4ED8]" />
          Mô phỏng
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full overflow-visible">
        <line
          x1={pad.left}
          y1={yP(mn)}
          x2={W - pad.right}
          y2={yP(mn)}
          stroke="#E2E8F0"
        />
        <text
          x={pad.left - 6}
          y={yP(mx) + 4}
          textAnchor="end"
          fontSize={9.5}
          fill="#64748B"
          className="tabular-nums"
        >
          {fmtInt(mx)}
        </text>
        <text
          x={pad.left - 6}
          y={yP(mn) + 4}
          textAnchor="end"
          fontSize={9.5}
          fill="#64748B"
          className="tabular-nums"
        >
          {fmtInt(mn)}
        </text>

        {shade &&
          qs.slice(0, -1).map((q1, i) => {
            const q2 = qs[i + 1];
            const col =
              q1[sk] - q1[bk] + q2[sk] - q2[bk] >= 0
                ? "rgba(22,163,74,0.2)"
                : "rgba(220,38,38,0.2)";
            return (
              <polygon
                key={i}
                points={`${xP(i)},${yP(q1[bk])} ${xP(i + 1)},${yP(q2[bk])} ${xP(i + 1)},${yP(q2[sk])} ${xP(i)},${yP(q1[sk])}`}
                fill={col}
              />
            );
          })}

        <line
          x1={xP(cur)}
          y1={pad.top}
          x2={xP(cur)}
          y2={pad.top + ch}
          stroke="#1D4ED8"
          strokeDasharray="3 2"
          opacity={0.7}
        />
        <path
          d={basePath}
          fill="none"
          stroke="#94A3B8"
          strokeWidth={2}
          strokeDasharray="5 3"
        />
        <path d={simPath} fill="none" stroke="#1D4ED8" strokeWidth={2.4} />
        {beIdx >= 0 && (
          <circle
            cx={xP(beIdx)}
            cy={yP(qs[beIdx][sk])}
            r={4.5}
            fill="#16A34A"
            stroke="#FFFFFF"
            strokeWidth={1.5}
          />
        )}
        <circle
          cx={xP(cur)}
          cy={yP(qs[cur][sk])}
          r={4.5}
          fill="#1D4ED8"
          stroke="#FFFFFF"
          strokeWidth={1.5}
        />

        <text x={pad.left} y={H - 6} fontSize={9.5} fill="#64748B">
          Q1/25
        </text>
        <text
          x={pad.left + cw / 2}
          y={H - 6}
          textAnchor="middle"
          fontSize={9.5}
          fill="#64748B"
        >
          Q3/26
        </text>
        <text
          x={W - pad.right}
          y={H - 6}
          textAnchor="end"
          fontSize={9.5}
          fill="#64748B"
        >
          Q4/27
        </text>
      </svg>
    </div>
  );
}

export function WhatIfSimulatorTab({
  sim,
  setSim,
  baseline,
  scenarios,
  panelOpen,
  setPanelOpen,
  onTogglePlay,
  onResetSim,
  onOpenSaveModal,
  onOpenAssumptions,
  onLoadScenario,
  onDeleteScenario,
  onGoCompare,
}: WhatIfSimulatorTabProps) {
  const res = useMemo(
    () => computeSim(sim.tax, sim.rate, sim.scope, baseline),
    [sim.tax, sim.rate, sim.scope, baseline]
  );
  const q = res.qs[sim.qIdx] ?? res.qs[0];

  const mapVals = useMemo(() => {
    const out: Record<string, number> = {};
    const isProvScope = baseline.provinces.some((p) => p.id === sim.scope);
    baseline.provinces.forEach((p) => {
      const sp =
        sim.scope === "ALL"
          ? 1
          : isProvScope
            ? sim.scope === p.id
              ? 1
              : 0.25
            : 1;
      out[p.id] = Number((q.budPct * p.sens * sp).toFixed(2));
    });
    return out;
  }, [baseline.provinces, sim.scope, q.budPct]);

  const isProvScope = baseline.provinces.some((p) => p.id === sim.scope);

  return (
    <div
      className={`grid grid-cols-1 items-start gap-4 ${
        panelOpen ? "xl:grid-cols-[minmax(0,1fr)_300px]" : ""
      }`}
    >
      {/* Main Simulation Workspace */}
      <div className="min-w-0 space-y-4">
        {/* 4 Dynamic KPI Cards */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11.5px] font-bold text-slate-500">
              Số DN thành lập mới ({q.label})
            </div>
            <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
              {fmtInt(q.sNew)}
              <span className="ml-1 text-xs font-semibold text-slate-500">
                DN
              </span>
            </div>
            <span
              className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                q.dNew >= 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {q.newPct >= 0 ? "+" : ""}
              {q.newPct.toFixed(2)}% vs gốc
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11.5px] font-bold text-slate-500">
              Nguồn thu ngân sách ({q.label})
            </div>
            <div
              className={`mt-1 text-xl font-extrabold tabular-nums ${
                q.dBud < 0
                  ? "text-red-600"
                  : q.dBud > 0
                    ? "text-emerald-600"
                    : "text-slate-900"
              }`}
            >
              {fmtInt(q.sBud)}
              <span className="ml-1 text-xs font-semibold text-slate-500">
                Tỷ
              </span>
            </div>
            <span
              className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                q.dBud >= 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {q.budPct >= 0 ? "+" : ""}
              {q.budPct.toFixed(2)}% ({q.dBud >= 0 ? "+" : ""}
              {fmtInt(q.dBud)} tỷ)
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11.5px] font-bold text-slate-500">
              Lao động tạo thêm ({q.label})
            </div>
            <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
              {q.dLab >= 0 ? "+" : ""}
              {fmtInt(q.dLab)}
              <span className="ml-1 text-xs font-semibold text-slate-500">
                người
              </span>
            </div>
            <span
              className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                q.dLab >= 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              Lũy kế 12Q: {res.totDLab >= 0 ? "+" : ""}
              {fmtInt(res.totDLab)}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
            <div className="text-[11.5px] font-bold text-slate-500">
              ROE dự kiến ({q.label})
            </div>
            <div className="mt-1 text-xl font-extrabold tabular-nums text-slate-900">
              {fmtDec(q.sRoe)}
              <span className="ml-1 text-xs font-semibold text-slate-500">
                %
              </span>
            </div>
            <span
              className={`mt-1.5 inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${
                q.dRoe >= 0
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              Hòa vốn quý: {res.beLabel}
            </span>
          </div>
        </div>

        {/* Radar Map + 2 Mini Charts & AI Insights */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1.1fr)_360px]">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-2.5 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-extrabold text-slate-900">
                  Bản đồ 34 tỉnh Time-lapse — Radar tác động
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Phạm vi: <b>{getScopeDisplayName(sim.scope)}</b> · Đang chiếu:{" "}
                  <b>{q.label}</b> (sóng radar bật khi |δ| ≥ 5%)
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11.5px] font-bold tabular-nums text-[#1D4ED8]">
                  {q.label}
                  {res.beIdx === sim.qIdx ? " · Hòa vốn quý" : ""}
                  {res.cumBeIdx === sim.qIdx ? " · Hòa vốn lũy kế" : ""}
                </span>
                {!panelOpen && (
                  <button
                    type="button"
                    onClick={() => setPanelOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#1E40AF]"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Tham số
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-gradient-to-b from-[#EEF5FC] to-[#E3EEF9] p-2.5">
              <AdvancedVietnamMap
                values={mapVals}
                mode="div"
                pulse
                maxHeight={420}
                focusId={isProvScope ? sim.scope : null}
                showLegend={false}
                onSelectProvince={(p) =>
                  setSim((prev) => ({
                    ...prev,
                    scope: prev.scope === p.id ? "ALL" : p.id,
                  }))
                }
                renderTooltip={(p, v) => (
                  <div>
                    <div className="border-b border-white/15 pb-1 font-bold text-white">
                      {p.fullName} · {q.label}
                    </div>
                    <div className="mt-1 flex justify-between gap-4 tabular-nums">
                      <span>Biến động Thu NS:</span>
                      <b>
                        {v >= 0 ? "+" : ""}
                        {v}%
                      </b>
                    </div>
                    <div className="flex justify-between gap-4 tabular-nums">
                      <span>DN mới (mô phỏng):</span>
                      <b>
                        {q.newPct >= 0 ? "+" : ""}
                        {q.newPct.toFixed(2)}%
                      </b>
                    </div>
                    <div className="flex justify-between gap-4 tabular-nums">
                      <span>Trọng số nhạy W_p:</span>
                      <b>{p.sens}</b>
                    </div>
                  </div>
                )}
              />
              <div className="px-2 pb-1 pt-0.5">
                <div
                  className="my-1 h-2 rounded-full"
                  style={{
                    background:
                      "linear-gradient(90deg, #DC2626 0%, #F97316 25%, #FDE047 50%, #34D399 75%, #059669 100%)",
                  }}
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-600">
                  <span>Hụt thu ngắn hạn (≤-6%)</span>
                  <span>Gần mốc gốc (0%)</span>
                  <span>Phục hồi / tăng thu (≥+4,5%)</span>
                </div>
              </div>
            </div>

            {/* 12-Quarter Timeline Controls */}
            <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onTogglePlay}
                    className="inline-flex items-center gap-1 rounded-md bg-[#1D4ED8] px-2.5 py-1 text-xs font-bold text-white hover:bg-[#1E40AF]"
                  >
                    {sim.playing ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        Tạm dừng
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        Chạy
                      </>
                    )}
                  </button>
                  <div className="inline-flex rounded-md border border-slate-200 bg-slate-100 p-0.5">
                    {([1, 1.5, 2] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() =>
                          setSim((prev) => ({ ...prev, speed: sp }))
                        }
                        className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                          sim.speed === sp
                            ? "bg-white text-[#1D4ED8] shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {sp}x
                      </button>
                    ))}
                  </div>
                </div>
                <span className="text-[11.5px] text-slate-600">
                  Quý <b>{sim.qIdx + 1}/12</b> · Hòa vốn quý:{" "}
                  <b className="text-emerald-600">{res.beLabel}</b> · Lũy kế:{" "}
                  <b className="text-[#1D4ED8]">{res.cumBeLabel}</b>
                </span>
              </div>

              <input
                type="range"
                min={0}
                max={11}
                step={1}
                value={sim.qIdx}
                onChange={(e) =>
                  setSim((prev) => ({ ...prev, qIdx: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-[#1D4ED8]"
              />
              <div className="mt-1 grid grid-cols-12 text-center text-[9.5px] text-slate-500">
                {QUARTERS_12.map((ql, i) => (
                  <span
                    key={ql}
                    className={
                      i === res.beIdx ? "font-extrabold text-emerald-600" : ""
                    }
                  >
                    {ql.slice(0, 2)}/{ql.slice(5)}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: 2 Mini Charts + AI Summary */}
          <div className="space-y-3.5">
            <SimMiniChart
              title="Nguồn thu ngân sách (Thuế TNDN)"
              unit="Tỷ đồng/quý"
              qs={res.qs}
              bk="bBud"
              sk="sBud"
              cur={sim.qIdx}
              beIdx={res.beIdx}
              shade
            />
            <SimMiniChart
              title="Số lượng DN thành lập mới"
              unit="DN/quý"
              qs={res.qs}
              bk="bNew"
              sk="sNew"
              cur={sim.qIdx}
              beIdx={-1}
              shade={false}
            />
            <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 to-slate-50 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-extrabold text-blue-900">
                <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8]" />
                AI Insights — Tóm tắt kịch bản (12 quý)
              </div>
              <p className="text-xs leading-relaxed text-slate-700">
                {sim.tax < 10 || sim.rate < 0 ? (
                  <>
                    Thuế <b>{sim.tax}%</b> (lãi suất{" "}
                    {sim.rate > 0 ? `+${sim.rate}` : sim.rate}%): hụt thu ngắn
                    hạn rồi đạt <b>hòa vốn quý tại {res.beLabel}</b> và{" "}
                    <b>hòa vốn lũy kế tại {res.cumBeLabel}</b>. Lũy kế 12 quý
                    tăng{" "}
                    <b>
                      {res.totDNew >= 0 ? "+" : ""}
                      {fmtInt(res.totDNew)} DN mới
                    </b>{" "}
                    ({((res.totDNew / Math.max(res.totBaseNew, 1)) * 100).toFixed(1)}
                    %) và nguồn thu chênh{" "}
                    <b>
                      {res.totDBud >= 0 ? "+" : ""}
                      {fmtInt(res.totDBud)} tỷ
                    </b>{" "}
                    ({((res.totDBud / Math.max(res.totBaseBud, 1)) * 100).toFixed(1)}
                    %).
                  </>
                ) : (
                  <>
                    Đang ở mức thuế <b>{sim.tax}%</b>. Kéo thanh trượt Thuế xuống{" "}
                    <b>5%</b> để kiểm chứng bộ số chuẩn (Q1/25: -5,7% thu NS,
                    Q4/25: hòa vốn quý, Q3/26: hòa vốn lũy kế).
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Right Policy Parameter Panel (F3.1 — BR-13) */}
      {panelOpen && (
        <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-2.5">
            <span className="text-sm font-extrabold text-slate-900">
              Tham số chính sách (F3.1)
            </span>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="rounded-md border border-slate-200 p-1 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              aria-label="Ẩn panel tham số"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Tax slider */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Thuế suất TNDN (%)</span>
                <span className="tabular-nums text-[#1D4ED8]">{sim.tax}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                step={0.5}
                value={sim.tax}
                onChange={(e) =>
                  setSim((prev) => ({ ...prev, tax: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-[#1D4ED8]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>0%</span>
                <span>10% (Gốc)</span>
                <span>20%</span>
              </div>
            </div>

            {/* Rate slider */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Lãi suất ưu đãi (%)</span>
                <span className="tabular-nums text-[#1D4ED8]">
                  {sim.rate > 0 ? `+${sim.rate}` : sim.rate}%
                </span>
              </div>
              <input
                type="range"
                min={-5}
                max={5}
                step={0.5}
                value={sim.rate}
                onChange={(e) =>
                  setSim((prev) => ({ ...prev, rate: Number(e.target.value) }))
                }
                className="w-full cursor-pointer accent-[#1D4ED8]"
              />
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>-5%</span>
                <span>0% (Gốc)</span>
                <span>+5%</span>
              </div>
            </div>

            {/* Scope selector */}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Phạm vi tác động
              </label>
              <select
                value={sim.scope}
                onChange={(e) =>
                  setSim((prev) => ({ ...prev, scope: e.target.value }))
                }
                className="h-8 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 outline-none focus:border-[#1D4ED8]"
              >
                <option value="ALL">Toàn quốc</option>
                <optgroup label="Ngành kinh tế cấp 1 (VSIC 2025)">
                  {baseline.sectors.map((sec) => (
                    <option key={sec} value={sec}>
                      Ngành: {sec}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="34 Tỉnh / Thành phố">
                  {baseline.provinces.map((p) => (
                    <option key={p.id} value={p.id}>
                      Tỉnh: {p.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Action buttons */}
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={onTogglePlay}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E40AF]"
              >
                {sim.playing ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Tạm dừng
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Chạy mô phỏng
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onOpenSaveModal}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <Save className="h-3.5 w-3.5" />
                Lưu kịch bản ({scenarios.length}/3)
              </button>
              <button
                type="button"
                onClick={onResetSim}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đặt lại (10% / 0%)
              </button>
              <button
                type="button"
                onClick={onOpenAssumptions}
                className="flex w-full items-center justify-center gap-1 py-1 text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Xem Giả định mô hình (LAG_12)
              </button>
            </div>

            {/* Mini saved scenarios list */}
            <div className="border-t border-slate-200 pt-3">
              <div className="mb-2 flex items-center justify-between text-xs font-extrabold text-slate-900">
                <span>Kịch bản đã lưu ({scenarios.length}/3)</span>
                {scenarios.length > 0 && (
                  <button
                    type="button"
                    onClick={onGoCompare}
                    className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1D4ED8] hover:underline"
                  >
                    So sánh
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
              {scenarios.length > 0 ? (
                <div className="space-y-1.5">
                  {scenarios.map((sc, i) => (
                    <div
                      key={sc.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5"
                    >
                      <button
                        type="button"
                        onClick={() => onLoadScenario(sc)}
                        title={`Nạp lại tham số: ${sc.name}`}
                        className="min-w-0 flex-1 truncate text-left text-[11.5px] font-bold text-blue-900 hover:underline"
                      >
                        {sc.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteScenario(i)}
                        className="shrink-0 rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10.5px] font-bold text-red-600 hover:bg-red-100"
                      >
                        × Xóa
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11.5px] italic text-slate-500">
                  Chưa có kịch bản nào. Bấm &quot;Lưu kịch bản&quot; ở trên.
                </p>
              )}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
