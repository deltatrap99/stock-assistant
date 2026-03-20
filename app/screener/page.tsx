'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { FilterPanel } from '@/components/Screener/screener-filter-panel-with-sliders';
import { StockTable } from '@/components/Screener/stock-data-table-with-indicators';
import { AIPanel } from '@/components/Screener/screener-ai-analysis-modal-panel';
import { fetchStockData } from '@/lib/tcbs-vietnam-stock-api-client';
import { calculateScore } from '@/lib/stock-fundamental-scoring-calculator';
import { FilterValues, StockData } from '@/types/stock-data-types';
import { Loader2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const TICKERS = ['VCB','FPT','MWG','HPG','VIC','TCB','ACB','VNM','GAS','MSN','CTG','BID','VHM','SSI','REE','PNJ','DGC','KDH','VPB','HDB','MBB','STB','TPB','VCI','BSI','DPM','DCM','GEX','NLG','PDR'];
const DEFAULTS: FilterValues = { peMax: 20, pbMax: 3, roeMin: 15, growthMin: 10, volMin: 500000 };

export default function ScreenerPage() {
  const [rawData, setRawData] = useState<Map<string, NonNullable<Awaited<ReturnType<typeof fetchStockData>>>>>(new Map());
  const [filters, setFilters] = useState<FilterValues>(DEFAULTS);
  const [mode, setMode] = useState<'strict' | 'all'>('all');
  const [sortBy, setSortBy] = useState('score');
  const [loading, setLoading] = useState(false);
  const [aiStock, setAiStock] = useState<StockData | null>(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>();

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadProgress(0);
    const data = new Map<string, NonNullable<Awaited<ReturnType<typeof fetchStockData>>>>();
    const batchSize = 5;
    for (let i = 0; i < TICKERS.length; i += batchSize) {
      const batch = TICKERS.slice(i, i + batchSize);
      const results = await Promise.all(batch.map(fetchStockData));
      results.forEach((r, j) => { if (r) data.set(batch[j], r); });
      setLoadProgress(Math.round(((i + batchSize) / TICKERS.length) * 100));
      if (i + batchSize < TICKERS.length) await new Promise(r => setTimeout(r, 300));
    }
    setRawData(data);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const getStocks = useCallback((): StockData[] => {
    const stocks: StockData[] = [];
    rawData.forEach((raw, ticker) => {
      if (!raw) return;
      const { score, passedFilters } = calculateScore(raw, filters);
      const allPass = Object.values(passedFilters).every(Boolean);
      if (mode === 'strict' && !allPass) return;
      stocks.push({ ...raw, ticker, score, passedFilters } as StockData);
    });

    return stocks.sort((a, b) => {
      if (sortBy === 'score') return b.score - a.score;
      if (sortBy === 'roe') return b.roe - a.roe;
      if (sortBy === 'pe') return (a.pe || 999) - (b.pe || 999);
      if (sortBy === 'volume') return b.volume - a.volume;
      return 0;
    });
  }, [rawData, filters, mode, sortBy]);

  const handleFilterChange = useCallback((f: FilterValues) => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => setFilters(f), 300);
  }, []);

  const stocks = getStocks();

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Stock Screener</h1>
          <p className="text-sm text-gray-500">Lọc cổ phiếu theo các tiêu chí cơ bản</p>
        </div>
        <Button variant="outline" size="sm" onClick={loadData} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </Button>
      </div>

      <FilterPanel filters={filters} mode={mode} sortBy={sortBy}
        onChange={handleFilterChange} onModeChange={setMode} onSortChange={setSortBy} />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Loader2 size={32} className="animate-spin text-blue-500" />
          <p className="text-sm text-gray-500">Đang tải dữ liệu... {loadProgress}%</p>
          <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all" style={{ width: `${loadProgress}%` }} />
          </div>
        </div>
      ) : (
        <div>
          <p className="text-xs text-gray-500 mb-2">{stocks.length} cổ phiếu | {rawData.size} đã tải</p>
          <StockTable stocks={stocks} onAI={setAiStock} />
        </div>
      )}

      <AIPanel stock={aiStock} filters={filters} onClose={() => setAiStock(null)} />
    </div>
  );
}
