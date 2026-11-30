import pack from '@/data/medical-templates.json';

export type VarType = 'text' | 'number' | 'date' | 'select' | 'multiline';

export interface TemplateVariable {
  name: string;
  label_ar: string;
  label_en?: string;
  type: VarType;
  options?: string[];
  required?: boolean;
  example?: string;
}

export interface TableBlock {
  type: 'table';
  columns: { key: string; label: string }[];
  rows: string[][];
}

export interface FieldsBlock {
  type: 'fields';
  columns: number;
  items: [string, string][];
}

export interface CardBlock {
  type: 'card';
  name: string;
  specialty: string;
  clinic: string;
  lines: string[];
}

export type TemplateBlock =
  | { type: 'text'; value: string; style?: string }
  | { type: 'heading'; value: string }
  | { type: 'section'; title: string; value: string }
  | { type: 'signature'; left: string; right: string }
  | { type: 'disclaimer'; value: string }
  | FieldsBlock
  | TableBlock
  | CardBlock;

export interface MedicalTemplate {
  template_id: string;
  category: string;
  title_ar: string;
  title_en: string;
  variables: TemplateVariable[];
  layout_structure: { header: string[]; body: string[]; tables: string[]; footer: string[] };
  default_content: TemplateBlock[];
}

export interface TemplatePack {
  version: string;
  note: string;
  templates: MedicalTemplate[];
}

export const MEDICAL_PACK = pack as TemplatePack;
export const MEDICAL_TEMPLATES: MedicalTemplate[] = (pack as TemplatePack).templates;

export const CATEGORY_ORDER = ['كشف', 'مستندات', 'إدارة عيادة', 'حسابات'];

export function templatesByCategory(): { category: string; items: MedicalTemplate[] }[] {
  const map = new Map<string, MedicalTemplate[]>();
  for (const t of MEDICAL_TEMPLATES) {
    if (!map.has(t.category)) map.set(t.category, []);
    map.get(t.category)!.push(t);
  }
  return [...map.entries()]
    .sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a[0]);
      const ib = CATEGORY_ORDER.indexOf(b[0]);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    })
    .map(([category, items]) => ({ category, items }));
}

/** القيم الافتراضية للقالب: أمثلة المتغيرات + القيم المشتركة. */
export function defaultValues(t: MedicalTemplate): Record<string, string> {
  const out: Record<string, string> = {};
  for (const v of t.variables) out[v.name] = v.example ?? '';
  if (t.template_id === 'daily_summary_v1') {
    const n = (k: string) => Number(out[k] || 0) || 0;
    const net = n('visits_revenue') + n('consults_revenue') - n('expenses');
    if (!out.net_total) out.net_total = String(net);
  }
  return out;
}

/** تعبئة فورية: استبدال {{variable}} بالقيم. */
export function fillTemplate(text: string, values: Record<string, string>): string {
  return text.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, name: string) => {
    const v = values[name];
    return v === undefined || v === '' ? '—' : v;
  });
}

/** المتغيرات الناقصة (المطلوبة فقط). */
export function missingRequired(t: MedicalTemplate, values: Record<string, string>): string[] {
  return t.variables
    .filter((v) => v.required && !String(values[v.name] ?? '').trim())
    .map((v) => v.label_ar);
}

/** يحسب حقول يومية تلقائيًا (صافي اليوم) لو القالب فيه net_total. */
export function withComputed(t: MedicalTemplate, values: Record<string, string>): Record<string, string> {
  const out = { ...values };
  if (t.variables.some((v) => v.name === 'net_total')) {
    const n = (k: string) => Number(String(out[k] ?? '').replace(/[^\d.-]/g, '')) || 0;
    const net = n('visits_revenue') + n('consults_revenue') - n('expenses');
    if (!String(out.net_total ?? '').trim()) out.net_total = String(net);
  }
  return out;
}

/** نص عادي للمستند (للنسخ / Markdown / الطباعة النصية). */
export function templateToText(t: MedicalTemplate, values: Record<string, string>): string {
  const v = withComputed(t, values);
  const lines: string[] = [];
  for (const b of t.default_content) {
    if (b.type === 'text') lines.push(fillTemplate(b.value, v), '');
    else if (b.type === 'heading') lines.push(`## ${fillTemplate(b.value, v)}`, '');
    else if (b.type === 'section') lines.push(`### ${fillTemplate(b.title, v)}`, fillTemplate(b.value, v), '');
    else if (b.type === 'fields') {
      for (const [k, val] of b.items) {
        if (!k) continue;
        lines.push(`${k}: ${fillTemplate(val, v)}`);
      }
      lines.push('');
    } else if (b.type === 'table') {
      lines.push(`| ${b.columns.map((c) => c.label).join(' | ')} |`);
      lines.push(`| ${b.columns.map(() => '---').join(' | ')} |`);
      for (const r of b.rows) lines.push(`| ${r.map((cell) => fillTemplate(cell, v)).join(' | ')} |`);
      lines.push('');
    } else if (b.type === 'signature') {
      lines.push(`${fillTemplate(b.left, v)}        ${fillTemplate(b.right, v)}`, '');
    } else if (b.type === 'disclaimer') {
      lines.push(fillTemplate(b.value, v));
    } else if (b.type === 'card') {
      lines.push(fillTemplate(b.clinic, v), fillTemplate(b.name, v), fillTemplate(b.specialty, v));
      for (const l of b.lines) lines.push(fillTemplate(l, v));
      lines.push('');
    }
  }
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** مخطط JSON للمتغيرات، يُرسل للموديل كمرجع هيكلي للتوليد الذكي. */
/** حقول إدارية بتتظبط مرة واحدة من إعدادات العيادة، مش من الذكاء الاصطناعي. */
export const SETTING_VARS = new Set(['clinic_header', 'doctor_signature', 'disclaimer']);

export function aiVariables(t: MedicalTemplate): TemplateVariable[] {
  return t.variables.filter((v) => !SETTING_VARS.has(v.name));
}

export function templateJsonSchema(t: MedicalTemplate) {
  const properties: Record<string, { type: string; description?: string }> = {};
  for (const v of aiVariables(t)) {
    properties[v.name] = {
      type: 'string',
      description: `${v.label_ar}${v.example ? ` — مثال: ${v.example}` : ''}`,
    };
  }
  return {
    name: `fill_${t.template_id}`.replace(/[^a-zA-Z0-9_]/g, '_'),
    schema: {
      type: 'object',
      properties,
      // strict mode في Groq بيطلب كل الخصائص في required؛ الحقول الاختيارية ترجع "".
      required: aiVariables(t).map((v) => v.name),
      additionalProperties: false,
    },
  };
}

/** وصف هيكل القالب كنص، يُضمَّن في رسالة الموديل. */
export function templateBrief(t: MedicalTemplate): string {
  const vars = aiVariables(t)
    .map((v) => `- ${v.name} (${v.label_ar}، ${v.type}${v.required ? '، مطلوب' : ''})`)
    .join('\n');
  return `القالب: ${t.title_ar} (${t.title_en}) — التصنيف: ${t.category}
هيكل الصفحة: ترويسة (${t.layout_structure.header.join(' / ')}), جسم (${t.layout_structure.body.join(' / ')}), تذييل (${t.layout_structure.footer.join(' / ')}).
المتغيرات المطلوبة:
${vars}`;
}
