'use client';
import type { SignalType } from '@/lib/technical-analysis-indicators-calculator';

const config: Record<SignalType, { bg: string; text: string; dot: string }> = {
  'Mua mạnh': { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-800 dark:text-green-300', dot: 'bg-green-500' },
  'Mua thận trọng': { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-800 dark:text-blue-300', dot: 'bg-blue-500' },
  'Chờ': { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-800 dark:text-amber-300', dot: 'bg-amber-500' },
  'Tránh': { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-800 dark:text-red-300', dot: 'bg-red-500' },
};

export function SignalBadge({ signal }: { signal: SignalType }) {
  const c = config[signal];
  return (
    <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-semibold ${c.bg} ${c.text}`}>
      <span className={`w-2 h-2 rounded-full ${c.dot}`} />
      {signal}
    </span>
  );
}
