'use client';
import { Candle, IndicatorValues } from '@/types/stock-data-types';

interface Props {
  candles: Candle[];
  indicators: IndicatorValues;
}

export function IndicatorPanel({ candles, indicators }: Props) {
  if (!candles.length) return null;
  const last = candles.length - 1;
  const price = candles[last].close;
  const prev = candles[last - 1]?.close ?? price;
  const pct = ((price - prev) / prev) * 100;
  const ma20 = indicators.ma20[last];
  const ma50 = indicators.ma50[last];
  const rsi = indicators.rsi[last];

  const statClass = 'bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-center';

  return (
    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
      <div className={statClass}>
        <div className="text-xs text-gray-400">Giá</div>
        <div className="font-bold text-lg">{price.toFixed(2)}</div>
      </div>
      <div className={statClass}>
        <div className="text-xs text-gray-400">% Thay đổi</div>
        <div className={`font-bold ${pct >= 0 ? 'text-green-600' : 'text-red-600'}`}>{pct.toFixed(2)}%</div>
      </div>
      <div className={statClass}>
        <div className="text-xs text-gray-400">RSI(14)</div>
        <div className={`font-bold ${rsi > 70 ? 'text-red-500' : rsi < 30 ? 'text-green-500' : 'text-blue-500'}`}>
          {isNaN(rsi) ? '—' : rsi.toFixed(1)}
        </div>
      </div>
      <div className={statClass}>
        <div className="text-xs text-gray-400">MA20</div>
        <div className="font-bold text-yellow-600">{isNaN(ma20) ? '—' : ma20.toFixed(2)}</div>
      </div>
      <div className={statClass}>
        <div className="text-xs text-gray-400">MA50</div>
        <div className="font-bold text-purple-600">{isNaN(ma50) ? '—' : ma50.toFixed(2)}</div>
      </div>
    </div>
  );
}
