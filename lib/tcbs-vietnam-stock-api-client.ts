const BASE_ANALYSIS = 'https://apipubaws.tcbs.com.vn/tcanalysis/v1';
const BASE_INSIGHT = 'https://apipubaws.tcbs.com.vn/stock-insight/v1';
const BASE_INSIGHT_V2 = 'https://apipubaws.tcbs.com.vn/stock-insight/v2';

export async function fetchFinancialRatio(ticker: string) {
  try {
    const res = await fetch(
      `${BASE_ANALYSIS}/ticker/${ticker}/financialratio?yearly=0&page=0&size=4`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function fetchQuote(ticker: string) {
  try {
    const res = await fetch(
      `${BASE_INSIGHT}/stock/one?ticker=${ticker}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function fetchFinancialReport(ticker: string) {
  try {
    const res = await fetch(
      `${BASE_ANALYSIS}/ticker/${ticker}/financialreport?yearly=0&page=0&size=4`,
      { next: { revalidate: 300 } }
    );
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function fetchCandles(ticker: string, from: number, to: number) {
  try {
    const res = await fetch(
      `${BASE_INSIGHT_V2}/stock/bars-long-term?ticker=${ticker}&type=stock&resolution=D&from=${from}&to=${to}`
    );
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function fetchStockData(ticker: string) {
  const [ratio, quote] = await Promise.all([
    fetchFinancialRatio(ticker),
    fetchQuote(ticker),
  ]);

  if (!ratio || !quote) return null;

  const items = ratio?.listFinancialRatio || [];
  const latest = items[0] || {};
  const prev = items[1] || {};

  const pe = latest.priceToEarning ?? 0;
  const pb = latest.priceToBook ?? 0;
  const roe = (latest.roe ?? 0) * 100;

  const latestRev = latest.revenue ?? latest.netRevenue ?? 0;
  const prevRev = prev.revenue ?? prev.netRevenue ?? 0;
  const revenueGrowth = prevRev !== 0 ? ((latestRev - prevRev) / Math.abs(prevRev)) * 100 : 0;

  const price = (quote?.data?.matchPrice ?? 0) / 1000;
  const volume = quote?.data?.totalVolume ?? 0;
  const sector = latest.industryName ?? quote?.data?.industryName ?? '—';

  return { ticker, sector, price, pe, pb, roe, revenueGrowth, volume };
}
