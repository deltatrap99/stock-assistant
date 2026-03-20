'use client';
import { BCTCAnalysis } from '@/types/stock-data-types';
import { RadarChart } from './financial-metrics-radar-chart';
import { CheckCircle, XCircle } from 'lucide-react';

const recColor: Record<string, string> = {
  'Tiếp tục nghiên cứu': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  'Bỏ qua': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  'Cần thêm thông tin': 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
};

export function AnalysisResult({ analysis, ticker }: { analysis: BCTCAnalysis; ticker?: string }) {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          {ticker && <div className="text-sm text-gray-500 mb-1">{ticker}</div>}
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{analysis.summary}</p>
        </div>
        <div className="shrink-0 text-center">
          <div className="text-3xl font-bold text-blue-600">{analysis.overall_score}/10</div>
          <div className="text-xs text-gray-400 mt-1">Tổng điểm</div>
        </div>
      </div>

      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${recColor[analysis.recommendation] || ''}`}>
        {analysis.recommendation}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <RadarChart
          growth={analysis.growth.score}
          profitability={analysis.profitability.score}
          safety={analysis.safety.score}
          cashflow={analysis.cashflow.score}
        />
        <div className="space-y-3">
          {[
            ['Tăng trưởng', analysis.growth],
            ['Sinh lời', analysis.profitability],
            ['An toàn tài chính', analysis.safety],
            ['Dòng tiền', analysis.cashflow],
          ].map(([label, item]) => {
            const d = item as { score: number; notes: string };
            return (
              <div key={label as string} className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">{label as string}</span>
                  <span className="text-sm font-bold text-blue-600">{d.score}/10</span>
                </div>
                <p className="text-xs text-gray-500">{d.notes}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
            <CheckCircle size={14} /> Điểm tích cực
          </h4>
          <ul className="space-y-1">
            {analysis.green_flags.map((f, i) => (
              <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex gap-2">
                <span className="text-green-500 shrink-0">✓</span>{f}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1">
            <XCircle size={14} /> Rủi ro cần lưu ý
          </h4>
          <ul className="space-y-1">
            {analysis.red_flags.map((f, i) => (
              <li key={i} className="text-sm text-gray-600 dark:text-gray-400 flex gap-2">
                <span className="text-red-500 shrink-0">✗</span>{f}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
