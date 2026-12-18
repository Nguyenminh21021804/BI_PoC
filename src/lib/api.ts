import type {
  DashboardVisibilitySettings,
  DensityMapResponse,
  EnterpriseRankingResponse,
  GrowthStreakResponse,
  IndicesResponse,
  IndustryRankingResponse,
  LatestDataYears,
  MethodologyItem,
  OptionItem,
  OverviewPanelResponse,
  RealtimeKpis,
} from "./types";

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${url}`);
  }
  return res.json();
}

export async function getLatestDataYear(): Promise<LatestDataYears> {
  const json = await fetchJson<{ data: LatestDataYears }>(
    "/api/business-reports/latest-data-year"
  );
  return json.data;
}

export async function getProvincesList(): Promise<OptionItem[]> {
  const json = await fetchJson<{ data: OptionItem[] }>(
    "/api/business-reports/provinces-list"
  );
  return json.data ?? [];
}

export async function getBusinessLinesL1(): Promise<OptionItem[]> {
  const json = await fetchJson<{ data: OptionItem[] }>(
    "/api/business-reports/business-lines-l1"
  );
  return json.data ?? [];
}

export async function getRealtimeKpis(): Promise<RealtimeKpis> {
  const json = await fetchJson<{ data: RealtimeKpis }>(
    "/api/business-reports/realtime-kpis"
  );
  return json.data;
}

export async function getOverviewPanel(params: {
  year: number;
  province?: string;
  businessLine?: string;
  period?: string;
}): Promise<OverviewPanelResponse> {
  const sp = new URLSearchParams({
    year: String(params.year),
    period: params.period ?? "year",
    ...(params.province ? { province: params.province } : {}),
    ...(params.businessLine ? { businessLine: params.businessLine } : {}),
  });
  return fetchJson<OverviewPanelResponse>(
    `/api/business-reports/overview-panel?${sp.toString()}`
  );
}

export async function getIndustryRanking(params: {
  year: number;
  indicator: string;
  province?: string;
}): Promise<IndustryRankingResponse> {
  const sp = new URLSearchParams({
    year: String(params.year),
    indicator: params.indicator,
    ...(params.province ? { province: params.province } : {}),
  });
  const json = await fetchJson<{ data: IndustryRankingResponse }>(
    `/api/business-reports/industry-ranking?${sp.toString()}`
  );
  return json.data;
}

export async function getDensityMap(year: number): Promise<DensityMapResponse> {
  const json = await fetchJson<{ data: DensityMapResponse }>(
    `/api/business-reports/density-map?year=${year}`
  );
  return json.data;
}

export async function getFinancialPanel(params: {
  year: number;
  province?: string;
  period?: string;
}): Promise<OverviewPanelResponse> {
  const sp = new URLSearchParams({
    year: String(params.year),
    period: params.period ?? "year",
    ...(params.province ? { province: params.province } : {}),
  });
  return fetchJson<OverviewPanelResponse>(
    `/api/business-reports/financial-panel?${sp.toString()}`
  );
}

export async function getFinancialIndices(params: {
  group: string;
  indicator?: string;
  fromYear: number;
  toYear: number;
  province?: string;
  businessLine?: string;
  capitalSource?: string;
  scale?: string;
}): Promise<IndicesResponse> {
  const sp = new URLSearchParams({
    group: params.group,
    fromYear: String(params.fromYear),
    toYear: String(params.toYear),
    ...(params.indicator ? { indicator: params.indicator } : {}),
    ...(params.province ? { province: params.province } : {}),
    ...(params.businessLine ? { businessLine: params.businessLine } : {}),
    ...(params.capitalSource ? { capitalSource: params.capitalSource } : {}),
    ...(params.scale ? { scale: params.scale } : {}),
  });
  const json = await fetchJson<{ data: IndicesResponse }>(
    `/api/business-reports/financial-indices?${sp.toString()}`
  );
  return json.data;
}

export async function getNonFinancialIndices(params: {
  group?: string;
  indicator?: string;
  fromYear: number;
  toYear: number;
  granularity?: string;
  province?: string;
  businessLine?: string;
  capitalSource?: string;
  scale?: string;
}): Promise<IndicesResponse> {
  const sp = new URLSearchParams({
    fromYear: String(params.fromYear),
    toYear: String(params.toYear),
    granularity: params.granularity ?? "year",
    ...(params.group ? { group: params.group } : {}),
    ...(params.indicator ? { indicator: params.indicator } : {}),
    ...(params.province ? { province: params.province } : {}),
    ...(params.businessLine ? { businessLine: params.businessLine } : {}),
    ...(params.capitalSource ? { capitalSource: params.capitalSource } : {}),
    ...(params.scale ? { scale: params.scale } : {}),
  });
  const json = await fetchJson<{ data: IndicesResponse }>(
    `/api/business-reports/non-financial-indices?${sp.toString()}`
  );
  return json.data;
}

export async function getEnterpriseRanking(params: {
  group: string;
  indicator?: string;
  fromYear: number;
  toYear: number;
  province?: string;
  businessLine?: string;
  capitalSource?: string;
  scale?: string;
}): Promise<EnterpriseRankingResponse> {
  const sp = new URLSearchParams({
    group: params.group,
    fromYear: String(params.fromYear),
    toYear: String(params.toYear),
    ...(params.indicator ? { indicator: params.indicator } : {}),
    ...(params.province ? { province: params.province } : {}),
    ...(params.businessLine ? { businessLine: params.businessLine } : {}),
    ...(params.capitalSource ? { capitalSource: params.capitalSource } : {}),
    ...(params.scale ? { scale: params.scale } : {}),
  });
  const json = await fetchJson<{ data: EnterpriseRankingResponse }>(
    `/api/business-reports/enterprise-ranking?${sp.toString()}`
  );
  return json.data;
}

export async function getGrowthStreak(params: {
  group: string;
  indicator: string;
  fromYear: number;
  toYear: number;
  province?: string;
  businessLine?: string;
  capitalSource?: string;
  scale?: string;
}): Promise<GrowthStreakResponse | null> {
  const sp = new URLSearchParams({
    group: params.group,
    indicator: params.indicator,
    fromYear: String(params.fromYear),
    toYear: String(params.toYear),
    ...(params.province ? { province: params.province } : {}),
    ...(params.businessLine ? { businessLine: params.businessLine } : {}),
    ...(params.capitalSource ? { capitalSource: params.capitalSource } : {}),
    ...(params.scale ? { scale: params.scale } : {}),
  });
  const json = await fetchJson<{ data: GrowthStreakResponse | null }>(
    `/api/business-reports/growth-streak?${sp.toString()}`
  );
  return json.data;
}

export async function getMethodology(): Promise<MethodologyItem[]> {
  const json = await fetchJson<{ data: { items: MethodologyItem[] } }>(
    "/api/business-reports/methodology"
  );
  return json.data?.items ?? [];
}

export async function getVisibilitySettings(): Promise<DashboardVisibilitySettings> {
  const json = await fetchJson<{ settings: DashboardVisibilitySettings }>(
    "/api/dashboard/visibility"
  );
  return json.settings;
}
