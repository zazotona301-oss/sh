import { DocKind, DocRow, GeneratedDoc, KIND_COLUMNS } from '@/types';
import { STATUS_OPTIONS } from '@/lib/programmaticGenerators';
import { MedicalTemplate, aiVariables, templateBrief, templateJsonSchema } from '@/lib/medical';

export interface AiSettings {
  endpoint: string;
  apiKey: string;
  model: string;
}

export const DEFAULT_AI_SETTINGS: AiSettings = {
  endpoint: 'https://api.groq.com/openai/v1/chat/completions',
  apiKey: '',
  model: 'openai/gpt-oss-120b',
};

/**
 * إعدادات وقت التشغيل: تطبيق الأندرويد بيحقن المفتاح في public/config.js
 * وقت البناء من GitHub secret، فالمستخدم مش محتاج يكتبه بنفسه.
 */
declare global {
  interface Window {
    __WRQ_CONFIG__?: { groqKey?: string; endpoint?: string; model?: string; proxy?: boolean };
  }
}

export function defaultAiSettings(): AiSettings {
  const cfg = (typeof window !== 'undefined' && window.__WRQ_CONFIG__) || {};
  if (cfg.proxy) {
    // وضع البروكسي: المفتاح على السيرفر، والواجهة بتكلم نفس الدومين.
    return {
      endpoint: cfg.endpoint || '/api/generate',
      apiKey: 'server',
      model: cfg.model || DEFAULT_AI_SETTINGS.model,
    };
  }
  return {
    endpoint: cfg.endpoint || DEFAULT_AI_SETTINGS.endpoint,
    apiKey: cfg.groqKey || DEFAULT_AI_SETTINGS.apiKey,
    model: cfg.model || DEFAULT_AI_SETTINGS.model,
  };
}

function isProxyEndpoint(endpoint: string): boolean {
  return endpoint.startsWith('/') || endpoint.includes('/api/generate');
}

const SYSTEM_PROMPT = `أنت مساعد يساعد المستخدم على تنظيم حياته اليومية.
أعد الرد بصيغة JSON فقط، بدون أي شرح أو علامات تنسيق، وفق البنية:
{"title":"عنوان قصير","subtitle":"وصف قصير","rows":[["قيمة","قيمة"],...]}
لا تضف أي نص خارج JSON.`;

const KIND_INSTRUCTIONS: Record<DocKind, string> = {
  plan: 'رتب النص في خطة ومتابعة مهام: الأعمدة هي [المهمة، اليوم/الموعد، الحالة (تم/قيد التنفيذ/لم يبدأ)، ملاحظات]. لو النص عن عيادة أو دكتور، حوّل كل بند لمهمة واضحة (كشف، متابعة، عمليات، تحاليل، تأكيد مواعيد) وحط المواعيد في عمود اليوم/الموعد.',
  summary: 'حوّل النص إلى ورقة ملخص وقراءة: الأعمدة هي [البند، التفاصيل، الأهمية (أساسي/مهم/ثانوي)].',
  expenses: 'حوّل النص إلى جدول مصاريف: الأعمدة هي [البند، الفئة، المبلغ (رقم فقط بالعملة المحلية)].',
  ideas: 'نظّم النص في ورقة أفكار: الأعمدة هي [الفكرة، التصنيف، الأولوية (مرتفعة/متوسطة/منخفضة)، ملاحظات].',
};

function extractJson(content: string): { title: string; subtitle: string; rows: string[][] } {
  const cleaned = content.replace(/```json|```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('لم يعد الذكاء الاصطناعي بصيغة صالحة.');
  const parsed = JSON.parse(cleaned.slice(start, end + 1));
  if (!Array.isArray(parsed.rows)) throw new Error('بنية الاستجابة غير صحيحة.');
  return parsed;
}

/**
 * طبقة موحدة لاستدعاء مزوّد الذكاء الاصطناعي.
 * المزوّد قابل للتبديل بالكامل من الإعدادات (الرابط + المفتاح + النموذج).
 */
export async function generateWithAi(
  kind: DocKind,
  rawText: string,
  settings: AiSettings
): Promise<GeneratedDoc> {
  const proxy = isProxyEndpoint(settings.endpoint);
  if (!proxy && !settings.apiKey.trim()) {
    throw new Error('لم يتم ضبط مفتاح مزوّد الذكاء الاصطناعي. افتح الإعدادات وأضفه أولاً.');
  }

  const userPrompt = `${KIND_INSTRUCTIONS[kind]}\n\nالنص المُدخل:\n${rawText}`;

  let response: Response;
  try {
    response = await fetch(settings.endpoint, {
      method: 'POST',
      headers: proxy
        ? { 'Content-Type': 'application/json' }
        : {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.apiKey}`,
          },
      body: JSON.stringify({
        model: settings.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.6,
      }),
    });
  } catch {
    throw new Error('تعذّر الاتصال بمزوّد الخدمة. تحقق من الرابط والاتصال ثم أعد المحاولة.');
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new Error('المفتاح غير صالح أو غير مصرح به. راجع الإعدادات.');
    }
    if (response.status === 429) {
      throw new Error('الخدمة مشغولة دلوقتي (حد الاستخدام). استنى دقيقة وجرب تاني.');
    }
    if (response.status === 404) {
      throw new Error('خدمة التوليد مش متاحة على الرابط الحالي. راجع الإعدادات.');
    }
    throw new Error(`أعاد المزوّد خطأ (الحالة ${response.status}). جرب تاني.`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') throw new Error('استجابة غير متوقعة من المزوّد.');

  const parsed = extractJson(content);
  const columns = KIND_COLUMNS[kind];
  const rows: DocRow[] = parsed.rows.slice(0, 60).map((values, i) => {
    const cells: Record<string, string> = {};
    columns.forEach((col, j) => {
      cells[col.key] = String(values[j] ?? '');
    });
    return { id: `ai-r${i + 1}-${Date.now()}`, cells };
  });

  if (!rows.length) throw new Error('لم ينتج المزوّد أي صفوف، أعد المحاولة بوصف أوضح.');

  return {
    id: `doc-ai-${Date.now()}`,
    kind,
    title: parsed.title?.trim() || 'مستند ذكي',
    subtitle: parsed.subtitle?.trim() || '',
    columns,
    rows,
    source: 'ai',
    createdAt: Date.now(),
  };
}

export { STATUS_OPTIONS };

/* ==========================================================================
 * توليد ذكي داخل قالب طبي: الموديل يرجّع قيم المتغيرات فقط، والتعبئة والطباعة
 * بيفضلوا برمجيين (نفس محرّك التعبئة الفوري) — فالقالب هو المرجع الهيكلي.
 * ========================================================================== */
export async function generateTemplateFill(
  template: MedicalTemplate,
  notes: string,
  settings: AiSettings
): Promise<Record<string, string>> {
  const proxy = isProxyEndpoint(settings.endpoint);
  if (!proxy && !settings.apiKey.trim()) {
    throw new Error('لم يتم ضبط مفتاح مزوّد الذكاء الاصطناعي. افتح الإعدادات وأضفه أولاً.');
  }

  const messages = [
    {
      role: 'system',
      content: `أنت مساعد طبيب مصري محترف يملأ قوالب طبية بالعربية الفصحى المبسطة (مع الاحتفاظ بالمصطلحات الطبية الإنجليزية بين قوسين عند الحاجة).
أعد JSON فقط يحتوي على مفاتيح المتغيرات المطلوبة، كل قيمة نصية جاهزة للطباعة.
قواعد:
- لا تخترع بيانات للمريض (اسم، سن، رقم ملف، تاريخ) غير موجودة في الملاحظات؛ اتركها سلسلة فارغة "".
- اكتب الشكوى والفحص والتشخيص والخطة بإيجاز مهني، بدون حشو.
- في خطة العلاج اذكر الأدوية بالاسم والجرعة والتكرار والمدة عند توفرها.
- لا تضف أي مفاتيح غير المذكورة.`,
    },
    {
      role: 'user',
      content: `${templateBrief(template)}\n\nملاحظات الطبيب المختصرة:\n${notes.trim()}`,
    },
  ];

  let response: Response;
  try {
    response = await fetch(settings.endpoint, {
      method: 'POST',
      headers: proxy
        ? { 'Content-Type': 'application/json' }
        : { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey}` },
      body: JSON.stringify({
        model: settings.model,
        messages,
        temperature: 0.3,
        json_schema: templateJsonSchema(template),
      }),
    });
  } catch {
    throw new Error('تعذّر الاتصال بمزوّد الخدمة. تحقق من الاتصال ثم أعد المحاولة.');
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('المفتاح غير صالح أو غير مصرح به. راجع الإعدادات.');
    if (response.status === 429) throw new Error('الخدمة مشغولة دلوقتي (حد الاستخدام). استنى دقيقة وجرب تاني.');
    if (response.status === 404) throw new Error('خدمة التوليد مش متاحة على الرابط الحالي. راجع الإعدادات.');
    throw new Error(`أعاد المزوّد خطأ (الحالة ${response.status}). جرب تاني.`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string') throw new Error('استجابة غير متوقعة من المزوّد.');

  const cleaned = content.replace(/```json|```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('لم يعد الذكاء الاصطناعي بصيغة صالحة، أعد المحاولة.');

  const parsed = JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
  const out: Record<string, string> = {};
  for (const v of aiVariables(template)) {
    const raw = parsed[v.name];
    if (raw === undefined || raw === null) continue;
    out[v.name] = String(raw).trim();
  }
  if (!Object.keys(out).length) throw new Error('لم يرجّع الموديل أي قيم للقالب، جرّب ملاحظات أوضح.');
  return out;
}
