import { GeneratedDoc } from '@/types';
import { cellValue, DocHeader } from '../docPieces';

export default function ClassicView({ doc }: { doc: GeneratedDoc }) {
  return (
    <div>
      <DocHeader doc={doc} serif />
      <table className="w-full border-collapse text-right font-classic text-[15px]">
        <thead>
          <tr className="border-b-2 border-slate-800 dark:border-slate-300">
            {doc.columns.map((c) => (
              <th key={c.key} className="px-3 pb-2 font-bold text-slate-900 dark:text-slate-100">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {doc.rows.map((r, i) => (
            <tr
              key={r.id}
              className={`border-b border-slate-200 dark:border-slate-700 ${
                i % 2 ? 'bg-slate-50/60 dark:bg-slate-800/40' : ''
              }`}
            >
              {doc.columns.map((c) => (
                <td key={c.key} className="px-3 py-2.5 align-top text-slate-700 dark:text-slate-200">
                  {cellValue(doc, r, c.key, c.type)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
