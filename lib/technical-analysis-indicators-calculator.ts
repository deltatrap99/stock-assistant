import { Candle, IndicatorValues } from '@/types/stock-data-types';

export function calcMA(closes: number[], period: number): number[] {
  return closes.map((_, i) => {
    if (i < period - 1) return NaN;
    const slice = closes.slice(i - period + 1, i + 1);
    return slice.reduce((a, b) => a + b, 0) / period;
  });
}

export function calcRSI(closes: number[], period = 14): number[] {
  const rsi: number[] = new Array(closes.length).fill(NaN);
  if (closes.length < period + 1) return rsi;

  let avgGain = 0, avgLoss = 0;
  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) avgGain += diff;
    else avgLoss += Math.abs(diff);
  }
  avgGain /= period;
  avgLoss /= period;

  if (avgLoss === 0) { rsi[period] = 100; }
  else { const rs = avgGain / avgLoss; rsi[period] = 100 - 100 / (1 + rs); }

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? Math.abs(diff) : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    if (avgLoss === 0) rsi[i] = 100;
    else { const rs = avgGain / avgLoss; rsi[i] = 100 - 100 / (1 + rs); }
  }
  return rsi;
}

function calcEMA(data: number[], period: number): number[] {
  const ema: number[] = new Array(data.length).fill(NaN);
  const k = 2 / (period + 1);
  let firstValid = -1;
  for (let i = 0; i < data.length; i++) {
    if (!isNaN(data[i])) { firstValid = i; break; }
  }
  if (firstValid < 0) return ema;

  ema[firstValid] = data[firstValid];
  for (let i = firstValid + 1; i < data.length; i++) {
    if (isNaN(data[i])) continue;
    ema[i] = data[i] * k + ema[i - 1] * (1 - k);
  }
  return ema;
}

export function calcMACD(closes: number[], fast = 12, slow = 26, signal = 9) {
  const emaFast = calcEMA(closes, fast);
  const emaSlow = calcEMA(closes, slow);
  const macdLine = closes.map((_, i) =>
    isNaN(emaFast[i]) || isNaN(emaSlow[i]) ? NaN : emaFast[i] - emaSlow[i]
  );
  const signalLine = calcEMA(macdLine, signal);
  const histogram = macdLine.map((m, i) =>
    isNaN(m) || isNaN(signalLine[i]) ? NaN : m - signalLine[i]
  );
  return { macd: macdLine, signal: signalLine, histogram };
}

export function calcAllIndicators(candles: Candle[]): IndicatorValues {
  const closes = candles.map(c => c.close);
  return {
    ma20: calcMA(closes, 20),
    ma50: calcMA(closes, 50),
    rsi: calcRSI(closes, 14),
    macd: calcMACD(closes),
  };
}

export type SignalType = 'Mua mạnh' | 'Mua thận trọng' | 'Chờ' | 'Tránh';

export function generateSignal(candles: Candle[], indicators: IndicatorValues): SignalType {
  if (candles.length < 3) return 'Chờ';
  const last = candles.length - 1;
  const price = candles[last].close;
  const ma20 = indicators.ma20[last];
  const ma50 = indicators.ma50[last];
  const rsi = indicators.rsi[last];
  const macdHist = indicators.macd.histogram[last];
  const avgVol = candles.slice(-21, -1).reduce((s, c) => s + c.volume, 0) / 20;
  const vol = candles[last].volume;

  if (rsi > 75 || price < ma50) return 'Tránh';
  if (rsi >= 40 && rsi <= 60 && price > ma20 && ma20 > ma50 && macdHist > 0 && vol > avgVol)
    return 'Mua mạnh';
  if (rsi < 70 && price > ma20 && macdHist > 0) return 'Mua thận trọng';
  return 'Chờ';
}
