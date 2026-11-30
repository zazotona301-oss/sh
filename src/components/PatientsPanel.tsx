import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Download,
  FileDown,
  HardDriveDownload,
  HardDriveUpload,
  Loader2,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import {
  Patient,
  addPatient,
  backupJson,
  deletePatient,
  importBackup,
  lastBackupAt,
  loadPatients,
  markBackupDone,
  saveTextFile,
  searchPatients,
  toCsv,
} from '@/lib/patients';
import { saveElementPdf } from '@/lib/pdf';
import IconTile from '@/components/ui/IconTile';

const emptyForm = { full_name: '', phone: '', age: '', sex: 'ذكر', complaint: '', notes: '' };

export default function PatientsPanel() {
  const [list, setList] = useState<Patient[]>(loadPatients);
  const [form, setForm] = useState({ ...emptyForm });
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [busy, setBusy] = useState('');
  const [importText, setImportText] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [lastBackup, setLastBackup] = useState<string | null>(lastBackupAt());
  const fileRef = useRef<HTMLInputElement>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const shown = useMemo(() => searchPatients(list, query), [list, query]);

  const refresh = () => setList(loadPatients());

  const submit = () => {
    setError('');
    setOk('');
    if (!form.full_name.trim()) {
      setError('اسم المريض مطلوب.');
      return;
    }
    const created = addPatient({ ...form, full_name: form.full_name.trim() });
    setForm({ ...emptyForm });
    refresh();
    setOk(`تم حفظ ${created.full_name} على الجهاز — رقم الملف ${created.code}`);
  };

  const stamp = () => new Date().toISOString().slice(0, 10);

  const exportCsv = () => {
    const target = saveTextFile(`warakati-patients-${stamp()}.csv`, toCsv(list), 'text/csv;charset=utf-8');
    markBackupDone();
    setLastBackup(lastBackupAt());
    setOk(target === 'android' ? 'الملف اتحفظ في Downloads على الموبايل.' : 'الملف اتنزّل على جهازك.');
  };

  const exportJson = () => {
    const target = saveTextFile(`warakati-patients-${stamp()}.json`, backupJson(list), 'application/json');
    markBackupDone();
    setLastBackup(lastBackupAt());
    setOk(target === 'android' ? 'نسخة JSON اتحفظت في Downloads.' : 'نسخة JSON اتنزّلت على جهازك.');
  };

  const exportPdf = async () => {
    if (!printRef.current) return;
    setBusy('pdf');
    setError('');
    try {
      const target = await saveElementPdf(printRef.current, `سجل المرضى ورقتي ${stamp()}`, {
        title: 'سجل المرضى — ورقتي',
      });
      markBackupDone();
      setLastBackup(lastBackupAt());
      setOk(target === 'android' ? 'PDF اتحفظ في Downloads على الموبايل.' : 'PDF اتنزّل على جهازك.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر إنشاء PDF.');
    } finally {
      setBusy('');
    }
  };

  const doImport = (text: string) => {
    setError('');
    setOk('');
    try {
      const res = importBackup(text);
      refresh();
      setShowImport(false);
      setImportText('');
      setOk(`اتضاف ${res.added} مريض${res.skipped ? `، واتجاهل ${res.skipped} مكرر أو غير صالح` : ''}. الإجمالي ${res.total}.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر الاستيراد.');
    }
  };

  const onPickFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    doImport(text);
  };

  const remove = (p: Patient) => {
    deletePatient(p.id);
    refresh();
    setOk(`اتمسح ${p.full_name} (${p.code}) من الجهاز.`);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-2 flex items-center gap-2 text-base font-extrabold text-slate-800 dark:text-slate-100">
          <IconTile icon={UserPlus} tone="rose" size="sm" /> تسجيل مريض جديد
        </h3>
        <p className="mb-3 flex items-start gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Check className="mt-0.5 size-3.5 shrink-0" />
          البيانات تتحفظ على جهازك هو بس (جوه التطبيق) — مفيش سيرفر ومفيش رقم سري. اعمل نسخة احتياطية من وقت للتاني.
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-slate-500">اسم المريض *</span>
            <input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              placeholder="محمد علي"
            />
          </label>
          <label>
            <span className="mb-1 block text-xs font-bold text-slate-500">الموبايل</span>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              placeholder="0100 000 0000"
            />
          </label>
          <label>
            <span className="mb-1 block text-xs font-bold text-slate-500">السن</span>
            <input
              type="number"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              placeholder="34"
            />
          </label>
          <label>
            <span className="mb-1 block text-xs font-bold text-slate-500">النوع</span>
            <select
              value={form.sex}
              onChange={(e) => setForm({ ...form, sex: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option>ذكر</option>
              <option>أنثى</option>
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-slate-500">الشكوى / سبب الزيارة</span>
            <textarea
              value={form.complaint}
              onChange={(e) => setForm({ ...form, complaint: e.target.value })}
              rows={2}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              placeholder="ألم بالبطن من يومين مع غثيان"
            />
          </label>
          <label className="sm:col-span-2">
            <span className="mb-1 block text-xs font-bold text-slate-500">ملاحظات</span>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              placeholder="حساسية من البنسلين"
            />
          </label>
        </div>

        <button
          onClick={submit}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-l from-rose-500 to-pink-600 py-3 text-sm font-extrabold text-white shadow-md shadow-rose-500/25 transition-all hover:brightness-105"
        >
          <UserPlus className="size-4" /> احفظ المريض
        </button>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </p>
        )}
        {ok && (
          <p className="mt-3 flex items-start gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Check className="mt-0.5 size-4 shrink-0" /> {ok}
          </p>
        )}

        <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-600">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-600 dark:text-slate-300">
            <IconTile icon={HardDriveDownload} tone="amber" size="sm" /> نسخة احتياطية
          </p>
          <p className="mb-2 text-[11px] text-slate-400">
            {lastBackup ? `آخر نسخة: ${new Date(lastBackup).toLocaleString('ar-EG')}` : 'لسه ما عملتش نسخة احتياطية.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportPdf}
              disabled={busy === 'pdf' || !list.length}
              className="flex items-center gap-1 rounded-lg bg-gradient-to-l from-rose-500 to-red-600 px-3 py-2 text-xs font-bold text-white shadow-sm shadow-rose-500/25 hover:brightness-105 disabled:opacity-50"
            >
              {busy === 'pdf' ? <Loader2 className="size-3.5 animate-spin" /> : <FileDown className="size-3.5" />} PDF
            </button>
            <button
              onClick={exportCsv}
              disabled={!list.length}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="size-3.5 text-emerald-500" /> CSV
            </button>
            <button
              onClick={exportJson}
              disabled={!list.length}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Download className="size-3.5 text-amber-500" /> JSON
            </button>
            <button
              onClick={() => setShowImport((v) => !v)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <HardDriveUpload className="size-3.5 text-sky-500" /> استرجاع
            </button>
          </div>

          {showImport && (
            <div className="mt-3 space-y-2">
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => onPickFile(e.target.files?.[0])}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                اختار ملف JSON من الجهاز
              </button>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={4}
                placeholder="أو الصق محتوى نسخة JSON هنا"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              />
              <button
                onClick={() => doImport(importText)}
                disabled={!importText.trim()}
                className="w-full rounded-lg bg-teal-600 px-3 py-2 text-xs font-bold text-white hover:bg-teal-700 disabled:opacity-50"
              >
                استورد من النص
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">
            المرضى على الجهاز ({list.length})
          </h3>
        </div>

        <div className="mb-3 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو الموبايل أو رقم الملف"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
          <span className="grid place-items-center rounded-xl bg-slate-800 px-3 text-white dark:bg-slate-700">
            <Search className="size-4" />
          </span>
        </div>

        {shown.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-600">
            {list.length ? 'مفيش نتائج للبحث.' : 'لسه مفيش مرضى مسجلين على الجهاز.'}
          </p>
        ) : (
          <div className="space-y-2">
            {shown.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-slate-800 dark:text-slate-100">{p.full_name}</p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {p.code}
                    </span>
                    <button
                      onClick={() => remove(p)}
                      className="rounded-md p-1 text-slate-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      aria-label={`حذف ${p.full_name}`}
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {[p.age && `${p.age} سنة`, p.sex, p.phone].filter(Boolean).join(' • ')}
                </p>
                {p.complaint && <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">الشكوى: {p.complaint}</p>}
                <p className="mt-1 text-[11px] text-slate-400">{new Date(p.created_at).toLocaleString('ar-EG')}</p>
              </div>
            ))}
          </div>
        )}

        {list.length > 0 && (
          <p className="mt-3 flex items-start gap-1 rounded-xl bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
            البيانات على الجهاز بس: لو مسحت التطبيق أو غيّرت الموبايل تروح. اعمل PDF/JSON كل فترة.
          </p>
        )}
      </div>

      {/* نسخة مطبوعة/PDF من كل السجلات — مخفية على الشاشة */}
      <div className="pointer-events-none fixed -left-[9999px] top-0" aria-hidden>
        <div ref={printRef} dir="rtl" className="w-[794px] bg-white p-8 text-slate-900">
          <p className="border-b-2 border-teal-600 pb-2 text-center text-sm font-extrabold text-teal-800">
            سجل المرضى — ورقتي
          </p>
          <h2 className="mt-2 text-center text-xl font-extrabold">قائمة المرضى</h2>
          <p className="mt-1 text-center text-xs text-slate-500">
            تاريخ الطباعة: {new Date().toLocaleString('ar-EG')} — عدد المرضى: {list.length}
          </p>
          <table className="mt-4 w-full border-collapse text-[11px]">
            <thead>
              <tr className="bg-teal-50">
                <th className="border border-slate-300 px-2 py-1 text-right">رقم الملف</th>
                <th className="border border-slate-300 px-2 py-1 text-right">الاسم</th>
                <th className="border border-slate-300 px-2 py-1 text-right">السن</th>
                <th className="border border-slate-300 px-2 py-1 text-right">النوع</th>
                <th className="border border-slate-300 px-2 py-1 text-right">الموبايل</th>
                <th className="border border-slate-300 px-2 py-1 text-right">الشكوى</th>
                <th className="border border-slate-300 px-2 py-1 text-right">ملاحظات</th>
                <th className="border border-slate-300 px-2 py-1 text-right">التاريخ</th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td className="border border-slate-300 px-2 py-1 font-mono">{p.code}</td>
                  <td className="border border-slate-300 px-2 py-1 font-bold">{p.full_name}</td>
                  <td className="border border-slate-300 px-2 py-1">{p.age}</td>
                  <td className="border border-slate-300 px-2 py-1">{p.sex}</td>
                  <td className="border border-slate-300 px-2 py-1">{p.phone}</td>
                  <td className="border border-slate-300 px-2 py-1">{p.complaint}</td>
                  <td className="border border-slate-300 px-2 py-1">{p.notes}</td>
                  <td className="border border-slate-300 px-2 py-1">
                    {new Date(p.created_at).toLocaleDateString('ar-EG')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
