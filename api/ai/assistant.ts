import { GoogleGenAI } from '@google/genai';

/**
 * DENHUB V7.0 — Optional Server-Side Gemini Assistant (/api/ai/assistant)
 *
 * Strictly follows safety & privacy boundaries:
 * - Optional: returns HTTP 503 { ok: false, configured: false, status: 'NOT_CONFIGURED' } when GEMINI_API_KEY is unset.
 * - Never exposes GEMINI_API_KEY to browsers; never asks users to paste keys in UI.
 * - Uses @google/genai Interactions API (ai.interactions.create) with model 'gemini-helium' and store: false.
 * - Blocks clinical diagnosis, prescriptions, and personal patient identifiers before calling any external API.
 */

export const AI_SAFETY_SYSTEM_INSTRUCTION = `
You are DENHUB Assistant, a dental education and clinic-operations helper.
Strict rules:
1. Provide ONLY general oral health education, platform navigation, appointment preparation tips, or anonymized operations guidance.
2. NEVER diagnose diseases, NEVER interpret X-rays or lab results, NEVER prescribe medications or dosages, and NEVER replace a licensed dentist.
3. If the user describes severe pain, swelling, fever, bleeding, or trauma, immediately advise seeking urgent in-person dental or emergency medical care.
4. Respond concisely in the same language as the user (Vietnamese or English). Keep responses under 180 words.
5. Do not request or echo sensitive personal/patient identifiers.
`.trim();

const CLINICAL_RISK_PATTERN =
  /(chẩn đoán|kê đơn|uống thuốc gì|liều lượng|đơn thuốc|kháng sinh|diagnos|prescrib|dosage|antibiotic|medication for)/i;

const PII_PATTERN =
  /(\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b|\b(?:\+?84|0)[3-9]\d{8}\b|\b\d{9,12}\b|\b[A-Z]\d{2}(?:\.\d{1,2})?\b)/gi;

export function detectClinicalRiskOrPii(text: string): {
  clinicalRisk: boolean;
  piiRedactedText: string;
  hadPii: boolean;
} {
  const clinicalRisk = CLINICAL_RISK_PATTERN.test(text);
  const hadPii = PII_PATTERN.test(text);
  PII_PATTERN.lastIndex = 0;
  const piiRedactedText = text.replace(PII_PATTERN, '[REDACTED]');
  return { clinicalRisk, piiRedactedText, hadPii };
}

interface ServerlessReq {
  method?: string;
  body?: { prompt?: unknown; locale?: unknown };
}

interface ServerlessRes {
  status: (code: number) => ServerlessRes;
  json: (payload: Record<string, unknown>) => void;
  setHeader: (name: string, value: string) => void;
}

export default async function handler(req: ServerlessReq, res: ServerlessRes): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const rawPrompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  const locale = req.body?.locale === 'en' ? 'en' : 'vi';

  if (rawPrompt.length < 2 || rawPrompt.length > 1200) {
    res.status(400).json({
      ok: false,
      error: locale === 'vi' ? 'Nội dung câu hỏi cần từ 2 đến 1.200 ký tự.' : 'Prompt must be between 2 and 1,200 characters.',
    });
    return;
  }

  const check = detectClinicalRiskOrPii(rawPrompt);
  if (check.clinicalRisk) {
    res.status(200).json({
      ok: true,
      blockedBySafety: true,
      source: 'safety_guard',
      reply:
        locale === 'vi'
          ? 'DENHUB AI chỉ hỗ trợ giáo dục sức khỏe răng miệng và hướng dẫn sử dụng nền tảng. Hệ thống không chẩn đoán bệnh, không kê đơn thuốc hoặc thay thế bác sĩ. Nếu bạn đang đau dữ dội, sưng hoặc chảy máu, vui lòng đến cơ sở nha khoa gần nhất để được thăm khám trực tiếp.'
          : 'DENHUB AI provides only general oral health education and platform guidance. It cannot diagnose conditions, prescribe medication, or replace a licensed dentist. For severe pain, swelling, or bleeding, please visit a dental clinic promptly.',
    });
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || /^YOUR_/i.test(apiKey)) {
    res.status(503).json({
      ok: false,
      configured: false,
      status: 'NOT_CONFIGURED',
      error:
        locale === 'vi'
          ? 'Trợ lý Gemini tùy chọn chưa được kích hoạt trên máy chủ. Ứng dụng vẫn hoạt động bình thường với hướng dẫn an toàn cục bộ.'
          : 'Optional Gemini assistant is not configured on the server. Core app features continue working normally.',
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: check.piiRedactedText,
      system_instruction: AI_SAFETY_SYSTEM_INSTRUCTION,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        ok: false,
        error: locale === 'vi' ? 'Không nhận được phản hồi từ dịch vụ AI.' : 'Empty response received from AI service.',
      });
      return;
    }

    res.status(200).json({
      ok: true,
      configured: true,
      source: 'gemini_server',
      piiRedacted: check.hadPii,
      reply,
    });
  } catch (err) {
    const statusCode = (err as { status?: number })?.status;
    res.status(statusCode === 429 ? 429 : 502).json({
      ok: false,
      configured: true,
      error:
        locale === 'vi'
          ? 'Dịch vụ AI tạm thời không phản hồi. Vui lòng thử lại sau.'
          : 'AI service is temporarily unavailable. Please try again later.',
    });
  }
}
