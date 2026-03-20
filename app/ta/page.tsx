'use client';
import { useState, useCallback } from 'react';
import { CandleChart } from '@/components/TA/candlestick-chart-with-ma-rsi-macd';
import { SignalBadge } from '@/components/TA/ta-signal-strength-badge';
import { IndicatorPanel } from '@/components/TA/ta-indicator-stats-panel';
import { fetchCandles } from '@/lib/tcbs-vietnam-stock-api-client';
import { calcAllIndicators, generateSignal } from '@/lib/technical-analysis-indicators-calculator';
import type { SignalType } from '@/lib/technical-analysis-indicators-calculator';
import { Candle, IndicatorValues } from '@/types/stock-data-types';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Loader2, Search, Brain } from 'lucide-react';

export default function TAPage() {
  const [ticker, setTicker] = useState('');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [indicators, setIndicators] = useState<IndicatorValues | null>(null);
  const [signal, setSignal] = useState<SignalType | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiComment, setAiComment] = useState('');
  const [error, setError] = useState('');

  const loadChart = useCallback(async (t: string) => {
    setLoading(true); setError(''); setCandles([]); setIndicators(null); setAiComment('');
    const to = Math.floor(Date.now() / 1000);
    const from = to - 365 * 24 * 3600;
    const data = await fetchCandles(t, from, to);

    if (!data?.data?.t?.length) {
      setError('Không tìm thấy dữ liệu cho mã này.');
      setLoading(false); return;
    }

    const { t: times, o, h, l, c, v } = data.data;
    const candleArr: Candle[] = times.map((ts: number, i: number) => ({
      time: ts, open: o[i], high: h[i], low: l[i], close: c[i], volume: v[i],
    }));

    const ind = calcAllIndicators(candleArr);
    const sig = generateSignal(candleArr, ind);
    setCandles(candleArr);
    setIndicators(ind);
    setSignal(sig);
    setLoading(false);
  }, []);

  const analyzeWithAI = async () => {
    if (!candles.length || !indicators) return;
    setAiLoading(true);
    const last = candles.length - 1;
    try {
      const res = await fetch('/api/analyze-ta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticker,
          candles: candles.slice(-30),
          indicators: {
            ma20: indicators.ma20[last],
            ma50: indicators.ma50[last],
            rsi: indicators.rsi[last],
            macd: { histogram: indicators.macd.histogram[last], signal: indicators.macd.signal[last] },
          },
        }),
      });
      const d = await res.json();
      setAiComment(d.commentary || 'Không thể phân tích.');
    } catch { setAiComment('Lỗi kết nối.'); }
    finally { setAiLoading(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold">TA Dashboard</h1>
        <p className="text-sm text-gray-500">Phân tích kỹ thuật cổ phiếu Việt Nam</p>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Nhập mã cổ phiếu (VD: FPT)..."
          value={ticker}
          onChange={e => setTicker(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && ticker && loadChart(ticker)}
          className="max-w-xs"
        />
        <Button onClick={() => ticker && loadChart(ticker)} disabled={loading}>
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
        </Button>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={40} className="animate-spin text-blue-500" />
        </div>
      )}

      {candles.length > 0 && indicators && !loading && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <span className="font-bold text-xl">{ticker}</span>
              {signal && <SignalBadge signal={signal} />}
            </div>
            <Button variant="outline" onClick={analyzeWithAI} disabled={aiLoading}>
              {aiLoading
                ? <><Loader2 size={14} className="animate-spin mr-2" />Đang phân tích...</>
                : <><Brain size={14} className="mr-2" />Phân tích kỹ thuật với AI</>}
            </Button>
          </div>

          <IndicatorPanel candles={candles} indicators={indicators} />
          <CandleChart candles={candles} indicators={indicators} />

          {aiComment && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3 text-blue-700 dark:text-blue-300 font-semibold">
                <Brain size={16} /> Nhận xét của AI
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">{aiComment}</p>
            </div>
          )}
        </div>
      )}

      {!candles.length && !loading && (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <Search size={48} className="mb-4 opacity-30" />
          <p>Nhập mã cổ phiếu để xem biểu đồ kỹ thuật</p>
        </div>
      )}
    </div>
  );
}
