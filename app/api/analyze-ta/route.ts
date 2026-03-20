import { NextRequest, NextResponse } from 'next/server';
import { anthropic } from '@/lib/anthropic-ai-client-singleton';

export async function POST(req: NextRequest) {
  try {
    const { ticker, candles, indicators } = await req.json();
    const last30 = candles.slice(-30);
    const lastIdx = last30.length - 1;

    const prompt = `Phân tích kỹ thuật cổ phiếu ${ticker}. Data 30 phiên gần nhất: ${JSON.stringify(last30)}. MA20=${indicators.ma20[lastIdx]?.toFixed(2)}, MA50=${indicators.ma50[lastIdx]?.toFixed(2)}, RSI=${indicators.rsi[lastIdx]?.toFixed(2)}, MACD histogram=${indicators.macd.histogram[lastIdx]?.toFixed(4)}. Cho ý kiến về xu hướng, vùng hỗ trợ/kháng cự, và điểm vào lệnh tối ưu. Tiếng Việt, ngắn gọn (150-200 từ).`;

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      messages: [{ role: 'user', content: prompt }],
    });

    const commentary = response.content[0].type === 'text' ? response.content[0].text : '';
    return NextResponse.json({ commentary });
  } catch (error) {
    console.error('TA analysis error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
