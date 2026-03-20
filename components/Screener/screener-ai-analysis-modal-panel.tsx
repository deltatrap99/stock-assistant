'use client';
import { useState } from 'react';
import { StockData, FilterValues } from '@/types/stock-data-types';
import { Button } from '@/components/ui/button';
import { X, Loader2 } from 'lucide-react';

interface Props {
  stock: StockData | null;
  filters: FilterValues;
  onClose: () => void;
}

export function AIPanel({ stock, filters, onClose }: Props) {
  const [analysis, setAnalysis] = useState('');
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!stock) return;
    setLoading(true);
    try {
      const res = await fetch('/api/screener-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticker: stock.ticker, fundamentals: stock, filters }),
      });
      const data = await res.json();
      setAnalysis(data.analysis || 'Không thể phân tích.');
    } catch { setAnalysis('Lỗi kết nối.'); }
    finally { setLoading(false); }
  };

  if (!stock) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-2xl w-full max-w-md p-6 space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-lg">AI: {stock.ticker}</h3>
          <Button variant="ghost" size="sm" onClick={onClose}><X size={16} /></Button>
        </div>
        <div className="grid grid-cols-3 gap-2 text-sm">
          {[
            ['PE', stock.pe.toFixed(2)], ['PB', stock.pb.toFixed(2)],
            ['ROE', `${stock.roe.toFixed(1)}%`], ['TT DT', `${stock.revenueGrowth.toFixed(1)}%`],
            ['Điểm', stock.score], ['Giá', `${stock.price.toFixed(1)}k`],
          ].map(([k, v]) => (
            <div key={k as string} className="bg-gray-50 dark:bg-gray-800 rounded p-2">
              <div className="text-xs text-gray-500">{k}</div>
              <div className="font-semibold">{v}</div>
            </div>
          ))}
        </div>
        {!analysis && (
          <Button className="w-full" onClick={analyze} disabled={loading}>
            {loading ? <><Loader2 size={16} className="animate-spin mr-2" />Đang phân tích...</> : 'Phân tích với AI'}
          </Button>
        )}
        {analysis && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 text-sm leading-relaxed">
            {analysis}
          </div>
        )}
      </div>
    </div>
  );
}
