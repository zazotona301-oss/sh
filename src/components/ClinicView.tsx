import { useMemo, useRef, useState } from 'react';
import {
  Bot,
  CalendarClock,
  Check,
  ClipboardList,
  Copy,
  FileDown,
  FileText,
  FlaskConical,
  HeartPulse,
  IdCard,
  Loader2,
  Pill,
  Printer,
  ReceiptText,
  ScrollText,
  Send,
  Stethoscope,
  UserPlus,
  Wallet,
} from 'lucide-react';
import { AiSettings, generateTemplateFill } from '@/lib/aiService';
import {
  MedicalTemplate,
  SETTING_VARS,
  TemplateBlock,
  MEDICAL_TEMPLATES,
  fillTemplate,
  missingRequired,
  templatesByCategory,
  withComputed,
} from '@/lib/medical';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import PatientsPanel from '@/components/PatientsPanel';
import { saveElementPdf } from '@/lib/pdf';
import { TONES, Tone } from '@/lib/look';
import IconTile from '@/components/ui/IconTile';

const VALUES_KEY = 'wrq-clinic-values-v2';

/** أيقونة ولون لكل قالب — الاسم مطابق لـtemplate_id */
const TPL_STYLE: Record<string, { icon: typeof FileText; tone: Tone }> = {
  soap_note_v1: { icon: Stethoscope, tone: 'teal' },
  vitals_sheet_v1: { icon: HeartPulse, tone: 'rose' },
  prescription_v1: { icon: Pill, tone: 'indigo' },
  lab_radiology_request_v1: { icon: FlaskConical, tone: 'violet' },
  medical_report_v1: { icon: ScrollText, tone: 'sky' },
  referral_sick_leave_v1: { icon: Send, tone: 'orange' },
  patient_instructions_v1: { icon: ClipboardList, tone: 'emerald' },
  doctor_card_v1: { icon: IdCard, tone: 'fuchsia' },
  daily_queue_v1: { icon: CalendarClock, tone: 'amber' },
  clinic_receipt_v1: { icon: ReceiptText, tone: 'emerald' },
  daily_summary_v1: { icon: Wallet, tone: 'cyan' },
};

const CATEGORY_TONES: Record<string, Tone> = {
  'كشف': 'teal',
  'مستندات': 'indigo',
  'إدارة عيادة': 'amber',
  'حسابات': 'emerald',
};

const tplStyle = (id: string) => TPL_STYLE[id] ?? { icon: FileText, tone: 'slate' as Tone };

type ClinicTab = 'templates' | 'patients';

export default function ClinicView({ ai }: { ai: AiSettings }) {
  const [tab, setTab] = useState<ClinicTab>('templates');
  const [allValues, setAllValues] = useLocalStorage<Record<string, Record<string, string>>>(VALUES_KEY, {});
  const [selectedId, setSelectedId] = useState<string>(MEDICAL_TEMPLATES[0].template_id);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [pdfBusy, setPdfBusy] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => templatesByCategory(), []);
  const template = useMemo(
    () => MEDICAL_TEMPLATES.find((t) => t.template_id === selectedId) ?? MEDICAL_TEMPLATES[0],
    [selectedId]
  );

  const stored = allValues[template.template_id] ?? {};
  const values = useMemo(() => {
    const base: Record<string, string> = {};
    for (const v of template.variables) {
      const saved = stored[v.name];
      // الحقول الإدارية (ترويسة/توقيع/تنويه) ترجع للقيمة الافتراضية لو فاضية
      base[v.name] = saved !== undefined && (saved !== '' || !SETTING_VARS.has(v.name)) ? saved : v.example ?? '';
    }
    return withComputed(template, base);
  }, [template, stored]);

  const setValue = (name: string, value: string) => {
    setAllValues((prev) => ({
      ...prev,
      [template.template_id]: { ...(prev[template.template_id] ?? {}), [name]: value },
    }));
  };

  const missing = missingRequired(template, values);

  const handleAi = async () => {
    setError('');
    if (!notes.trim()) {
      setError('اكتب ملاحظات قصيرة الأول (الشكوى، الفحص، التشخيص) والموديل هيملا القالب.');
      return;
    }
    setLoading(true);
    try {
      const filled = await generateTemplateFill(template, notes, ai);
      const nonEmpty = Object.fromEntries(Object.entries(filled).filter(([, v]) => String(v).trim() !== ''));
      if (!Object.keys(nonEmpty).length) {
        setError('الموديل مرجّعش قيم. اكتب ملاحظات فيها تفاصيل أكتر (شكوى، فحص، تشخيص).');
        return;
      }
      setAllValues((prev) => ({
        ...prev,
        [template.template_id]: { ...(prev[template.template_id] ?? {}), ...nonEmpty },
      }));
      setToast('الموديل ملأ القالب — راجع الحقول قبل الطباعة');
      setTimeout(() => setToast(''), 4000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
    } finally {
      setLoading(false);
    }
  };

  const downloadPdf = async () => {
    if (!previewRef.current) return;
    setPdfBusy(true);
    setError('');
    try {
      const docTitle = `${template.title_ar} — ${values.patient_name || 'ورقة'}`;
      const target = await saveElementPdf(previewRef.current, docTitle, { title: docTitle });
      setToast(target === 'android' ? 'PDF اتحفظ في Downloads على الموبايل' : 'PDF اتنزّل على جهازك');
      setTimeout(() => setToast(''), 4000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر إنشاء PDF.');
    } finally {
      setPdfBusy(false);
    }
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(printText(template, values));
      setToast('اتنسخ نص المستند');
      setTimeout(() => setToast(''), 2500);
    } catch {
      setError('المتصفح منع النسخ. اضغط طباعة/PDF وانسخ من هناك.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="no-print flex gap-2">
        <button
          onClick={() => setTab('templates')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
            tab === 'templates'
              ? 'bg-gradient-to-l from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          <FileText className={`size-4 ${tab === 'templates' ? 'text-white' : 'text-indigo-500'}`} /> القوالب الطبية
        </button>
        <button
          onClick={() => setTab('patients')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-all ${
            tab === 'patients'
              ? 'bg-gradient-to-l from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/30'
              : 'border border-slate-200 bg-white text-slate-600 hover:bg-rose-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
          }`}
        >
          <UserPlus className={`size-4 ${tab === 'patients' ? 'text-white' : 'text-rose-500'}`} /> تسجيل المرضى
        </button>
      </div>

      {tab === 'patients' ? (
        <PatientsPanel />
      ) : (
        <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
          {/* قائمة القوالب */}
          <div className="no-print space-y-3">
            {groups.map((g) => (
              <div
                key={g.category}
                className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900"
              >
                <p className="mb-2 flex items-center gap-1.5 px-1 text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  <span
                    className={`inline-block size-2.5 rounded-full bg-gradient-to-br ${
                      (CATEGORY_TONES[g.category] ? TONES[CATEGORY_TONES[g.category]].tile : TONES.slate.tile)
                    }`}
                  />
                  {g.category}
                </p>
                <div className="space-y-1">
                  {g.items.map((t) => {
                    const st = tplStyle(t.template_id);
                    const active = t.template_id === selectedId;
                    return (
                      <button
                        key={t.template_id}
                        onClick={() => {
                          setSelectedId(t.template_id);
                          setError('');
                          setNotes('');
                        }}
                        className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-right text-sm font-bold transition-all ${
                          active
                            ? `bg-white shadow-md ring-2 ${TONES[st.tone].ring} dark:bg-slate-800`
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <IconTile icon={st.icon} tone={st.tone} size="sm" />
                        <span className={`min-w-0 flex-1 ${active ? TONES[st.tone].text : 'text-slate-600 dark:text-slate-300'}`}>
                          <span className="block truncate">{t.title_ar}</span>
                          <span className="block truncate text-[11px] font-normal text-slate-400">{t.title_en}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* الحقول + المعاينة */}
          <div className="space-y-4">
            <div className="no-print rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <IconTile icon={tplStyle(template.template_id).icon} tone={tplStyle(template.template_id).tone} size="md" />
                  <h3 className="min-w-0 text-base font-extrabold text-slate-800 dark:text-slate-100">
                    <span className="block truncate">{template.title_ar}</span>
                    <span className="block text-xs font-normal text-slate-400">{template.template_id}</span>
                  </h3>
                </div>
                <span className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {template.variables.length} متغير
                </span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {template.variables.map((v) => (
                  <label key={v.name} className={v.type === 'multiline' ? 'sm:col-span-2' : ''}>
                    <span className="mb-1 block text-xs font-bold text-slate-500 dark:text-slate-400">
                      {v.label_ar}
                      {v.required && <span className="text-rose-500"> *</span>}
                      <span className="ms-1 font-mono text-[10px] text-slate-300">{`{{${v.name}}}`}</span>
                    </span>
                    {v.type === 'multiline' ? (
                      <textarea
                        value={values[v.name] ?? ''}
                        onChange={(e) => setValue(v.name, e.target.value)}
                        rows={2}
                        placeholder={v.example}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    ) : v.type === 'select' ? (
                      <select
                        value={values[v.name] ?? ''}
                        onChange={(e) => setValue(v.name, e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="">—</option>
                        {(v.options ?? []).map((o) => (
                          <option key={o} value={o}>
                            {o}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type={v.type === 'date' ? 'date' : v.type === 'number' ? 'number' : 'text'}
                        value={values[v.name] ?? ''}
                        onChange={(e) => setValue(v.name, e.target.value)}
                        placeholder={v.example}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      />
                    )}
                  </label>
                ))}
              </div>

              {missing.length > 0 && (
                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-700 dark:bg-amber-500/10 dark:text-amber-300">
                  حقول مطلوبة فاضية: {missing.join('، ')}
                </p>
              )}

              <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-600">
                <p className="mb-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                  توليد ذكي من ملاحظاتك (الموديل يملأ نفس الحقول، والطباعة برمجية)
                </p>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="مثال: محمد علي 34 سنة، ألم بالبطن من يومين مع غثيان، الفحص يوضح ألم بسيط أعلى البطن، التشخيص التهاب معدة، الخطة: أوميبرازول 20 مجم قبل الفطار 7 أيام + مراجعة أسبوع"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                />
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    onClick={handleAi}
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-violet-500 to-indigo-600 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-violet-500/25 transition-all hover:brightness-105 disabled:opacity-60"
                  >
                    {loading ? <Loader2 className="size-4 animate-spin" /> : <Bot className="size-4" />}
                    {loading ? 'بيولّد…' : 'املأ بالذكاء الاصطناعي'}
                  </button>
                  <button
                    onClick={copyText}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Copy className="size-4 text-sky-500" /> نسخ النص
                  </button>
                  <button
                    onClick={downloadPdf}
                    disabled={pdfBusy}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-l from-rose-500 to-red-600 px-4 py-2 text-sm font-extrabold text-white shadow-md shadow-rose-500/25 transition-all hover:brightness-105 disabled:opacity-60"
                  >
                    {pdfBusy ? <Loader2 className="size-4 animate-spin" /> : <FileDown className="size-4" />}
                    {pdfBusy ? 'بيجهّز PDF…' : 'تحميل PDF'}
                  </button>
                  <button
                    onClick={() => window.print()}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <Printer className="size-4" /> طباعة
                  </button>
                </div>
                {error && (
                  <p className="mt-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                    {error}
                  </p>
                )}
                {toast && (
                  <p className="mt-2 flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <Check className="size-4" /> {toast}
                  </p>
                )}
              </div>
            </div>

            {/* المعاينة القابلة للطباعة */}
            <div
              id="printable"
              ref={previewRef}
              dir="rtl"
              className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-800 shadow-sm dark:border-slate-700"
              style={{ minHeight: 420 }}
            >
              <TemplateBody template={template} values={values} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function TemplateBody({ template, values }: { template: MedicalTemplate; values: Record<string, string> }) {
  return (
    <div className="space-y-3">
      {template.default_content.map((b, i) => (
        <Block key={i} block={b} values={values} />
      ))}
    </div>
  );
}

function Block({ block, values }: { block: TemplateBlock; values: Record<string, string> }) {
  const f = (s: string) => fillTemplate(s, values);

  if (block.type === 'text') {
    if (block.style === 'header') {
      return (
        <div className="border-b-2 border-teal-600 pb-2 text-center text-sm font-extrabold text-teal-800">
          {f(block.value)}
        </div>
      );
    }
    return <p className="text-sm leading-7">{f(block.value)}</p>;
  }
  if (block.type === 'heading') {
    return <h2 className="pt-1 text-center text-xl font-extrabold text-slate-900">{f(block.value)}</h2>;
  }
  if (block.type === 'section') {
    return (
      <div>
        <p className="text-sm font-extrabold text-slate-800">{f(block.title)}</p>
        <p className="whitespace-pre-line text-sm leading-7 text-slate-700">{f(block.value)}</p>
      </div>
    );
  }
  if (block.type === 'fields') {
    return (
      <div className="grid grid-cols-2 gap-x-6 gap-y-1 rounded-lg bg-slate-50 p-3">
        {block.items
          .filter(([k]) => k)
          .map(([k, v], i) => (
            <div key={i} className="flex gap-2 text-sm">
              <span className="font-bold text-slate-500">{k}:</span>
              <span className="font-semibold text-slate-800">{f(v)}</span>
            </div>
          ))}
      </div>
    );
  }
  if (block.type === 'table') {
    return (
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="bg-teal-50">
            {block.columns.map((c) => (
              <th key={c.key} className="border border-slate-300 px-2 py-1.5 text-right font-extrabold text-teal-900">
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((r, i) => (
            <tr key={i} className={i % 2 ? 'bg-slate-50' : ''}>
              {r.map((cell, j) => (
                <td key={j} className="border border-slate-300 px-2 py-1.5 text-slate-700">
                  {f(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (block.type === 'card') {
    const lines = block.lines.map((l) => f(l)).filter((l) => l && l !== '—');
    return (
      <div
        className="mx-auto w-[85mm] overflow-hidden rounded-xl border border-teal-200 bg-white shadow-sm"
        style={{ minHeight: '55mm' }}
      >
        <div className="h-2 w-full bg-gradient-to-l from-teal-600 via-teal-500 to-emerald-400" />
        <div className="flex h-full flex-col items-center px-4 py-3 text-center">
          <p className="text-[10px] font-extrabold tracking-wide text-teal-700">{f(block.clinic)}</p>
          <p className="mt-1 text-lg font-extrabold leading-tight text-slate-900">{f(block.name)}</p>
          <p className="text-[11px] font-bold text-slate-500">{f(block.specialty)}</p>
          <div className="my-2 h-px w-16 bg-teal-300" />
          <div className="space-y-0.5 text-[10px] leading-4 text-slate-700">
            {lines.map((l, i) => (
              <p key={i} className="font-semibold">
                {l}
              </p>
            ))}
          </div>
        </div>
      </div>
    );
  }
  if (block.type === 'signature') {
    return (
      <div className="mt-6 flex items-end justify-between pt-4 text-sm">
        <div className="text-center">
          <p className="font-bold text-slate-800">{f(block.left)}</p>
          <div className="mt-6 w-40 border-t border-slate-400" />
          <p className="mt-1 text-xs text-slate-500">التوقيع والخاتم</p>
        </div>
        <p className="text-xs font-semibold text-slate-500">{f(block.right)}</p>
      </div>
    );
  }
  return <p className="border-t border-slate-200 pt-2 text-[11px] leading-5 text-slate-400">{f(block.value)}</p>;
}

function printText(template: MedicalTemplate, values: Record<string, string>): string {
  const parts: string[] = [];
  for (const b of template.default_content) {
    if (b.type === 'text') parts.push(fillTemplate(b.value, values));
    else if (b.type === 'heading') parts.push(fillTemplate(b.value, values));
    else if (b.type === 'section') parts.push(`${fillTemplate(b.title, values)}\n${fillTemplate(b.value, values)}`);
    else if (b.type === 'fields')
      parts.push(b.items.filter(([k]) => k).map(([k, v]) => `${k}: ${fillTemplate(v, values)}`).join(' | '));
    else if (b.type === 'table') {
      parts.push(b.columns.map((c) => c.label).join(' | '));
      parts.push(b.rows.map((r) => r.map((c) => fillTemplate(c, values)).join(' | ')).join('\n'));
    } else if (b.type === 'signature') parts.push(`${fillTemplate(b.left, values)}    ${fillTemplate(b.right, values)}`);
    else if (b.type === 'disclaimer') parts.push(fillTemplate(b.value, values));
  }
  return parts.join('\n');
}

export { ClipboardList };
