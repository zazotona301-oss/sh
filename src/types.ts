export type DocKind = 'plan' | 'summary' | 'expenses' | 'ideas';

export type CellType = 'text' | 'number' | 'status';

export type ThemeId = 'classic' | 'cards' | 'compact' | 'print';

export type DocSource = 'instant' | 'ai';

export interface DocColumn {
  key: string;
  label: string;
  type: CellType;
}

export interface DocRow {
  id: string;
  cells: Record<string, string>;
}

export interface GeneratedDoc {
  id: string;
  kind: DocKind;
  title: string;
  subtitle: string;
  columns: DocColumn[];
  rows: DocRow[];
  source: DocSource;
  createdAt: number;
}

export interface AiSettings {
  endpoint: string;
  apiKey: string;
  model: string;
}

export const KIND_LABELS: Record<DocKind, string> = {
  plan: 'خطة ومتابعة',
  summary: 'ملخص وقراءة',
  expenses: 'مصاريف وميزانية',
  ideas: 'أفكار وتنظيم',
};

export const THEME_LABELS: Record<ThemeId, string> = {
  classic: 'كلاسيكي أنيق',
  cards: 'بطاقات حديثة',
  compact: 'جدول مضغوط',
  print: 'طباعة نظيفة',
};

export const KIND_COLUMNS: Record<DocKind, DocColumn[]> = {
  plan: [
    { key: 'task', label: 'المهمة', type: 'text' },
    { key: 'day', label: 'اليوم / الموعد', type: 'text' },
    { key: 'status', label: 'الحالة', type: 'status' },
    { key: 'note', label: 'ملاحظات', type: 'text' },
  ],
  summary: [
    { key: 'point', label: 'البند', type: 'text' },
    { key: 'detail', label: 'التفاصيل', type: 'text' },
    { key: 'status', label: 'الأهمية', type: 'status' },
  ],
  expenses: [
    { key: 'item', label: 'البند', type: 'text' },
    { key: 'category', label: 'الفئة', type: 'text' },
    { key: 'amount', label: 'المبلغ', type: 'number' },
  ],
  ideas: [
    { key: 'idea', label: 'الفكرة', type: 'text' },
    { key: 'category', label: 'التصنيف', type: 'text' },
    { key: 'status', label: 'الأولوية', type: 'status' },
    { key: 'note', label: 'ملاحظات', type: 'text' },
  ],
};
