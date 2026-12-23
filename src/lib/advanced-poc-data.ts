import type {
  DensityMapResponse,
  IndicesResponse,
  IndustryRankingResponse,
  RealtimeKpis,
} from "./types";

export interface ProvinceMeta {
  id: string;
  siteId: number;
  name: string;
  fullName: string;
  reg: "Bắc" | "Trung" | "Nam";
  pop: number;
  w: number;
  new24: number;
  res24: number;
  sens: number;
}

export const SERIES_COLORS = [
  "#1D4ED8",
  "#EA580C",
  "#16A34A",
  "#7C3AED",
  "#BE123C",
];

export const YEARS_ACTUAL = [2021, 2022, 2023, 2024, 2025];

export const QUARTERS_12 = [
  "Q1/2025",
  "Q2/2025",
  "Q3/2025",
  "Q4/2025",
  "Q1/2026",
  "Q2/2026",
  "Q3/2026",
  "Q4/2026",
  "Q1/2027",
  "Q2/2027",
  "Q3/2027",
  "Q4/2027",
];

export const LAG_12 = [
  0.1, 0.25, 0.45, 0.65, 0.8, 0.9, 0.96, 1.0, 1.0, 1.0, 1.0, 1.0,
];

export const PROVINCES: ProvinceMeta[] = [
  { id: "LC", siteId: 116, name: "Lai Châu", fullName: "Tỉnh Lai Châu", reg: "Bắc", pop: 495.47, w: 0.148, new24: 148, res24: 59, sens: 0.8 },
  { id: "DB", siteId: 103, name: "Điện Biên", fullName: "Tỉnh Điện Biên", reg: "Bắc", pop: 656.71, w: 0.16, new24: 160, res24: 60, sens: 0.82 },
  { id: "LCA", siteId: 119, name: "Lào Cai", fullName: "Tỉnh Lào Cai", reg: "Bắc", pop: 1656.59, w: 1.008, new24: 1008, res24: 432, sens: 0.94 },
  { id: "TQ", siteId: 141, name: "Tuyên Quang", fullName: "Tỉnh Tuyên Quang", reg: "Bắc", pop: 1731.65, w: 0.458, new24: 458, res24: 192, sens: 0.86 },
  { id: "CB", siteId: 100, name: "Cao Bằng", fullName: "Tỉnh Cao Bằng", reg: "Bắc", pop: 558.46, w: 0.138, new24: 138, res24: 89, sens: 0.78 },
  { id: "LS", siteId: 118, name: "Lạng Sơn", fullName: "Tỉnh Lạng Sơn", reg: "Bắc", pop: 813.99, w: 1.174, new24: 1174, res24: 242, sens: 0.92 },
  { id: "SL", siteId: 133, name: "Sơn La", fullName: "Tỉnh Sơn La", reg: "Bắc", pop: 1330.58, w: 0.372, new24: 372, res24: 77, sens: 0.81 },
  { id: "PT", siteId: 125, name: "Phú Thọ", fullName: "Tỉnh Phú Thọ", reg: "Bắc", pop: 3663.67, w: 3.12, new24: 3120, res24: 829, sens: 1.02 },
  { id: "TN", siteId: 136, name: "Thái Nguyên", fullName: "Tỉnh Thái Nguyên", reg: "Bắc", pop: 1694.51, w: 1.195, new24: 1195, res24: 497, sens: 0.98 },
  { id: "BN", siteId: 93, name: "Bắc Ninh", fullName: "Tỉnh Bắc Ninh", reg: "Bắc", pop: 3509.19, w: 5.813, new24: 5813, res24: 1735, sens: 1.28 },
  { id: "QN", siteId: 130, name: "Quảng Ninh", fullName: "Tỉnh Quảng Ninh", reg: "Bắc", pop: 1396.52, w: 1.86, new24: 1860, res24: 786, sens: 1.12 },
  { id: "HN", siteId: 83, name: "Hà Nội", fullName: "Thành phố Hà Nội", reg: "Bắc", pop: 8717.63, w: 28.936, new24: 28936, res24: 9848, sens: 1.22 },
  { id: "HP", siteId: 86, name: "Hải Phòng", fullName: "Thành phố Hải Phòng", reg: "Bắc", pop: 4102.75, w: 5.493, new24: 5493, res24: 2143, sens: 1.18 },
  { id: "HY", siteId: 112, name: "Hưng Yên", fullName: "Tỉnh Hưng Yên", reg: "Bắc", pop: 3208.44, w: 3.303, new24: 3303, res24: 701, sens: 1.08 },
  { id: "NB", siteId: 123, name: "Ninh Bình", fullName: "Tỉnh Ninh Bình", reg: "Bắc", pop: 3818.76, w: 3.12, new24: 3120, res24: 1097, sens: 0.96 },
  { id: "TH", siteId: 137, name: "Thanh Hóa", fullName: "Tỉnh Thanh Hóa", reg: "Trung", pop: 3764.24, w: 3.685, new24: 3685, res24: 855, sens: 0.99 },
  { id: "NA", siteId: 122, name: "Nghệ An", fullName: "Tỉnh Nghệ An", reg: "Trung", pop: 3472.29, w: 2.211, new24: 2211, res24: 821, sens: 0.95 },
  { id: "HT", siteId: 108, name: "Hà Tĩnh", fullName: "Tỉnh Hà Tĩnh", reg: "Trung", pop: 1329.83, w: 0.896, new24: 896, res24: 362, sens: 0.91 },
  { id: "QT", siteId: 131, name: "Quảng Trị", fullName: "Tỉnh Quảng Trị", reg: "Trung", pop: 1583.97, w: 0.885, new24: 885, res24: 410, sens: 0.88 },
  { id: "HUE", siteId: 138, name: "TP. Huế", fullName: "Thành phố Huế", reg: "Trung", pop: 1178.55, w: 0.788, new24: 788, res24: 340, sens: 0.96 },
  { id: "DN", siteId: 82, name: "Đà Nẵng", fullName: "Thành phố Đà Nẵng", reg: "Trung", pop: 2819.94, w: 4.545, new24: 4545, res24: 2084, sens: 1.25 },
  { id: "QNG", siteId: 129, name: "Quảng Ngãi", fullName: "Tỉnh Quảng Ngãi", reg: "Trung", pop: 1861.72, w: 0.971, new24: 971, res24: 294, sens: 0.92 },
  { id: "GL", siteId: 106, name: "Gia Lai", fullName: "Tỉnh Gia Lai", reg: "Trung", pop: 3153.35, w: 1.91, new24: 1910, res24: 544, sens: 0.9 },
  { id: "DL", siteId: 101, name: "Đắk Lắk", fullName: "Tỉnh Đắk Lắk", reg: "Trung", pop: 2831.33, w: 1.789, new24: 1789, res24: 547, sens: 0.92 },
  { id: "KH", siteId: 113, name: "Khánh Hòa", fullName: "Tỉnh Khánh Hòa", reg: "Trung", pop: 1881.98, w: 2.31, new24: 2310, res24: 950, sens: 1.14 },
  { id: "LD", siteId: 117, name: "Lâm Đồng", fullName: "Tỉnh Lâm Đồng", reg: "Trung", pop: 3324.37, w: 2.398, new24: 2398, res24: 697, sens: 1.01 },
  { id: "TNI", siteId: 134, name: "Tây Ninh", fullName: "Tỉnh Tây Ninh", reg: "Nam", pop: 2959.02, w: 3.722, new24: 3722, res24: 576, sens: 1.11 },
  { id: "DNI", siteId: 104, name: "Đồng Nai", fullName: "Tỉnh Đồng Nai", reg: "Nam", pop: 4427.75, w: 5.877, new24: 5877, res24: 1454, sens: 1.26 },
  { id: "HCM", siteId: 87, name: "TP.HCM", fullName: "Thành phố Hồ Chí Minh", reg: "Nam", pop: 13608.89, w: 59.166, new24: 59166, res24: 18035, sens: 1.32 },
  { id: "DT", siteId: 105, name: "Đồng Tháp", fullName: "Tỉnh Đồng Tháp", reg: "Nam", pop: 3397.18, w: 1.592, new24: 1592, res24: 325, sens: 0.89 },
  { id: "VL", siteId: 142, name: "Vĩnh Long", fullName: "Tỉnh Vĩnh Long", reg: "Nam", pop: 3367.43, w: 1.642, new24: 1642, res24: 330, sens: 0.87 },
  { id: "AG", siteId: 88, name: "An Giang", fullName: "Tỉnh An Giang", reg: "Nam", pop: 3679.24, w: 2.628, new24: 2628, res24: 666, sens: 0.93 },
  { id: "CT", siteId: 81, name: "Cần Thơ", fullName: "Thành phố Cần Thơ", reg: "Nam", pop: 3207.07, w: 3.093, new24: 3093, res24: 633, sens: 1.09 },
  { id: "CM", siteId: 99, name: "Cà Mau", fullName: "Tỉnh Cà Mau", reg: "Nam", pop: 2140.68, w: 0.911, new24: 911, res24: 288, sens: 0.84 },
];

export const PROVINCE_BY_ID = new Map(PROVINCES.map((p) => [p.id, p]));
export const PROVINCE_BY_SITE_ID = new Map(PROVINCES.map((p) => [p.siteId, p]));
export const TOTAL_PW = PROVINCES.reduce((s, p) => s + p.w, 0);

export const SECTORS_20 = [
  "Nông nghiệp, lâm nghiệp và thủy sản",
  "Khai khoáng",
  "Công nghiệp chế biến, chế tạo",
  "Sản xuất và phân phối điện, khí đốt, nước nóng",
  "Cung cấp nước; quản lý và xử lý rác thải, nước thải",
  "Xây dựng",
  "Bán buôn và bán lẻ; sửa chữa ô tô, mô tô, xe máy",
  "Vận tải kho bãi",
  "Dịch vụ lưu trú và ăn uống",
  "Thông tin và truyền thông",
  "Hoạt động tài chính, ngân hàng và bảo hiểm",
  "Hoạt động kinh doanh bất động sản",
  "Hoạt động chuyên môn, khoa học và công nghệ",
  "Hoạt động hành chính và dịch vụ hỗ trợ",
  "Hoạt động của Đảng, tổ chức chính trị - xã hội",
  "Giáo dục và đào tạo",
  "Y tế và hoạt động trợ giúp xã hội",
  "Nghệ thuật, vui chơi và giải trí",
  "Hoạt động dịch vụ khác",
  "Hoạt động làm thuê các công việc trong hộ gia đình",
];

const RAW_SW = [
  0.045, 0.012, 0.165, 0.018, 0.014, 0.135, 0.245, 0.082, 0.055, 0.062, 0.019,
  0.058, 0.042, 0.028, 0.002, 0.032, 0.016, 0.012, 0.018, 0.004,
];
export const SECTOR_W: Record<string, number> = {};
SECTORS_20.forEach((s, i) => {
  SECTOR_W[s] = RAW_SW[i] || 0.02;
});

const SCALES = ["Siêu nhỏ", "Nhỏ", "Vừa", "Lớn"];
const CAPITALS = ["Nhà nước", "Tư nhân", "Vốn đầu tư nước ngoài"];
const AGES = ["Dưới 1 năm", "Từ 2 đến 5 năm", "Trên 5 năm"];

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function fmtInt(n: number | null | undefined): string {
  return Math.round(Number(n) || 0).toLocaleString("vi-VN");
}

export function fmtDec(n: number | null | undefined, d = 2): string {
  return (Number(n) || 0).toLocaleString("vi-VN", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
}

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

/* =====================================================================
   HYBRID LIVE BASELINE CALIBRATION (Option B)
   Anchors province weights, sector weights, active enterprises, age shares,
   new-enterprise trend & ROE baseline from live testskdn.dkkd.gov.vn APIs,
   with deterministic fallback to PoC reference values.
   ===================================================================== */
export interface LiveBaselineConfig {
  source: "live" | "fallback";
  syncedFields: string[];
  dataYear: number;
  kpiDate?: string;
  provinces: ProvinceMeta[];
  totalProvinceWeight: number;
  sectors: string[];
  sectorWeights: Record<string, number>;
  topSectors: string[];
  annualNewByYear: Record<number, number>;
  activeEnterprises: number;
  baseQuarterlyNew: number;
  baseRoe: number;
  ageThresholds: [number, number]; // cumulative cutoffs for <1y and 2-5y
}

export const DEFAULT_BASELINE: LiveBaselineConfig = {
  source: "fallback",
  syncedFields: [],
  dataYear: 2024,
  provinces: PROVINCES,
  totalProvinceWeight: TOTAL_PW,
  sectors: SECTORS_20,
  sectorWeights: SECTOR_W,
  topSectors: SECTORS_20.slice(0, 10),
  annualNewByYear: {
    2021: 116763,
    2022: 147896,
    2023: 159454,
    2024: 157317,
    2025: 195010,
  },
  activeEnterprises: 1092900,
  baseQuarterlyNew: 48000,
  baseRoe: 5.21,
  ageThresholds: [0.282, 0.439],
};

function extractLatestNationalSeries(
  resp: IndicesResponse | undefined
): Record<number, number> {
  const result: Record<number, number> = {};
  if (!resp) return result;
  const block = resp.localVsNational;
  const targetSeries =
    block?.benchmark ??
    block?.series?.find((s) =>
      s.label.toLowerCase().includes("cả nước")
    ) ??
    block?.series?.[0];
  if (!targetSeries?.points) return result;
  targetSeries.points.forEach((pt) => {
    const yr = Number(String(pt.period).slice(0, 4));
    if (yr >= 2021 && yr <= 2025 && pt.value !== null && !Number.isNaN(pt.value)) {
      result[yr] = pt.value;
    }
  });
  return result;
}

export function buildLiveBaseline(input: {
  densityMap?: DensityMapResponse;
  realtimeKpis?: RealtimeKpis;
  industryRanking?: IndustryRankingResponse;
  roeIndices?: IndicesResponse;
  newEntIndices?: IndicesResponse;
  dataYear?: number;
}): LiveBaselineConfig {
  const syncedFields: string[] = [];

  // 1. Calibrate 34 provinces from live densityMap
  let provinces = PROVINCES;
  if (input.densityMap?.provinces?.length) {
    const bySite = new Map(
      input.densityMap.provinces.map((p) => [p.siteId, p])
    );
    let matchedCount = 0;
    provinces = PROVINCES.map((p) => {
      const live = bySite.get(p.siteId);
      if (!live) return p;
      const liveNew = live.metrics?.new?.count ?? null;
      const liveRes = live.metrics?.resumed?.count ?? null;
      const livePop = live.population > 0 ? live.population / 1000 : p.pop;
      if (liveNew !== null && liveNew > 0) {
        matchedCount++;
        return {
          ...p,
          pop: Number(livePop.toFixed(2)),
          new24: Math.round(liveNew),
          res24: liveRes !== null ? Math.round(liveRes) : p.res24,
          w: Number((liveNew / 1000).toFixed(3)),
        };
      }
      return p;
    });
    if (matchedCount >= 10) {
      syncedFields.push(`34 tỉnh (${input.densityMap.year})`);
    } else {
      provinces = PROVINCES;
    }
  }
  const totalProvinceWeight =
    provinces.reduce((s, p) => s + p.w, 0) || TOTAL_PW;

  // 2. Calibrate sector weights & top 10 sectors from live industryRanking
  let sectorWeights: Record<string, number> = { ...SECTOR_W };
  let sectors = [...SECTORS_20];
  let topSectors = SECTORS_20.slice(0, 10);
  if (input.industryRanking?.items?.length) {
    const valid = input.industryRanking.items.filter(
      (it) => it.industryName && it.value > 0
    );
    const sumVal = valid.reduce((s, it) => s + it.value, 0);
    if (valid.length >= 5 && sumVal > 0) {
      const liveWeights: Record<string, number> = {};
      valid.forEach((it) => {
        liveWeights[it.industryName] = Math.max(0.002, it.value / sumVal);
      });
      sectorWeights = { ...SECTOR_W, ...liveWeights };
      const sorted = [...valid].sort((a, b) => b.value - a.value);
      sectors = sorted.map((it) => it.industryName);
      topSectors = sorted.slice(0, 10).map((it) => it.industryName);
      syncedFields.push(`${valid.length} ngành VSIC`);
    }
  }

  // 3. Calibrate active enterprises & age buckets from realtimeKpis
  let activeEnterprises = DEFAULT_BASELINE.activeEnterprises;
  let ageThresholds = DEFAULT_BASELINE.ageThresholds;
  let kpiDate: string | undefined;
  if (input.realtimeKpis && input.realtimeKpis.numberActive > 0) {
    activeEnterprises = Math.round(input.realtimeKpis.numberActive);
    kpiDate = input.realtimeKpis.date;
    const buckets = input.realtimeKpis.activeAgeBuckets ?? [];
    if (buckets.length >= 2) {
      const p0 = clamp((buckets[0]?.percent ?? 28.2) / 100, 0.05, 0.8);
      const p1 = clamp((buckets[1]?.percent ?? 15.7) / 100, 0.05, 0.85 - p0);
      ageThresholds = [p0, clamp(p0 + p1, p0 + 0.05, 0.95)];
    }
    syncedFields.push("DN đang hoạt động");
  }

  // 4. Calibrate annual national new enterprise series
  const annualNewByYear: Record<number, number> = {
    ...DEFAULT_BASELINE.annualNewByYear,
  };
  const liveNewSeries = extractLatestNationalSeries(input.newEntIndices);
  const liveNewYears = Object.keys(liveNewSeries).map(Number);
  if (liveNewYears.length > 0) {
    liveNewYears.forEach((yr) => {
      if (liveNewSeries[yr] > 0) annualNewByYear[yr] = Math.round(liveNewSeries[yr]);
    });
    syncedFields.push("Chuỗi DN mới");
  } else if (input.densityMap?.national?.metrics?.new?.count) {
    const dmYr = input.densityMap.year;
    if (dmYr >= 2021 && dmYr <= 2025) {
      annualNewByYear[dmYr] = Math.round(
        input.densityMap.national.metrics.new.count
      );
    }
  }

  const latestNewCount =
    annualNewByYear[2025] || annualNewByYear[2024] || 195010;
  const baseQuarterlyNew = Math.max(10000, Math.round(latestNewCount / 4));

  // 5. Calibrate ROE baseline from live financialIndices
  let baseRoe = DEFAULT_BASELINE.baseRoe;
  const liveRoeSeries = extractLatestNationalSeries(input.roeIndices);
  const roeYears = Object.keys(liveRoeSeries)
    .map(Number)
    .sort((a, b) => b - a);
  if (roeYears.length > 0) {
    baseRoe = Number(clamp(liveRoeSeries[roeYears[0]], -15, 35).toFixed(2));
    syncedFields.push(`ROE (${roeYears[0]})`);
  }

  return {
    source: syncedFields.length > 0 ? "live" : "fallback",
    syncedFields,
    dataYear: input.densityMap?.year ?? input.dataYear ?? 2024,
    kpiDate,
    provinces,
    totalProvinceWeight,
    sectors,
    sectorWeights,
    topSectors,
    annualNewByYear,
    activeEnterprises,
    baseQuarterlyNew,
    baseRoe,
    ageThresholds,
  };
}

/* =====================================================================
   F2: SELF-SERVICE BI DEFINITIONS & 1,700-ROW FLAT DATASET
   ===================================================================== */
export type BiDimId =
  | "nam"
  | "tinh"
  | "nganh"
  | "quy_mo"
  | "nguon_von"
  | "tuoi_doi";

export type BiMeaId =
  | "ec_new"
  | "ec_resumed"
  | "ec_active"
  | "g_rev"
  | "g_pretax"
  | "p_roe"
  | "e_roa"
  | "t_cit"
  | "tr_exp"
  | "l_total"
  | "ec_ins_debt";

export type BiChartType =
  | "auto"
  | "hbar"
  | "vbar"
  | "line"
  | "map"
  | "pie"
  | "pivot";

export interface BiDimDef {
  id: BiDimId;
  label: string;
}

export interface BiMeaDef {
  id: BiMeaId;
  label: string;
  unit: string;
  agg: "SUM" | "AVG" | "SNAPSHOT";
  badge: string;
}

export const BI_DIMS: BiDimDef[] = [
  { id: "nam", label: "Kỳ báo cáo (Năm)" },
  { id: "tinh", label: "Tỉnh / Thành phố" },
  { id: "nganh", label: "Ngành kinh tế cấp 1" },
  { id: "quy_mo", label: "Quy mô vốn" },
  { id: "nguon_von", label: "Nguồn vốn" },
  { id: "tuoi_doi", label: "Tuổi đời DN" },
];

export const BI_MEAS: BiMeaDef[] = [
  { id: "ec_new", label: "Số lượng DN thành lập mới", unit: "doanh nghiệp", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "ec_resumed", label: "Số lượng DN quay trở lại hoạt động", unit: "doanh nghiệp", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "ec_active", label: "Số lượng DN đang hoạt động", unit: "doanh nghiệp", agg: "SNAPSHOT", badge: "Cuối kỳ: LAST" },
  { id: "g_rev", label: "Doanh thu", unit: "triệu đồng", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "g_pretax", label: "Lợi nhuận trước thuế", unit: "triệu đồng", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "p_roe", label: "Tỷ suất sinh lời VCSH (ROE)", unit: "%", agg: "AVG", badge: "Trung bình: AVG" },
  { id: "e_roa", label: "Tỷ suất sinh lời tài sản (ROA)", unit: "%", agg: "AVG", badge: "Trung bình: AVG" },
  { id: "t_cit", label: "Tổng thuế TNDN phải nộp", unit: "triệu đồng", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "tr_exp", label: "Giá trị xuất khẩu", unit: "triệu USD", agg: "SUM", badge: "Tổng hợp: SUM" },
  { id: "l_total", label: "Số lượng lao động hiện có", unit: "người", agg: "SNAPSHOT", badge: "Cuối kỳ: LAST" },
  { id: "ec_ins_debt", label: "Tỷ lệ DN nợ BHXH", unit: "%", agg: "AVG", badge: "Trung bình: AVG" },
];

export interface BiRow {
  nam: string;
  tinh: string;
  tinh_id: string;
  nganh: string;
  quy_mo: string;
  nguon_von: string;
  tuoi_doi: string;
  ec_new: number;
  ec_resumed: number;
  ec_active: number;
  g_rev: number;
  g_pretax: number;
  p_roe: number;
  e_roa: number;
  t_cit: number;
  tr_exp: number;
  l_total: number;
  ec_ins_debt: number;
}

export function buildBiDataset(
  baseline: LiveBaselineConfig = DEFAULT_BASELINE
): BiRow[] {
  const rows: BiRow[] = [];
  const base2025 = baseline.annualNewByYear[2025] || 195010;
  const topSum =
    baseline.topSectors.reduce(
      (s, sec) => s + (baseline.sectorWeights[sec] || 0.05),
      0
    ) || 0.89;
  const roeScale = baseline.baseRoe / 5.21;
  const [ageCut1, ageCut2] = baseline.ageThresholds;

  YEARS_ACTUAL.forEach((yr, yi) => {
    const yrNew = baseline.annualNewByYear[yr] || base2025 * (0.6 + yi * 0.1);
    const yg = yrNew / base2025;
    baseline.provinces.forEach((p) => {
      const ps = p.w / baseline.totalProvinceWeight;
      baseline.topSectors.forEach((sec, si) => {
        const ss = (baseline.sectorWeights[sec] || 0.06) / topSum;
        const h = hash(`${yr}_${p.id}_${si}`);
        const hAge = hash(`${p.id}_${si}_${yr}_age`);
        rows.push({
          nam: String(yr),
          tinh: p.name,
          tinh_id: p.id,
          nganh: sec,
          quy_mo:
            h < 0.64
              ? SCALES[0]
              : h < 0.92
                ? SCALES[1]
                : h < 0.97
                  ? SCALES[2]
                  : SCALES[3],
          nguon_von:
            hash(`${p.id}_${si}_nv`) < 0.04
              ? CAPITALS[0]
              : h < 0.95
                ? CAPITALS[1]
                : CAPITALS[2],
          tuoi_doi:
            hAge < ageCut1 ? AGES[0] : hAge < ageCut2 ? AGES[1] : AGES[2],
          ec_new: Math.max(
            2,
            Math.round(yrNew * ps * ss * (0.9 + h * 0.2))
          ),
          ec_resumed: Math.max(
            1,
            Math.round(74600 * ps * ss * yg * (0.9 + h * 0.2))
          ),
          ec_active: Math.max(
            15,
            Math.round(
              baseline.activeEnterprises * ps * ss * (0.78 + yi * 0.055)
            )
          ),
          g_rev: Math.max(120, Math.round(38940000 * ps * ss * yg)),
          g_pretax: Math.max(10, Math.round(1772000 * ps * ss * yg)),
          p_roe: Number(
            (
              (2.4 +
                Math.min(3.5, p.w * 0.14) +
                si * 0.18 +
                yi * 0.28 +
                (h - 0.45) * 1.6) *
              clamp(roeScale, 0.4, 2.5)
            ).toFixed(2)
          ),
          e_roa: Number(
            (
              (1.2 +
                Math.min(1.6, p.w * 0.06) +
                si * 0.09 +
                yi * 0.12 +
                (h - 0.45) * 0.7) *
              clamp(roeScale, 0.4, 2.5)
            ).toFixed(2)
          ),
          t_cit: Math.max(50, Math.round(318400000 * ps * ss * yg)),
          tr_exp: Math.max(2, Math.round(438200 * ps * ss * yg)),
          l_total: Math.max(
            40,
            Math.round(16420000 * ps * ss * (0.86 + yi * 0.035))
          ),
          ec_ins_debt: Number(
            Math.max(
              2.0,
              7.6 - Math.min(1.6, p.w * 0.05) - yi * 0.3 + (h - 0.5) * 1.5
            ).toFixed(2)
          ),
        });
      });
    });
  });
  return rows;
}

export const BI_DATA: BiRow[] = buildBiDataset(DEFAULT_BASELINE);

export interface BiState {
  x: BiDimId | null;
  y: BiMeaId | null;
  group: BiDimId | null;
  year: string;
  chartType: BiChartType;
  drillSector: string | null;
}

export interface BiResultItem {
  key: string;
  total: number;
  gVals: Record<string, number>;
}

export interface BiComputeResult {
  dimX: BiDimId;
  mea: BiMeaDef;
  grp: BiDimId | null;
  items: BiResultItem[];
  groups: string[];
  finalType: Exclude<BiChartType, "auto">;
}

export function computeBI(
  b: BiState,
  dataset: BiRow[] = BI_DATA
): BiComputeResult | null {
  const dimX: BiDimId | null = b.drillSector ? "tinh" : b.x;
  const mea = BI_MEAS.find((m) => m.id === b.y);
  if (!dimX || !mea) return null;

  let rows = dataset;
  if (dimX !== "nam" && b.year !== "ALL") {
    rows = rows.filter((r) => r.nam === b.year);
  }
  if (b.drillSector) {
    rows = rows.filter((r) => r.nganh === b.drillSector);
  }
  const grp: BiDimId | null =
    b.group && b.group !== dimX && !b.drillSector ? b.group : null;

  const mapX = new Map<
    string,
    Map<string, { s: number; c: number; last: number; lastYr: number }>
  >();

  rows.forEach((r) => {
    const xk = r[dimX];
    const gk = grp ? r[grp] : "__ALL__";
    if (!mapX.has(xk)) mapX.set(xk, new Map());
    const gm = mapX.get(xk)!;
    if (!gm.has(gk)) gm.set(gk, { s: 0, c: 0, last: 0, lastYr: -1 });
    const cell = gm.get(gk)!;
    const val = r[mea.id];
    cell.s += val;
    cell.c += 1;
    const yrNum = Number(r.nam);
    if (yrNum >= cell.lastYr) {
      cell.lastYr = yrNum;
      cell.last += val;
    }
  });

  const resCell = (c: { s: number; c: number; last: number } | undefined) => {
    if (!c || !c.c) return 0;
    if (mea.agg === "AVG") return Number((c.s / c.c).toFixed(2));
    if (mea.agg === "SNAPSHOT" && dimX !== "nam" && b.year === "ALL") {
      return Math.round(c.last / 5);
    }
    return Math.round(c.s);
  };

  const items: BiResultItem[] = [];
  mapX.forEach((gm, xk) => {
    let ts = 0;
    let tc = 0;
    const gv: Record<string, number> = {};
    gm.forEach((c, gk) => {
      ts += c.s;
      tc += c.c;
      gv[gk] = resCell(c);
    });
    const total =
      mea.agg === "AVG"
        ? Number((ts / Math.max(tc, 1)).toFixed(2))
        : mea.agg === "SNAPSHOT" && dimX !== "nam" && b.year === "ALL"
          ? Object.values(gv).reduce((acc, v) => acc + v, 0)
          : Math.round(ts);
    items.push({ key: xk, total, gVals: gv });
  });

  if (dimX === "nam") items.sort((a, z) => a.key.localeCompare(z.key));
  else items.sort((a, z) => z.total - a.total);

  let groups: string[] = ["__ALL__"];
  if (grp) {
    const gt = new Map<string, number>();
    rows.forEach((r) => gt.set(r[grp], (gt.get(r[grp]) || 0) + r[mea.id]));
    const sg = [...gt.entries()].sort((a, z) => z[1] - a[1]).map((e) => e[0]);
    if (sg.length > 5) {
      const top = sg.slice(0, 4);
      groups = [...top, "Khác"];
      items.forEach((it) => {
        let os = 0;
        let oc = 0;
        Object.entries(it.gVals).forEach(([k, v]) => {
          if (!top.includes(k)) {
            os += v;
            oc++;
            delete it.gVals[k];
          }
        });
        it.gVals["Khác"] =
          mea.agg === "AVG" && oc ? Number((os / oc).toFixed(2)) : Math.round(os);
      });
    } else {
      groups = sg;
    }
  }

  let auto: Exclude<BiChartType, "auto"> = "vbar";
  if (dimX === "nam") auto = "line";
  else if (dimX === "nganh") auto = "hbar";
  else if (dimX === "tinh" && !grp) auto = "map";
  else if (
    ["tuoi_doi", "quy_mo", "nguon_von"].includes(dimX) &&
    !grp &&
    mea.agg !== "AVG" &&
    items.length <= 6
  ) {
    auto = "pie";
  }

  const finalType: Exclude<BiChartType, "auto"> =
    b.chartType === "auto"
      ? auto
      : (b.chartType === "map" && dimX !== "tinh") ||
          (b.chartType === "line" && dimX !== "nam") ||
          (b.chartType === "pie" &&
            (mea.agg === "AVG" || items.some((it) => it.total < 0)))
        ? auto
        : b.chartType;

  return { dimX, mea, grp, items, groups, finalType };
}

/* =====================================================================
   F3 & F4: WHAT-IF SIMULATION ENGINE (LAG_12) & SCENARIO STORAGE
   ===================================================================== */
export interface SimQuarterPoint {
  i: number;
  label: string;
  L: number;
  bBud: number;
  sBud: number;
  dBud: number;
  budPct: number;
  bNew: number;
  sNew: number;
  dNew: number;
  newPct: number;
  bAct: number;
  sAct: number;
  dAct: number;
  bRoe: number;
  sRoe: number;
  dRoe: number;
  dLab: number;
}

export interface SimResult {
  qs: SimQuarterPoint[];
  beIdx: number;
  cumBeIdx: number;
  beLabel: string;
  cumBeLabel: string;
  totBud: number;
  totBaseBud: number;
  totDBud: number;
  totNew: number;
  totBaseNew: number;
  totDNew: number;
  totDLab: number;
  avgRoe: number;
  avgBaseRoe: number;
}

export function computeSim(
  tax: number,
  rate: number,
  scope: string,
  baseline: LiveBaselineConfig = DEFAULT_BASELINE
): SimResult {
  const dT = 10 - tax;
  const dR = -rate;
  const prov = baseline.provinces.find((p) => p.id === scope);
  const sh =
    scope === "ALL"
      ? 1
      : prov
        ? prov.w / baseline.totalProvinceWeight
        : baseline.sectorWeights[scope] || 0.1;

  let hadDeficit = false;
  let beIdx = -1;
  let cumBeIdx = -1;
  let cumBaseBud = 0;
  let cumSimBud = 0;

  const qs: SimQuarterPoint[] = QUARTERS_12.map((label, i) => {
    const L = LAG_12[i];
    const bBud = Math.round((40000 + i * 900) * sh);
    const bNew = Math.round((baseline.baseQuarterlyNew + i * 1000) * sh);
    const bAct = Math.round((baseline.activeEnterprises + i * 15900) * sh);
    const bRoe = Number((baseline.baseRoe + i * 0.08).toFixed(2));

    const newFrac = L * (0.025 * dT + 0.018 * dR);
    const budFrac = -0.014 * dT - 0.004 * dR + L * (0.026 * dT + 0.012 * dR);

    const sNew = Math.max(0, Math.round(bNew * (1 + newFrac)));
    const sBud = Math.max(0, Math.round(bBud * (1 + budFrac)));
    const sAct = Math.max(0, Math.round(bAct + (sNew - bNew) * 0.45));
    const sRoe = Number(
      clamp(bRoe + L * (0.11 * dT + 0.14 * dR), -20, 40).toFixed(2)
    );
    const dLab = Math.round((sNew - bNew) * 8.5);

    cumBaseBud += bBud;
    cumSimBud += sBud;
    if (sBud < bBud) hadDeficit = true;
    if (hadDeficit && beIdx < 0 && i >= 1 && sBud >= bBud) beIdx = i;
    if (hadDeficit && cumBeIdx < 0 && cumSimBud >= cumBaseBud) cumBeIdx = i;

    return {
      i,
      label,
      L,
      bBud,
      sBud,
      dBud: sBud - bBud,
      budPct: budFrac * 100,
      bNew,
      sNew,
      dNew: sNew - bNew,
      newPct: newFrac * 100,
      bAct,
      sAct,
      dAct: sAct - bAct,
      bRoe,
      sRoe,
      dRoe: Number((sRoe - bRoe).toFixed(2)),
      dLab,
    };
  });

  const totBud = qs.reduce((s, q) => s + q.sBud, 0);
  const totBaseBud = qs.reduce((s, q) => s + q.bBud, 0);
  const totNew = qs.reduce((s, q) => s + q.sNew, 0);
  const totBaseNew = qs.reduce((s, q) => s + q.bNew, 0);
  const totDLab = qs.reduce((s, q) => s + q.dLab, 0);
  const avgRoe = Number((qs.reduce((s, q) => s + q.sRoe, 0) / qs.length).toFixed(2));
  const avgBaseRoe = Number(
    (qs.reduce((s, q) => s + q.bRoe, 0) / qs.length).toFixed(2)
  );
  const beLabel = !hadDeficit
    ? "Không hụt thu"
    : beIdx >= 0
      ? QUARTERS_12[beIdx]
      : "Chưa hòa vốn (12Q)";
  const cumBeLabel = !hadDeficit
    ? "Không hụt thu"
    : cumBeIdx >= 0
      ? QUARTERS_12[cumBeIdx]
      : "Chưa hòa vốn (12Q)";

  return {
    qs,
    beIdx,
    cumBeIdx,
    beLabel,
    cumBeLabel,
    totBud,
    totBaseBud,
    totDBud: totBud - totBaseBud,
    totNew,
    totBaseNew,
    totDNew: totNew - totBaseNew,
    totDLab,
    avgRoe,
    avgBaseRoe,
  };
}

export interface SavedScenario {
  id: string;
  name: string;
  tax: number;
  rate: number;
  scope: string;
  totNew: number;
  totBud: number;
  totDBud: number;
  beIdx: number;
  beLabel: string;
  avgRoe: number;
}

export const LS_SCENARIOS_KEY = "aped_saved_scenarios_v1";

export function buildSampleScenarios(
  baseline: LiveBaselineConfig = DEFAULT_BASELINE
): SavedScenario[] {
  const s1 = computeSim(5, 0, "ALL", baseline);
  const s2 = computeSim(7, -2, "ALL", baseline);
  return [
    {
      id: "sc_a",
      name: "Giảm thuế TNDN về 5%",
      tax: 5,
      rate: 0,
      scope: "ALL",
      totNew: s1.totNew,
      totBud: s1.totBud,
      totDBud: s1.totDBud,
      beIdx: s1.beIdx,
      beLabel: s1.cumBeLabel,
      avgRoe: s1.avgRoe,
    },
    {
      id: "sc_b",
      name: "Gói kép Thuế 7% + Lãi suất -2%",
      tax: 7,
      rate: -2,
      scope: "ALL",
      totNew: s2.totNew,
      totBud: s2.totBud,
      totDBud: s2.totDBud,
      beIdx: s2.beIdx,
      beLabel: s2.cumBeLabel,
      avgRoe: s2.avgRoe,
    },
  ];
}

export function loadScenariosFromStorage(
  baseline: LiveBaselineConfig = DEFAULT_BASELINE
): SavedScenario[] {
  if (typeof window === "undefined") return buildSampleScenarios(baseline);
  try {
    const raw = window.localStorage.getItem(LS_SCENARIOS_KEY);
    if (raw !== null) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.slice(0, 3);
    }
  } catch {
    // ignore storage errors
  }
  const seeded = buildSampleScenarios(baseline);
  try {
    window.localStorage.setItem(LS_SCENARIOS_KEY, JSON.stringify(seeded));
  } catch {
    // ignore
  }
  return seeded;
}

export function saveScenariosToStorage(scenarios: SavedScenario[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LS_SCENARIOS_KEY,
      JSON.stringify(scenarios.slice(0, 3))
    );
  } catch {
    // ignore
  }
}

export function getScopeDisplayName(scope: string): string {
  if (scope === "ALL") return "Toàn quốc";
  const prov = PROVINCE_BY_ID.get(scope);
  if (prov) return prov.fullName;
  return scope;
}

export function getScopeShortName(scope: string): string {
  if (scope === "ALL") return "Toàn quốc";
  const prov = PROVINCE_BY_ID.get(scope);
  if (prov) return prov.name;
  return scope;
}
