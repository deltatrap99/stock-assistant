export interface StockData {
  ticker: string;
  sector: string;
  price: number;
  pe: number;
  pb: number;
  roe: number;
  revenueGrowth: number;
  volume: number;
  score: number;
  passedFilters: {
    pe: boolean;
    pb: boolean;
    roe: boolean;
    growth: boolean;
    volume: boolean;
  };
}

export interface FilterValues {
  peMax: number;
  pbMax: number;
  roeMin: number;
  growthMin: number;
  volMin: number;
}

export interface Candle {
  time: number;
  open: number;
  high: number;
  close: number;
  low: number;
  volume: number;
}

export interface IndicatorValues {
  ma20: number[];
  ma50: number[];
  rsi: number[];
  macd: { macd: number[]; signal: number[]; histogram: number[] };
}

export interface BCTCAnalysis {
  summary: string;
  growth: { score: number; notes: string };
  profitability: { score: number; notes: string };
  safety: { score: number; notes: string };
  cashflow: { score: number; notes: string };
  red_flags: string[];
  green_flags: string[];
  recommendation: 'Tiếp tục nghiên cứu' | 'Bỏ qua' | 'Cần thêm thông tin';
  overall_score: number;
}
