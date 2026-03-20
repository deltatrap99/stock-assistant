import { NextRequest, NextResponse } from 'next/server';
import { anthropic } from '@/lib/anthropic-ai-client-singleton';

export async function POST(req: NextRequest) {
  try {
    const { ticker, fundamentals, filters } = await req.json();

    const prompt = `Nhận xét ngắn gọn (2-3 câu tiếng Việt) về cổ phiếu ${ticker}: PE=${fundamentals.pe}, PB=${fundamentals.pb}, ROE=${fundamentals.roe?.toFixed(1)}%, tăng trưởng doanh thu=${fundamentals.revenueGrowth?.toFixed(1)}%, giá=${fundamentals.price}. Tiêu chí lọc: PE<${filters.peMax}, PB<${filters.pbMax}, ROE>${filters.roeMin}%.`;

    const response = await anthropic.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 256,
      messages: [{ role: 'user', content: prompt }],
    });

    const analysis = response.content[0].type === 'text' ? response.content[0].text : '';
    return NextResponse.json({ analysis });
  } catch {
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
