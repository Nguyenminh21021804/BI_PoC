export type ReportTab =
  | "tong-quan"
  | "tai-chinh"
  | "phi-tai-chinh"
  | "phuong-phap-luan";

export interface OptionItem {
  value: string;
  label: string;
}

export interface LatestDataYears {
  year: number | null;
  radarYear: number | null;
  availableYears: number[];
}

export interface RealtimeKpis {
  date: string;
  numberNew: number;
  capitalNew: number;
  numberActive: number;
  activeAgeBuckets: Array<{
    label: string;
    count: number;
    percent: number;
  }>;
  numberResumed: number;
  householdConvertedRatio: number;
}

export interface RadarIndicatorPoint {
  metric: string;
  value: number;
  fullMark: number;
  unit: string;
  secondaryValue?: number;
  previousValue?: number;
  secondaryUnit?: string;
}

export interface RadarPanelBlock {
  data: {
    indicators: RadarIndicatorPoint[];
    comparisonData: RadarIndicatorPoint[];
    label: string;
    comparisonLabel: string;
    periodLabel: string;
    valueScopeLabel?: string;
    dataNotes?: Array<{ name: string; reason: string; visibility: string }>;
  };
  meta?: Record<string, unknown>;
}

export interface OverviewPanelResponse {
  overview: RadarPanelBlock;
  growth: RadarPanelBlock;
}

export interface TimeSeriesPoint {
  period: string;
  value: number | null;
  growthRate: number | null;
}

export interface TimeSeriesSeries {
  key: string;
  label: string;
  points: TimeSeriesPoint[];
  cagr?: number | null;
}

export interface TimeSeriesBlock {
  metricName: string;
  unit: string;
  formula?: string;
  periods: string[];
  series: TimeSeriesSeries[];
  benchmark?: TimeSeriesSeries;
}

export interface IndicatorMeta {
  id: string;
  name: string;
  isPlaceholder?: boolean;
}

export interface IndicesResponse {
  groupId: string;
  groupName: string;
  indicatorId: string;
  indicatorName: string;
  unit: string;
  isPlaceholder?: boolean;
  placeholderReason?: string;
  cagr?: number | null;
  indicators: IndicatorMeta[];
  localVsNational?: TimeSeriesBlock;
  byProvince?: TimeSeriesBlock;
  byCapitalSource?: TimeSeriesBlock;
  byScale?: TimeSeriesBlock;
}

export interface IndustryRankingItem {
  industryCode: string;
  industryName: string;
  value: number;
  growthPercent: number | null;
}

export interface IndustryRankingResponse {
  indicator: string;
  indicatorName: string;
  periodLabel: string;
  periodYear: number;
  unit: string;
  items: IndustryRankingItem[];
}

export interface DensityMetricValue {
  count: number | null;
  density: number | null;
}

export interface DensityMapProvince {
  siteId: number;
  population: number;
  metrics: {
    new: DensityMetricValue;
    resumed: DensityMetricValue;
    active: DensityMetricValue;
  };
}

export interface DensityMapResponse {
  year: number;
  national: {
    population: number;
    metrics: {
      new: DensityMetricValue;
      resumed: DensityMetricValue;
      active: DensityMetricValue;
    };
  };
  provinces: DensityMapProvince[];
}

export interface EnterpriseRankingTrendPoint {
  year: number;
  value: number | null;
}

export interface EnterpriseRankingItem {
  rank?: number;
  taxId?: string;
  taxCode?: string;
  enterpriseName?: string;
  cityName?: string;
  provinceName?: string;
  value?: number | null;
  trend?: EnterpriseRankingTrendPoint[];
}

export interface EnterpriseRankingResponse {
  metricName: string;
  year?: number;
  unit: string;
  emptyReason?: string;
  items: EnterpriseRankingItem[];
}

export interface GrowthStreakResponse {
  positiveStreakRatio: number;
  negativeStreakRatio: number;
  strongGrowthRatio: number;
  fullDataCount: number;
  fromYear: number;
  toYear: number;
  indicatorName: string;
}

export interface MethodologyItem {
  id: string;
  indexName: string;
  definition: string;
  formula: string;
  dataSource: string;
  category: string;
}

export interface DashboardVisibilitySettings {
  hiddenOverviewCards: string[];
  hiddenGroups: string[];
  hiddenIndicators: string[];
  hiddenIndicatorCards: Record<string, string[]>;
}
