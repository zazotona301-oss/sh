import { GeneratedDoc } from '@/types';
import { cellValue, formatNumber, sumNumericColumn } from '../docPieces';

export default function PrintView({ doc }: { doc: GeneratedDoc }) {
  const totalKey = doc.columns.find((c) => c.type === 'number')?.key;
  const total = totalKey ? sumNumericColumn(doc, totalKey) : null;

  return (
    <div className="text-slate-900">
      <div className="mb-6 border-b-2 border-slate-900 pb-3">
        <h2 className="text-3xl font-classic font-bold">{doc.title}</h2>
        {doc.subtitle && <p className="mt-1 font-classic text-slate-600">{doc.subtitle}</p>}
      </div>
      <table className="w-full border-collapse font-classic text-[15px]">
        <thead>
          <tr className="border-y border-slate-900">
            {doc.columns.map((c) => (
              <th key={c.key} className="px-3 py-2 text-right font-bold">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((r) => (
            <tr key={r.id} className="border-b border-slate-300">
              {doc.columns.map((c) => (
                <td key={c.key} className="px-3 py-2 align-top">
                  {cellValue(doc, r, c.key, c.type)}
                </td>
              ))}
            </tr>
          ))}
          {total !== null && totalKey && (
            <tr className="border-b-2 border-slate-900 font-bold">
              <td colSpan={doc.columns.length - 1} className="px-3 py-2 text-left">
                الإجمالي
              </td>
              <td className="px-3 py-2">{formatNumber(total)}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
