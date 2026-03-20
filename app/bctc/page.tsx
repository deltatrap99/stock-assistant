'use client';
import { useState } from 'react';
import { UploadZone } from '@/components/BCTC/pdf-upload-drag-drop-zone';
import { AnalysisResult } from '@/components/BCTC/bctc-ai-analysis-result-display';
import { BCTCAnalysis } from '@/types/stock-data-types';
import { Loader2 } from 'lucide-react';

export default function BCTCPage() {
  const [analysis, setAnalysis] = useState<BCTCAnalysis | null>(null);
  const [ticker, setTicker] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [progress, setProgress] = useState(0);

  const analyze = async (body: object) => {
    setLoading(true); setError(''); setAnalysis(null); setProgress(0);
    const prog = setInterval(() => setProgress(p => Math.min(p + 8, 85)), 400);
    try {
      const res = await fetch('/api/analyze-bctc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      clearInterval(prog); setProgress(100);
      if (!res.ok) throw new Error('API error');
      const data = await res.json();
      setAnalysis(data);
    } catch {
      clearInterval(prog);
      setError('Phân tích thất bại. Vui lòng thử lại.');
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">BCTC Reader</h1>
        <p className="text-sm text-gray-500">AI phân tích báo cáo tài chính doanh nghiệp</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
        <UploadZone
          onFileSelect={(base64, name) => {
            const t = name.replace('.pdf', '').split(/[-_]/)[0].toUpperCase();
            setTicker(t);
            analyze({ pdf_base64: base64, ticker: t });
          }}
          onTickerSubmit={t => { setTicker(t); analyze({ ticker: t }); }}
        />
      </div>

      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <Loader2 size={40} className="animate-spin text-blue-500" />
          <p className="text-gray-500">Đang phân tích BCTC với AI...</p>
          <div className="w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-blue-500 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {analysis && !loading && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6">
          <AnalysisResult analysis={analysis} ticker={ticker} />
        </div>
      )}
    </div>
  );
}
