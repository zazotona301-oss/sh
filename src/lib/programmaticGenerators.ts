import { DocKind, DocRow, GeneratedDoc, KIND_COLUMNS } from '@/types';

export interface InstantInput {
  kind: DocKind;
  title: string;
  subtitle: string;
  rawText: string;
}

export interface SeedRow {
  [columnKey: string]: string;
}

export interface DemoDataset {
  title: string;
  subtitle: string;
  rows: SeedRow[];
}

/**
 * بيانات تجريبية جاهزة لكل نوع من المستندات، تُستخدم عند غياب نص حر.
 * لإضافة نوع جديد: أضف أعمدته في KIND_COLUMNS وبياناته هنا.
 */
export const DEMO_DATASETS: Record<DocKind, DemoDataset> = {
  plan: {
    title: 'خطة الأسبوع',
    subtitle: 'متابعة المهام اليومية',
    rows: [
      { task: 'قراءة 30 صفحة', day: 'السبت', status: 'تم', note: 'كتاب الإعراب الميسر' },
      { task: 'رياضة صباحية', day: 'الأحد', status: 'تم', note: 'المشي 20 دقيقة' },
      { task: 'ترديد حفظ القرآن', day: 'الاثنين', status: 'قيد التنفيذ', note: 'جزء عمّ' },
      { task: 'ترتيب المكتب', day: 'الثلاثاء', status: 'لم يبدأ', note: '' },
      { task: 'مراجعة المصاريف', day: 'الأربعاء', status: 'لم يبدأ', note: 'تطبيق ورقتي' },
      { task: 'كتابة ملخص الكتاب', day: 'الخميس', status: 'قيد التنفيذ', note: 'الفصل الثالث' },
      { task: 'تخطيط الأسبوع القادم', day: 'الجمعة', status: 'لم يبدأ', note: '' },
    ],
  },
  summary: {
    title: 'ملخص قراءة',
    subtitle: 'أهم النقاط من الكتاب الحالي',
    rows: [
      { point: 'التعريف بالكتاب', detail: 'مقدمة عن المؤلف وسبب التأليف', status: 'أساسي' },
      { point: 'الفكرة الرئيسية', detail: 'كل فصل يبني على الفكرة التي قبله', status: 'أساسي' },
      { point: 'مثال تطبيقي', detail: 'قصة عن التغيير التدريجي في العادات', status: 'مهم' },
      { point: 'أقواس مشهورة', detail: 'ثلاث عبارات للتوثيق المرجعي', status: 'مهم' },
      { point: 'ما فهمته بوضوح', detail: 'شرح مبسط دون تعقيد', status: 'ثانوي' },
    ],
  },
  expenses: {
    title: 'مصاريف الشهر',
    subtitle: 'تتبع الإنفاق حسب الفئة',
    rows: [
      { item: 'سوق البقالة', category: 'طعام', amount: '850' },
      { item: 'وقود السيارة', category: 'مواصلات', amount: '300' },
      { item: 'اشتراك النت', category: 'فواتير', amount: '120' },
      { item: 'هدية عيد ميلاد', category: 'مناسبات', amount: '150' },
      { item: 'قهوة وكتب', category: 'ترفيه', amount: '95' },
      { item: 'أدوية', category: 'صحة', amount: '75' },
    ],
  },
  ideas: {
    title: 'دفتر الأفكار',
    subtitle: 'تجميع وتنظيم الأفكار المتفرقة',
    rows: [
      { idea: 'تطبيق لتنظيم الروتين الصباحي', category: 'مشاريع', status: 'مرتفعة', note: 'دراسة المنافسين' },
      { idea: 'كتابة سلسلة مقالات عن الإنتاجية', category: 'كتابة', status: 'متوسطة', note: '3 مقالات' },
      { idea: 'قناة توثيق يومية قصيرة', category: 'محتوى', status: 'مرتفعة', note: '' },
      { idea: 'دورة مجانية للأصدقاء', category: 'تعليم', status: 'منخفضة', note: 'لاحقاً' },
      { idea: 'جدول أسبوعي للعائلة', category: 'تنظيم', status: 'متوسطة', note: 'قابل للطباعة' },
    ],
  },
};

export const STATUS_OPTIONS: Record<string, string[]> = {
  'خطة ومتابعة': ['تم', 'قيد التنفيذ', 'لم يبدأ'],
  'ملخص وقراءة': ['أساسي', 'مهم', 'ثانوي'],
  'مصاريف وميزانية': [],
  'أفكار وتنظيم': ['مرتفعة', 'متوسطة', 'منخفضة'],
};

function parseLines(rawText: string): string[] {
  return rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
}

/**
 * يحوّل النص الحر (كل سطر = صف، القيم مفصولة بفاصلة أو شرطة -)
 * إلى صفوف منظمة حسب أعمدة نوع المستند.
 */
export function parseRowsFromText(kind: DocKind, rawText: string): DocRow[] {
  const columns = KIND_COLUMNS[kind];
  return parseLines(rawText).map((line, i) => {
    const parts = line.split(/\s*[,،|]\s*|\s+-\s+/);
    const cells: Record<string, string> = {};
    columns.forEach((col, j) => {
      cells[col.key] = parts[j]?.trim() ?? '';
    });
    return { id: `r${i + 1}-${Date.now()}`, cells };
  });
}

export function seedRows(kind: DocKind): DocRow[] {
  return DEMO_DATASETS[kind].rows.map((cells, i) => ({
    id: `r${i + 1}-${Math.random().toString(36).slice(2, 8)}`,
    cells: { ...cells },
  }));
}

/**
 * محرك التوليد البرمجي الفوري: يعمل بلا شبكة وبضغطة زر واحدة.
 * يستخدم النص الحر إن وُجد، وإلا يولّد بيانات تجريبية جاهزة.
 */
export function generateInstantDoc(input: InstantInput): GeneratedDoc {
  const { kind, title, subtitle, rawText } = input;
  const rows = rawText.trim() ? parseRowsFromText(kind, rawText) : seedRows(kind);
  const demo = DEMO_DATASETS[kind];
  return {
    id: `doc-${Date.now()}`,
    kind,
    title: title.trim() || demo.title,
    subtitle: subtitle.trim() || demo.subtitle,
    columns: KIND_COLUMNS[kind],
    rows,
    source: 'instant',
    createdAt: Date.now(),
  };
}
