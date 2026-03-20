'use client';
import { StockData } from '@/types/stock-data-types';
import { ScoreBar } from './stock-score-progress-bar';
import { WatchlistButton } from '@/components/shared/watchlist-star-toggle-button';
import { Button } from '@/components/ui/button';
import { Bot } from 'lucide-react';

interface Props {
  stocks: StockData[];
  onAI: (stock: StockData) => void;
}

function Cell({ value, passed, fmt }: { value: number | string; passed?: boolean; fmt?: (v: number) => string }) {
  const display = typeof value === 'number' ? (fmt ? fmt(value) : value.toFixed(2)) : value;
  const color = passed === true ? 'text-green-600 dark:text-green-400' : passed === false ? 'text-red-600 dark:text-red-400' : '';
  return <td className={`px-3 py-2 text-sm ${color}`}>{display || '—'}</td>;
}

export function StockTable({ stocks, onAI }: Props) {
  if (!stocks.length) return <div className="text-center py-12 text-gray-400">Không có cổ phiếu nào.</div>;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-800">
      <table className="w-full text-left">
        <thead className="bg-gray-50 dark:bg-gray-800 text-xs uppercase text-gray-500">
          <tr>
            {['Mã CP', 'Ngành', 'Giá (k)', 'PE', 'PB', 'ROE%', 'TT DT%', 'KL (M)', 'Điểm', 'Thao tác'].map(h => (
              <th key={h} className="px-3 py-3 font-medium">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {stocks.map((s, i) => (
            <tr key={s.ticker}
              className={`border-t border-gray-100 dark:border-gray-800 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-colors
                ${i % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-900/50'}`}>
              <td className="px-3 py-2 font-bold text-blue-700 dark:text-blue-400">{s.ticker}</td>
              <td className="px-3 py-2 text-xs text-gray-500 max-w-[120px] truncate">{s.sector}</td>
              <Cell value={s.price} fmt={v => v.toFixed(1)} />
              <Cell value={s.pe} passed={s.passedFilters.pe} />
              <Cell value={s.pb} passed={s.passedFilters.pb} />
              <Cell value={s.roe} passed={s.passedFilters.roe} fmt={v => v.toFixed(1)} />
              <Cell value={s.revenueGrowth} passed={s.passedFilters.growth} fmt={v => v.toFixed(1)} />
              <td className="px-3 py-2 text-sm">{(s.volume / 1_000_000).toFixed(2)}</td>
              <td className="px-3 py-2"><ScoreBar score={s.score} /></td>
              <td className="px-3 py-2">
                <div className="flex items-center gap-1">
                  <WatchlistButton ticker={s.ticker} />
                  <Button variant="ghost" size="sm" onClick={() => onAI(s)} title="AI phân tích">
                    <Bot size={16} className="text-blue-500" />
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
