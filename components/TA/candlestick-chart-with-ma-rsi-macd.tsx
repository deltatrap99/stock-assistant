'use client';
import { useEffect, useRef } from 'react';
import {
  createChart, ColorType, CandlestickSeries, LineSeries, HistogramSeries,
} from 'lightweight-charts';
import { Candle, IndicatorValues } from '@/types/stock-data-types';

interface Props {
  candles: Candle[];
  indicators: IndicatorValues;
}

export function CandleChart({ candles, indicators }: Props) {
  const chartRef = useRef<HTMLDivElement>(null);
  const rsiRef = useRef<HTMLDivElement>(null);
  const macdRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current || !candles.length) return;

    const isDark = document.documentElement.classList.contains('dark');
    const bg = isDark ? '#111827' : '#ffffff';
    const text = isDark ? '#9ca3af' : '#374151';
    const grid = isDark ? '#1f2937' : '#f3f4f6';

    const chartOpts = {
      layout: { background: { type: ColorType.Solid, color: bg }, textColor: text },
      grid: { vertLines: { color: grid }, horzLines: { color: grid } },
      width: chartRef.current.clientWidth,
      rightPriceScale: { borderColor: grid },
      timeScale: { borderColor: grid, timeVisible: true },
    };

    // Main chart
    const chart = createChart(chartRef.current, { ...chartOpts, height: 400 });
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#16a34a', downColor: '#dc2626',
      borderUpColor: '#16a34a', borderDownColor: '#dc2626',
      wickUpColor: '#16a34a', wickDownColor: '#dc2626',
    });
    const candleData = candles.map(c => ({ time: c.time as unknown as import('lightweight-charts').Time, open: c.open, high: c.high, low: c.low, close: c.close }));
    candleSeries.setData(candleData);

    // MA20
    const ma20Series = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1 });
    ma20Series.setData(
      candles
        .map((c, i) => ({ time: c.time as unknown as import('lightweight-charts').Time, value: indicators.ma20[i] }))
        .filter(d => !isNaN(d.value))
    );

    // MA50
    const ma50Series = chart.addSeries(LineSeries, { color: '#8b5cf6', lineWidth: 1 });
    ma50Series.setData(
      candles
        .map((c, i) => ({ time: c.time as unknown as import('lightweight-charts').Time, value: indicators.ma50[i] }))
        .filter(d => !isNaN(d.value))
    );

    // Volume on main chart
    const volSeries = chart.addSeries(HistogramSeries, {
      color: '#60a5fa',
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    });
    chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    volSeries.setData(candles.map(c => ({
      time: c.time as unknown as import('lightweight-charts').Time,
      value: c.volume,
      color: c.close >= c.open ? '#16a34a40' : '#dc262640',
    })));

    // RSI chart
    let rsiChart: ReturnType<typeof createChart> | undefined;
    if (rsiRef.current) {
      rsiChart = createChart(rsiRef.current, { ...chartOpts, height: 100 });
      const rsiSeries = rsiChart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1 });
      rsiSeries.setData(
        candles
          .map((c, i) => ({ time: c.time as unknown as import('lightweight-charts').Time, value: indicators.rsi[i] }))
          .filter(d => !isNaN(d.value))
      );
      const ob = rsiChart.addSeries(LineSeries, { color: '#dc2626', lineWidth: 1, lineStyle: 2 });
      ob.setData(candles.map(c => ({ time: c.time as unknown as import('lightweight-charts').Time, value: 70 })));
      const os = rsiChart.addSeries(LineSeries, { color: '#16a34a', lineWidth: 1, lineStyle: 2 });
      os.setData(candles.map(c => ({ time: c.time as unknown as import('lightweight-charts').Time, value: 30 })));
    }

    // MACD chart
    let macdChart: ReturnType<typeof createChart> | undefined;
    if (macdRef.current) {
      macdChart = createChart(macdRef.current, { ...chartOpts, height: 100 });
      const macdSeries = macdChart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1 });
      macdSeries.setData(
        candles
          .map((c, i) => ({ time: c.time as unknown as import('lightweight-charts').Time, value: indicators.macd.macd[i] }))
          .filter(d => !isNaN(d.value))
      );
      const signalSeries = macdChart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1 });
      signalSeries.setData(
        candles
          .map((c, i) => ({ time: c.time as unknown as import('lightweight-charts').Time, value: indicators.macd.signal[i] }))
          .filter(d => !isNaN(d.value))
      );
      const histSeries = macdChart.addSeries(HistogramSeries, {});
      histSeries.setData(
        candles
          .map((c, i) => ({
            time: c.time as unknown as import('lightweight-charts').Time,
            value: indicators.macd.histogram[i],
            color: (indicators.macd.histogram[i] ?? 0) >= 0 ? '#16a34a80' : '#dc262680',
          }))
          .filter(d => !isNaN(d.value))
      );
    }

    const ro = new ResizeObserver(() => {
      if (chartRef.current) chart.applyOptions({ width: chartRef.current.clientWidth });
      if (rsiRef.current && rsiChart) rsiChart.applyOptions({ width: rsiRef.current.clientWidth });
      if (macdRef.current && macdChart) macdChart.applyOptions({ width: macdRef.current.clientWidth });
    });
    ro.observe(chartRef.current);

    return () => {
      ro.disconnect();
      chart.remove();
      rsiChart?.remove();
      macdChart?.remove();
    };
  }, [candles, indicators]);

  return (
    <div className="space-y-1">
      <div className="text-xs text-gray-400 px-1 flex gap-4">
        <span className="text-yellow-500">— MA20</span>
        <span className="text-purple-500">— MA50</span>
      </div>
      <div ref={chartRef} className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800" />
      <div className="text-xs text-gray-400 px-1">RSI(14)</div>
      <div ref={rsiRef} className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800" />
      <div className="text-xs text-gray-400 px-1">MACD(12,26,9)</div>
      <div ref={macdRef} className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-800" />
    </div>
  );
}
