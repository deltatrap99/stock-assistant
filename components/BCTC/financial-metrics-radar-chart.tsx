'use client';
import { Radar, RadarChart as RC, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface Props {
  growth: number;
  profitability: number;
  safety: number;
  cashflow: number;
}

export function RadarChart({ growth, profitability, safety, cashflow }: Props) {
  const data = [
    { subject: 'Tăng trưởng', value: growth * 10 },
    { subject: 'Sinh lời', value: profitability * 10 },
    { subject: 'An toàn', value: safety * 10 },
    { subject: 'Dòng tiền', value: cashflow * 10 },
  ];

  return (
    <ResponsiveContainer width="100%" height={240}>
      <RC data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
        <Radar dataKey="value" stroke="#2563eb" fill="#2563eb" fillOpacity={0.3} />
      </RC>
    </ResponsiveContainer>
  );
}
