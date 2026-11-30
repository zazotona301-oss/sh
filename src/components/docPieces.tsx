import { GeneratedDoc, DocRow } from '@/types';

export function sumNumericColumn(doc: GeneratedDoc, key: string): number | null {
  const col = doc.columns.find((c) => c.key === key);
  if (!col || col.type !== 'number') return null;
  const total = doc.rows.reduce((acc, r) => acc + (parseFloat(r.cells[key]) || 0), 0);
  return doc.rows.some((r) => r.cells[key]) ? total : null;
}

export function formatNumber(n: number): string {
  return n.toLocaleString('ar-EG', { maximumFractionDigits: 2 });
}

const STATUS_STYLES: Record<string, string> = {
  'تم': 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
  'قيد التنفيذ': 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  'لم يبدأ': 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  'أساسي': 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
  'مهم': 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  'ثانوي': 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  'مرتفعة': 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
  'متوسطة': 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  'منخفضة': 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
};

export function StatusBadge({ value }: { value: string }) {
  if (!value) return <span className="text-slate-300">—</span>;
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
        STATUS_STYLES[value] ?? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-200'
      }`}
    >
      {value}
    </span>
  );
}

export function cellValue(doc: GeneratedDoc, row: DocRow, key: string, type: string) {
  const raw = row.cells[key] ?? '';
  if (type === 'status') return <StatusBadge value={raw} />;
  if (type === 'number' && raw) return formatNumber(parseFloat(raw) || 0);
  return raw || '—';
}

export function DocHeader({ doc, serif }: { doc: GeneratedDoc; serif?: boolean }) {
  return (
    <div className="mb-5 border-b border-slate-200 pb-4 dark:border-slate-700">
      <h2 className={`text-2xl font-extrabold text-slate-800 dark:text-slate-100 ${serif ? 'font-classic' : ''}`}>
        {doc.title}
      </h2>
      {doc.subtitle && (
        <p className={`mt-1 text-sm text-slate-500 dark:text-slate-400 ${serif ? 'font-classic' : ''}`}>
          {doc.subtitle}
        </p>
      )}
    </div>
  );
}
