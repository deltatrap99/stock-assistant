import { FilterValues } from '@/types/stock-data-types';

export function calculateScore(
  stock: { pe: number; pb: number; roe: number; revenueGrowth: number; volume: number },
  filters: FilterValues
): { score: number; passedFilters: { pe: boolean; pb: boolean; roe: boolean; growth: boolean; volume: boolean } } {
  let points = 0;
  let maxPoints = 0;

  // PE score (max 25)
  maxPoints += 25;
  const passedPE = stock.pe > 0 && stock.pe <= filters.peMax;
  if (stock.pe > 0 && stock.pe <= filters.peMax) points += 25;
  else if (stock.pe > 0 && stock.pe <= filters.peMax * 1.3) points += 10;

  // PB score (max 20)
  maxPoints += 20;
  const passedPB = stock.pb > 0 && stock.pb <= filters.pbMax;
  if (stock.pb > 0 && stock.pb <= filters.pbMax) points += 20;
  else if (stock.pb > 0 && stock.pb <= filters.pbMax * 1.3) points += 8;

  // ROE score (max 25)
  maxPoints += 25;
  const passedROE = stock.roe >= filters.roeMin;
  if (stock.roe >= filters.roeMin) points += 25;
  else if (stock.roe >= filters.roeMin * 0.7) points += 10;

  // Revenue growth score (max 20)
  maxPoints += 20;
  const passedGrowth = stock.revenueGrowth >= filters.growthMin;
  if (stock.revenueGrowth >= filters.growthMin) points += 20;
  else if (stock.revenueGrowth >= 0) points += 8;

  // Volume score (max 10)
  maxPoints += 10;
  const passedVolume = stock.volume >= filters.volMin;
  if (stock.volume >= filters.volMin) points += 10;

  const score = maxPoints > 0 ? Math.round((points / maxPoints) * 100) : 0;

  return {
    score,
    passedFilters: { pe: passedPE, pb: passedPB, roe: passedROE, growth: passedGrowth, volume: passedVolume },
  };
}
