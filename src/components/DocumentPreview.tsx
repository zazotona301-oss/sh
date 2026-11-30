import { GeneratedDoc, ThemeId } from '@/types';
import { formatNumber, sumNumericColumn } from './docPieces';
import ClassicView from './themes/ClassicView';
import CardsView from './themes/CardsView';
import CompactView from './themes/CompactView';
import PrintView from './themes/PrintView';

interface Props {
  doc: GeneratedDoc | null;
  theme: ThemeId;
}

export default function DocumentPreview({ doc, theme }: Props) {
  if (!doc) {
    return (
      <div className="flex h-full min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center dark:border-slate-700">
        <span className="text-4xl">📄</span>
        <p className="font-bold text-slate-500 dark:text-slate-300">لا توجد معاينة بعد</p>
        <p className="text-sm text-slate-400 dark:text-slate-500">
          اختر نوع المستند ثم اضغط زر التوليد لتظهر الورقة هنا.
        </p>
      </div>
    );
  }

  const totalKey = doc.columns.find((c) => c.type === 'number')?.key;
  const total = totalKey ? sumNumericColumn(doc, totalKey) : null;

  const totalLine =
    total !== null && totalKey ? (
      <p className="mt-4 rounded-lg bg-slate-100 px-4 py-2 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200 no-print">
        الإجمالي: {formatNumber(total)}
      </p>
    ) : null;

  const views: Record<ThemeId, JSX.Element> = {
    classic: <ClassicView doc={doc} />,
    cards: <CardsView doc={doc} />,
    compact: <CompactView doc={doc} />,
    print: <PrintView doc={doc} />,
  };

  return (
    <div>
      <div
        id="printable"
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-paper dark:border-slate-700 dark:bg-slate-900"
      >
        {views[theme]}
        {theme !== 'print' && totalLine}
      </div>
      <div className="no-print">{theme === 'print' && totalLine}</div>
    </div>
  );
}
