'use client';
import { useCallback } from 'react';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { FilterValues } from '@/types/stock-data-types';

const DEFAULTS: FilterValues = { peMax: 20, pbMax: 3, roeMin: 15, growthMin: 10, volMin: 500000 };

interface Props {
  filters: FilterValues;
  mode: 'strict' | 'all';
  sortBy: string;
  onChange: (f: FilterValues) => void;
  onModeChange: (m: 'strict' | 'all') => void;
  onSortChange: (s: string) => void;
}

export function FilterPanel({ filters, mode, sortBy, onChange, onModeChange, onSortChange }: Props) {
  const update = useCallback((key: keyof FilterValues, val: number) => {
    onChange({ ...filters, [key]: val });
  }, [filters, onChange]);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-sm">Bộ lọc cổ phiếu</h2>
        <Button variant="outline" size="sm" onClick={() => onChange(DEFAULTS)}>Reset</Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <FilterSlider label={`PE tối đa: ${filters.peMax}`} min={1} max={50} step={1} value={filters.peMax} onChange={v => update('peMax', v)} />
        <FilterSlider label={`PB tối đa: ${filters.pbMax}`} min={0.5} max={10} step={0.5} value={filters.pbMax} onChange={v => update('pbMax', v)} />
        <FilterSlider label={`ROE tối thiểu: ${filters.roeMin}%`} min={5} max={40} step={1} value={filters.roeMin} onChange={v => update('roeMin', v)} />
        <FilterSlider label={`Tăng trưởng: ${filters.growthMin}%`} min={-10} max={50} step={5} value={filters.growthMin} onChange={v => update('growthMin', v)} />
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-gray-500">Chế độ:</span>
        <Button size="sm" variant={mode === 'strict' ? 'default' : 'outline'} onClick={() => onModeChange('strict')}>Lọc nghiêm</Button>
        <Button size="sm" variant={mode === 'all' ? 'default' : 'outline'} onClick={() => onModeChange('all')}>Tất cả + sắp xếp</Button>
        <span className="text-xs text-gray-500 ml-4">Sắp xếp:</span>
        {['score', 'roe', 'pe', 'volume'].map(s => (
          <Button key={s} size="sm" variant={sortBy === s ? 'default' : 'outline'} onClick={() => onSortChange(s)}>
            {s === 'score' ? 'Điểm' : s === 'roe' ? 'ROE' : s === 'pe' ? 'PE' : 'Khối lượng'}
          </Button>
        ))}
      </div>
    </div>
  );
}

function FilterSlider({ label, min, max, step, value, onChange }: {
  label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-xs">{label}</Label>
      <Slider min={min} max={max} step={step} value={[value]}
        onValueChange={([v]) => onChange(v)} className="w-full" />
    </div>
  );
}
