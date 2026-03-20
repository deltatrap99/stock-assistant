'use client';
import { useState, useRef, DragEvent } from 'react';
import { Upload, FileText, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Props {
  onFileSelect: (base64: string, filename: string) => void;
  onTickerSubmit: (ticker: string) => void;
}

export function UploadZone({ onFileSelect, onTickerSubmit }: Props) {
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<string | null>(null);
  const [ticker, setTicker] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const base64 = (e.target?.result as string).split(',')[1];
      setFile(f.name);
      onFileSelect(base64, f.name);
    };
    reader.readAsDataURL(f);
  };

  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f?.type === 'application/pdf') handleFile(f);
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors
          ${dragging ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-700 hover:border-blue-400'}`}>
        <input ref={inputRef} type="file" accept=".pdf" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
        {file ? (
          <div className="flex items-center justify-center gap-2 text-green-600">
            <FileText size={24} /> <span className="font-medium">{file}</span>
            <button onClick={e => { e.stopPropagation(); setFile(null); }}>
              <X size={16} />
            </button>
          </div>
        ) : (
          <>
            <Upload size={40} className="mx-auto mb-3 text-gray-400" />
            <p className="font-medium text-gray-700 dark:text-gray-300">Kéo thả hoặc click để upload PDF</p>
            <p className="text-sm text-gray-400 mt-1">Báo cáo tài chính dạng PDF</p>
          </>
        )}
      </div>

      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
        <span className="text-xs text-gray-400">hoặc nhập mã cổ phiếu</span>
        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
      </div>

      <div className="flex gap-2">
        <Input placeholder="VD: FPT, VCB, HPG..." value={ticker}
          onChange={e => setTicker(e.target.value.toUpperCase())}
          onKeyDown={e => e.key === 'Enter' && ticker && onTickerSubmit(ticker)} />
        <Button onClick={() => ticker && onTickerSubmit(ticker)}>Phân tích</Button>
      </div>
    </div>
  );
}
