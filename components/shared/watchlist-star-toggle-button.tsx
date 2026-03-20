'use client';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';

const WL_KEY = 'vn_stock_watchlist';

export function useWatchlist() {
  const get = (): string[] => {
    try { return JSON.parse(localStorage.getItem(WL_KEY) || '[]'); } catch { return []; }
  };
  const toggle = (ticker: string) => {
    const list = get();
    const idx = list.indexOf(ticker);
    if (idx >= 0) list.splice(idx, 1);
    else list.push(ticker);
    localStorage.setItem(WL_KEY, JSON.stringify(list));
    return list.includes(ticker);
  };
  const has = (ticker: string) => get().includes(ticker);
  return { get, toggle, has };
}

export function WatchlistButton({ ticker, onToggle }: { ticker: string; onToggle?: (active: boolean) => void }) {
  const wl = useWatchlist();
  const active = wl.has(ticker);
  return (
    <Button variant="ghost" size="sm"
      className={active ? 'text-yellow-500' : 'text-gray-400'}
      onClick={() => { const next = wl.toggle(ticker); onToggle?.(next); }}>
      <Star size={16} fill={active ? 'currentColor' : 'none'} />
    </Button>
  );
}
