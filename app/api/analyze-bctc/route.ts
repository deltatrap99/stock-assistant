import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { anthropic } from '@/lib/anthropic-ai-client-singleton';

export async function POST(req: NextRequest) {
  try {
    const { pdf_base64, ticker } = await req.json();

    const systemPrompt = `Bạn là chuyên gia phân tích tài chính doanh nghiệp Việt Nam với 15 năm kinh nghiệm. Phân tích báo cáo tài chính theo framework: Tăng trưởng → Sinh lời → An toàn tài chính → Dòng tiền → Red flags.`;

    const userPrompt = `Phân tích báo cáo tài chính này${ticker ? ` của ${ticker}` : ''}. Trả về JSON với cấu trúc:
{
  "summary": "3 câu tóm tắt",
  "growth": { "score": 0-10, "notes": "string" },
  "profitability": { "score": 0-10, "notes": "string" },
  "safety": { "score": 0-10, "notes": "string" },
  "cashflow": { "score": 0-10, "notes": "string" },
  "red_flags": ["string"],
  "green_flags": ["string"],
  "recommendation": "Tiếp tục nghiên cứu hoặc Bỏ qua hoặc Cần thêm thông tin",
  "overall_score": 0-10
}
Chỉ trả về JSON, không có text khác.`;

    const messages: Anthropic.MessageParam[] = pdf_base64
      ? [
          {
            role: 'user',
            content: [
              {
                type: 'document',
                source: { type: 'base64', media_type: 'application/pdf', data: pdf_base64 },
              } as Anthropic.DocumentBlockParam,
              { type: 'text', text: userPrompt },
            ],
          },
        ]
      : [{ role: 'user', content: userPrompt }];

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      system: systemPrompt,
      messages,
    });

    const text = response.content[0].type === 'text' ? response.content[0].text : '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON found');
    const analysis = JSON.parse(jsonMatch[0]);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('BCTC analysis error:', error);
    return NextResponse.json({ error: 'Analysis failed' }, { status: 500 });
  }
}
