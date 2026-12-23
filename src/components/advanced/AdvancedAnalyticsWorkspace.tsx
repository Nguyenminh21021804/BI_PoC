"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  Database,
  Gauge,
  Layers,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import {
  getDensityMap,
  getFinancialIndices,
  getIndustryRanking,
  getLatestDataYear,
  getNonFinancialIndices,
  getRealtimeKpis,
} from "@/lib/api";
import {
  DEFAULT_BASELINE,
  buildBiDataset,
  buildLiveBaseline,
  buildSampleScenarios,
  computeSim,
  fmtDec,
  fmtInt,
  getScopeShortName,
  loadScenariosFromStorage,
  saveScenariosToStorage,
  type BiState,
  type SavedScenario,
} from "@/lib/advanced-poc-data";
import { SelfServiceBiTab } from "./SelfServiceBiTab";
import { WhatIfSimulatorTab, type SimState } from "./WhatIfSimulatorTab";
import { ScenarioCompareTab } from "./ScenarioCompareTab";

type AdvancedModule = "bi" | "sim" | "compare";

interface ToastItem {
  id: number;
  msg: string;
  type: "info" | "warn" | "ok";
  undoFn?: () => void;
}

function normalizeModule(raw: string | null): AdvancedModule {
  if (raw === "sim" || raw === "what-if") return "sim";
  if (raw === "compare" || raw === "so-sanh") return "compare";
  return "bi";
}

export function AdvancedAnalyticsWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeModule = normalizeModule(searchParams.get("module"));

  /* -------------------------------------------------------------------
     LIVE API BASELINE FETCHING (Option B — Hybrid)
     ------------------------------------------------------------------- */
  const { data: latestYears } = useQuery({
    queryKey: ["adv-latest-data-year"],
    queryFn: getLatestDataYear,
    staleTime: 3_600_000,
    retry: 1,
  });

  const dataYear = latestYears?.year ?? 2024;

  const {
    data: densityMap,
    isFetching: fetchingDensity,
    refetch: refetchDensity,
  } = useQuery({
    queryKey: ["adv-density-map", dataYear],
    queryFn: () => getDensityMap(dataYear),
    staleTime: 600_000,
    retry: 1,
  });

  const {
    data: realtimeKpis,
    isFetching: fetchingKpis,
    refetch: refetchKpis,
  } = useQuery({
    queryKey: ["adv-realtime-kpis"],
    queryFn: getRealtimeKpis,
    staleTime: 120_000,
    retry: 1,
  });

  const {
    data: industryRanking,
    isFetching: fetchingIndustry,
    refetch: refetchIndustry,
  } = useQuery({
    queryKey: ["adv-industry-ranking", dataYear],
    queryFn: () => getIndustryRanking({ year: dataYear, indicator: "new" }),
    staleTime: 600_000,
    retry: 1,
  });

  const {
    data: roeIndices,
    isFetching: fetchingRoe,
    refetch: refetchRoe,
  } = useQuery({
    queryKey: ["adv-roe-indices"],
    queryFn: () =>
      getFinancialIndices({
        group: "profitability",
        indicator: "roe",
        fromYear: 2021,
        toYear: 2025,
      }),
    staleTime: 600_000,
    retry: 1,
  });

  const {
    data: newEntIndices,
    isFetching: fetchingNewEnt,
    refetch: refetchNewEnt,
  } = useQuery({
    queryKey: ["adv-new-ent-indices"],
    queryFn: () =>
      getNonFinancialIndices({
        group: "enterprise-count",
        indicator: "new",
        fromYear: 2021,
        toYear: 2025,
      }),
    staleTime: 600_000,
    retry: 1,
  });

  const isSyncing =
    fetchingDensity ||
    fetchingKpis ||
    fetchingIndustry ||
    fetchingRoe ||
    fetchingNewEnt;

  const baseline = useMemo(
    () =>
      buildLiveBaseline({
        densityMap,
        realtimeKpis,
        industryRanking,
        roeIndices,
        newEntIndices,
        dataYear,
      }),
    [densityMap, realtimeKpis, industryRanking, roeIndices, newEntIndices, dataYear]
  );

  const biDataset = useMemo(() => buildBiDataset(baseline), [baseline]);

  /* -------------------------------------------------------------------
     MODULE STATES (F2 BI, F3 What-if, F4 Scenarios)
     ------------------------------------------------------------------- */
  const [bi, setBi] = useState<BiState>({
    x: "nganh",
    y: "ec_new",
    group: "tinh",
    year: "2025",
    chartType: "auto",
    drillSector: null,
  });

  const [sim, setSim] = useState<SimState>({
    tax: 5,
    rate: 0,
    scope: "ALL",
    qIdx: 0,
    playing: false,
    speed: 1,
  });

  const [simPanelOpen, setSimPanelOpen] = useState(true);
  const [scenarios, setScenarios] = useState<SavedScenario[]>([]);
  const [scenariosHydrated, setScenariosHydrated] = useState(false);

  // Modals & Drawers
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [assumptionsOpen, setAssumptionsOpen] = useState(false);

  // Toasts (BR-11: 6s undo without confirm/alert)
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastSeq = useRef(1);

  const pushToast = useCallback(
    (msg: string, type: "info" | "warn" | "ok" = "info", undoFn?: () => void) => {
      const id = toastSeq.current++;
      setToasts((prev) => [...prev, { id, msg, type, undoFn }]);
      const dur = undoFn ? 6000 : 3000;
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, dur);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Hydrate saved scenarios from localStorage on client mount
  useEffect(() => {
    setScenarios(loadScenariosFromStorage(DEFAULT_BASELINE));
    setScenariosHydrated(true);
  }, []);

  // Persist scenarios to localStorage whenever updated after hydration
  useEffect(() => {
    if (!scenariosHydrated) return;
    saveScenariosToStorage(scenarios);
  }, [scenarios, scenariosHydrated]);

  // BR-13: Stop simulation timer when leaving 'sim' tab
  useEffect(() => {
    if (activeModule !== "sim" && sim.playing) {
      setSim((prev) => ({ ...prev, playing: false }));
    }
  }, [activeModule, sim.playing]);

  // BR-09: Simulation interval timer (round(1200 / speed) ms/quarter)
  useEffect(() => {
    if (!sim.playing || activeModule !== "sim") return;
    const ms = Math.round(1200 / sim.speed);
    const id = window.setInterval(() => {
      setSim((prev) => {
        if (prev.qIdx >= 11) {
          return { ...prev, playing: false };
        }
        return { ...prev, qIdx: prev.qIdx + 1 };
      });
    }, ms);
    return () => window.clearInterval(id);
  }, [sim.playing, sim.speed, activeModule]);

  const setModule = useCallback(
    (mod: AdvancedModule) => {
      if (mod !== "sim") {
        setSim((prev) => (prev.playing ? { ...prev, playing: false } : prev));
      }
      const next = new URLSearchParams(searchParams.toString());
      next.set("module", mod);
      router.replace(`/dashboard/nang-cao?${next.toString()}`, {
        scroll: false,
      });
    },
    [router, searchParams]
  );

  const handleTogglePlay = useCallback(() => {
    setSim((prev) => {
      if (prev.playing) return { ...prev, playing: false };
      return { ...prev, playing: true, qIdx: prev.qIdx >= 11 ? 0 : prev.qIdx };
    });
  }, []);

  const handleResetSim = useCallback(() => {
    setSim((prev) => ({
      ...prev,
      tax: 10,
      rate: 0,
      scope: "ALL",
      qIdx: 0,
      playing: false,
    }));
  }, []);

  const handleOpenSaveModal = useCallback(() => {
    const scopeName = getScopeShortName(sim.scope);
    setSaveName(`Giảm thuế ${sim.tax}% - ${scopeName}`);
    setSaveModalOpen(true);
  }, [sim.scope, sim.tax]);

  const handleConfirmSave = useCallback(() => {
    if (scenarios.length >= 3) return;
    const name = saveName.trim() || `Kịch bản ${scenarios.length + 1}`;
    const r = computeSim(sim.tax, sim.rate, sim.scope, baseline);
    const newItem: SavedScenario = {
      id: `sc_${Date.now()}`,
      name,
      tax: sim.tax,
      rate: sim.rate,
      scope: sim.scope,
      totNew: r.totNew,
      totBud: r.totBud,
      totDBud: r.totDBud,
      beIdx: r.beIdx,
      beLabel: r.cumBeLabel,
      avgRoe: r.avgRoe,
    };
    const nextCount = scenarios.length + 1;
    setScenarios((prev) => [...prev, newItem]);
    setSaveModalOpen(false);
    pushToast(`Đã lưu "${name}" (${nextCount}/3)`, "ok");
  }, [scenarios.length, saveName, sim.tax, sim.rate, sim.scope, baseline, pushToast]);

  const handleDeleteScenario = useCallback(
    (idx: number) => {
      setScenarios((prev) => {
        if (idx < 0 || idx >= prev.length) return prev;
        const removed = prev[idx];
        const next = [...prev.slice(0, idx), ...prev.slice(idx + 1)];
        pushToast(`Đã xóa kịch bản "${removed.name}"`, "info", () => {
          setScenarios((cur) => {
            if (cur.length >= 3) return cur;
            const restored = [...cur];
            restored.splice(Math.min(idx, restored.length), 0, removed);
            return restored;
          });
          pushToast(`Đã khôi phục "${removed.name}"`, "ok");
        });
        return next;
      });
    },
    [pushToast]
  );

  const handleDeleteAll = useCallback(() => {
    setScenarios((prev) => {
      if (!prev.length) return prev;
      const backup = [...prev];
      pushToast(`Đã xóa tất cả ${backup.length} kịch bản đã lưu`, "info", () => {
        setScenarios(backup.slice(0, 3));
        pushToast("Đã khôi phục toàn bộ kịch bản", "ok");
      });
      return [];
    });
  }, [pushToast]);

  const handleSeedSamples = useCallback(() => {
    setScenarios(buildSampleScenarios(baseline));
    pushToast("Đã nạp 2 kịch bản mẫu", "ok");
  }, [baseline, pushToast]);

  const handleLoadScenario = useCallback(
    (sc: SavedScenario) => {
      setSim((prev) => ({
        ...prev,
        tax: sc.tax,
        rate: sc.rate,
        scope: sc.scope,
        qIdx: 0,
        playing: false,
      }));
      pushToast(`Đã nạp tham số: "${sc.name}"`, "ok");
      if (activeModule !== "sim") setModule("sim");
    },
    [activeModule, setModule, pushToast]
  );

  const handleRefreshLive = () => {
    void Promise.all([
      refetchDensity(),
      refetchKpis(),
      refetchIndustry(),
      refetchRoe(),
      refetchNewEnt(),
    ]);
    pushToast("Đang đồng bộ lại mốc nền từ API thật...", "info");
  };

  return (
    <div className="space-y-4">
      {/* Top Sub-Navigation & Live Baseline Status Banner */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4FF] px-2.5 py-0.5 text-[11px] font-bold text-[#002C8C]">
                <Layers className="h-3.5 w-3.5" />
                Phân tích nâng cao · PoC BI &amp; Mô phỏng
              </span>

              {baseline.source === "live" ? (
                <span
                  title={`Các mốc nền đã đồng bộ: ${baseline.syncedFields.join(", ")}`}
                  className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mốc nền API thật ({baseline.syncedFields.length} nhóm ·{" "}
                  {baseline.syncedFields.join(", ")})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                  <Database className="h-3.5 w-3.5" />
                  {isSyncing
                    ? "Đang tải mốc nền từ API..."
                    : "Chế độ dự phòng PoC (chưa kết nối API)"}
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-lg font-extrabold text-slate-900">
              Khám phá đa chiều, Mô phỏng chính sách What-if &amp; So sánh kịch bản
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRefreshLive}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
              />
              Đồng bộ API
            </button>
            <button
              type="button"
              onClick={() => setAssumptionsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Giả định mô hình
            </button>
            {activeModule === "sim" && (
              <button
                type="button"
                onClick={() => setSimPanelOpen((o) => !o)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                  simPanelOpen
                    ? "border-[#1D4ED8] bg-[#1D4ED8] text-white hover:bg-[#1E40AF]"
                    : "border-[#1D4ED8] bg-white text-[#1D4ED8] hover:bg-blue-50"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                Tham số
              </button>
            )}
          </div>
        </div>

        {/* 3 Sub-tabs Bar */}
        <div className="mt-3.5 flex flex-wrap gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={() => setModule("bi")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeModule === "bi"
                ? "bg-[#002C8C] text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>04. Khám phá &amp; Kéo thả (BI)</span>
          </button>

          <button
            type="button"
            onClick={() => setModule("sim")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeModule === "sim"
                ? "bg-[#002C8C] text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <Gauge className="h-4 w-4" />
            <span>05. Mô phỏng What-if (12 quý)</span>
          </button>

          <button
            type="button"
            onClick={() => setModule("compare")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
              activeModule === "compare"
                ? "bg-[#002C8C] text-white shadow-sm"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>06. So sánh kịch bản</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-extrabold ${
                activeModule === "compare"
                  ? "bg-white/20 text-white"
                  : "bg-white text-slate-700"
              }`}
            >
              {scenarios.length}/3
            </span>
          </button>
        </div>
      </section>

      {/* Active Sub-tab Content */}
      {activeModule === "bi" && (
        <SelfServiceBiTab
          bi={bi}
          setBi={setBi}
          dataset={biDataset}
          onToast={pushToast}
        />
      )}

      {activeModule === "sim" && (
        <WhatIfSimulatorTab
          sim={sim}
          setSim={setSim}
          baseline={baseline}
          scenarios={scenarios}
          panelOpen={simPanelOpen}
          setPanelOpen={setSimPanelOpen}
          onTogglePlay={handleTogglePlay}
          onResetSim={handleResetSim}
          onOpenSaveModal={handleOpenSaveModal}
          onOpenAssumptions={() => setAssumptionsOpen(true)}
          onLoadScenario={handleLoadScenario}
          onDeleteScenario={handleDeleteScenario}
          onGoCompare={() => setModule("compare")}
        />
      )}

      {activeModule === "compare" && (
        <ScenarioCompareTab
          scenarios={scenarios}
          baseline={baseline}
          onLoadScenario={handleLoadScenario}
          onDeleteScenario={handleDeleteScenario}
          onDeleteAll={handleDeleteAll}
          onSeedSamples={handleSeedSamples}
          onGoSim={() => setModule("sim")}
        />
      )}

      {/* Save Scenario Modal (BR-10: locks at 3/3 with inline quick-delete) */}
      {saveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSaveModalOpen(false);
          }}
        >
          <div className="w-full max-w-[440px] rounded-xl bg-white p-5 shadow-2xl">
            <div className="text-base font-extrabold text-slate-900">
              Lưu kịch bản mô phỏng
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Lưu vào LocalStorage (tối đa 3 kịch bản) để so sánh tại mục 06. So
              sánh kịch bản.
            </p>

            {scenarios.length >= 3 && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                <div className="font-extrabold">
                  Đã đạt giới hạn 3/3 kịch bản đã lưu
                </div>
                <div className="mt-0.5">
                  Xóa bớt ít nhất 1 kịch bản bên dưới để lưu kịch bản mới ngay
                  tại chỗ:
                </div>
                <div className="mt-2 space-y-1.5">
                  {scenarios.map((sc, i) => (
                    <div
                      key={sc.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-red-200 bg-white px-2.5 py-1.5"
                    >
                      <span className="truncate font-bold text-slate-900">
                        {sc.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteScenario(i)}
                        className="shrink-0 rounded border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-bold text-red-600 hover:bg-red-100"
                      >
                        × Xóa
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-3.5">
              <label className="mb-1 block text-xs font-bold text-slate-700">
                Tên kịch bản gợi nhớ
              </label>
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                placeholder="VD: Giảm thuế 5% - Toàn quốc"
                className="h-9 w-full rounded-lg border border-slate-300 px-3 text-xs text-slate-900 outline-none focus:border-[#1D4ED8]"
              />
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSaveModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={scenarios.length >= 3}
                onClick={handleConfirmSave}
                className="rounded-lg bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#1E40AF] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xác nhận lưu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Model Assumptions Drawer (LAG_12 + Option B Hybrid Baseline info) */}
      {assumptionsOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-900/35"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAssumptionsOpen(false);
          }}
        >
          <aside className="flex h-full w-full max-w-[480px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <div className="text-sm font-extrabold text-slate-900">
                  Giả định mô hình (What-if &amp; Dữ liệu lai)
                </div>
                <div className="text-[11.5px] text-slate-500">
                  Phương án B: Neo mốc nền từ API thật + Công thức LAG_12
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAssumptionsOpen(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-xs leading-relaxed text-slate-700">
              <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
                <div className="font-extrabold text-blue-950">
                  1. Nguồn dữ liệu mốc nền hiện đang dùng
                </div>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    Trạng thái:{" "}
                    <b>
                      {baseline.source === "live"
                        ? `Đang đồng bộ từ API testskdn.dkkd.gov.vn (${baseline.syncedFields.join(", ")})`
                        : "Dự phòng PoC tĩnh (khi API không phản hồi)"}
                    </b>
                  </li>
                  <li>
                    Tổng DN đang hoạt động gốc:{" "}
                    <b className="tabular-nums">
                      {fmtInt(baseline.activeEnterprises)} DN
                    </b>
                  </li>
                  <li>
                    DN mới bình quân/quý mốc gốc:{" "}
                    <b className="tabular-nums">
                      {fmtInt(baseline.baseQuarterlyNew)} DN/quý
                    </b>
                  </li>
                  <li>
                    ROE mốc gốc:{" "}
                    <b className="tabular-nums">{fmtDec(baseline.baseRoe)}%</b>
                  </li>
                  <li>
                    Dữ liệu F2 BI: 1.700 dòng (5 năm × 34 tỉnh × 10 ngành dẫn
                    đầu) được cân chỉnh theo trọng số 34 tỉnh &amp; 20 ngành từ
                    API, nội suy phần cắt chéo đa chiều trên trình duyệt.
                  </li>
                </ul>
              </div>

              <div>
                <h4 className="mb-1.5 text-sm font-extrabold text-slate-900">
                  2. Mô hình What-if 12 quý có độ trễ L[q] (BR-08)
                </h4>
                <div className="space-y-1.5 font-mono text-[11px] text-blue-950">
                  <div className="rounded-md bg-slate-100 px-3 py-2">
                    d_T = 10 − T, &nbsp; d_R = −R
                  </div>
                  <div className="rounded-md bg-slate-100 px-3 py-2">
                    LAG_12 = [0.10, 0.25, 0.45, 0.65, 0.80, 0.90, 0.96, 1.00,
                    1.00, 1.00, 1.00, 1.00]
                  </div>
                  <div className="rounded-md bg-slate-100 px-3 py-2">
                    E_sim(q) = E_base(q) × [1 + L[q]·(0.025·d_T + 0.018·d_R)]
                  </div>
                  <div className="rounded-md bg-slate-100 px-3 py-2">
                    Rev_sim(q) = Rev_base(q) × [1 + (-0.014·d_T − 0.004·d_R) +
                    L[q]·(0.026·d_T + 0.012·d_R)]
                  </div>
                  <div className="rounded-md bg-slate-100 px-3 py-2">
                    ΔLab(q) = (E_sim − E_base) × 8.5 &nbsp;|&nbsp; ROE_sim =
                    clamp(ROE_base + L[q]·(0.11·d_T + 0.14·d_R), -20, 40)
                  </div>
                </div>
                <p className="mt-2.5 text-slate-600">
                  Kiểm chứng khi giảm Thuế TNDN <b>10% → 5%</b> (Lãi suất 0%):
                  Q1/2025 nguồn thu tạm giảm <b>-5,70%</b> → đến <b>Q4/2025</b>{" "}
                  đạt <b>hòa vốn quý (+1,45%)</b> → đến <b>Q3/2026</b> đạt{" "}
                  <b>hòa vốn lũy kế</b>.
                </p>
              </div>

              <div>
                <h4 className="mb-1.5 text-sm font-extrabold text-slate-900">
                  3. Quy tắc bản đồ Radar Time-lapse (BR-09)
                </h4>
                <p className="text-slate-600">
                  Sử dụng bản đồ 34 tỉnh/thành sau sắp xếp 2025 (kèm Q.Đ. Hoàng
                  Sa &amp; Trường Sa). Sóng pulse radar tự động bật ở các địa
                  phương có biên độ tác động ngân sách <b>|δ| ≥ 5%</b>. Tốc độ
                  phát: <code>round(1200 / speed)</code> ms/quý (1x / 1.5x /
                  2x).
                </p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Toast Stack with 6-second Undo (BR-11) */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex max-w-[420px] items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-xs font-bold text-white shadow-xl ${
              t.type === "warn"
                ? "bg-amber-700"
                : t.type === "ok"
                  ? "bg-emerald-700"
                  : "bg-slate-900"
            }`}
          >
            <span>{t.msg}</span>
            {t.undoFn && (
              <button
                type="button"
                onClick={() => {
                  dismissToast(t.id);
                  t.undoFn?.();
                }}
                className="shrink-0 rounded-md border border-white/40 bg-white/15 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-white/30"
              >
                Hoàn tác
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
