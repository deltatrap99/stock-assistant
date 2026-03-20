'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, FileText, TrendingUp } from 'lucide-react';

const tabs = [
  { href: '/screener', label: 'Screener', icon: BarChart2 },
  { href: '/bctc', label: 'BCTC Reader', icon: FileText },
  { href: '/ta', label: 'TA Dashboard', icon: TrendingUp },
];

export function Nav() {
  const path = usePathname();
  return (
    <>
      {/* Desktop nav */}
      <nav className="hidden md:flex items-center gap-1 px-6 py-3 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
        <span className="font-bold text-lg mr-6 text-blue-700 dark:text-blue-400">VN Stock</span>
        {tabs.map(t => (
          <Link key={t.href} href={t.href}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors
              ${path.startsWith(t.href)
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'}`}>
            <t.icon size={16} />
            {t.label}
          </Link>
        ))}
      </nav>
      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex">
        {tabs.map(t => (
          <Link key={t.href} href={t.href}
            className={`flex-1 flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors
              ${path.startsWith(t.href) ? 'text-blue-700 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'}`}>
            <t.icon size={20} />
            {t.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
