import { useEffect, useState } from 'react';
import { Check, CloudOff, Loader2, RefreshCw, Save, Search, ShieldCheck, UserPlus } from 'lucide-react';
import {
  ClinicSettings,
  Patient,
  listPatients,
  loadClinicSettings,
  localCode,
  pendingPatients,
  queuePatient,
  registerPatient,
  saveClinicSettings,
  syncPending,
} from '@/lib/patients';

const emptyForm = {
  full_name: '',
  phone: '',
  age: '',
  sex: 'ذكر',
  complaint: '',
  notes: '',
};

export default function PatientsPanel() {
  const [settings, setSettings] = useState<ClinicSettings>(loadClinicSettings);
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [ok, setOk] = useState('');
  const [list, setList] = useState<Patient[]>([]);
  const [pending, setPending] = useState<Patient[]>(pendingPatients());
  const [query, setQuery] = useState('');
  const [loadingList, setLoadingList] = useState(false);

  useEffect(() => {
    saveClinicSettings(settings);
  }, [settings]);

  const refresh = async (q = query) => {
    if (!settings.pin.trim()) {
      setError('اكتب الرقم السري للعيادة الأول (نفس الرقم اللي متسجل على السيرفر).');
      return;
    }
    setLoadingList(true);
    setError('');
    try {
      const rows = await listPatients(settings, q);
      setList(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'تعذّر تحميل القائمة.');
    } finally {
      setLoadingList(false);
    }
  };

  const submit = async () => {
    setError('');
    setOk('');
    if (!form.full_name.trim()) {
      setError('اسم المريض مطلوب.');
      return;
    }
    if (!settings.pin.trim()) {
      setError('اكتب الرقم السري للعيادة الأول.');
      return;
    }
    setSaving(true);
    try {
      const created = await registerPatient(settings, { ...form });
      setOk(`تم تسجيل ${created.full_name} — رقم الملف ${created.code}`);
      setForm({ ...emptyForm });
      await refresh('');
      setQuery('');
    } catch (e) {
      const message = e instanceof Error ? e.message : 'تعذّر التسجيل.';
      const local: Patient = {
        id: `local-${Date.now()}`,
        code: localCode(),
        full_name: form.full_name,
        phone: form.phone,
        age: form.age,
        sex: form.sex,
        complaint: form.complaint,
        notes: form.notes,
        created_at: new Date().toISOString(),
        synced: false,
      };
      queuePatient(local);
      setPending(pendingPatients());
      setOk(`السيرفر مش متاح (${message}) — اتحفظ على الموبايل برقم ${local.code} وهيتزامن لما النت يرجع.`);
      setForm({ ...emptyForm });
    } finally {
      setSaving(false);
    }
  };

  const doSync = async () => {
    setError('');
    const res = await syncPending(settings);
    setPending(pendingPatients());
    setOk(`اتزامن ${res.synced} تسجيل${res.failed ? `، فاضل ${res.failed}` : ''}`);
    if (res.synced) await refresh('');
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {/* تسجيل مريض */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-1 flex items-center gap-2 text-base font-extrabold text-slate-800 dark:text-slate-100">
          <UserPlus className="size-5 text-teal-600" /> تسجيل مريض جديد
        </h3>
        <p className="mb-3 text-xs text-slate-400">
          التسجيل بيتحفظ أونلاين في قاعدة بيانات على Cloudflare، ومحدش يشوفه غير بالرقم السري بتاع العيادة.
        </p>

        <label className="mb-3 block">
          <span className="mb-1 flex items-center gap-1 text-xs font-bold text-slate-500 dark:text-slate-400">
            <ShieldCheck className="size-3.5" /> الرقم السري للعيادة
          </span>
          <input
            type="password"
            value={settings.pin}
            onChange={(e) => setSettings({ ...settings, pin: e.target.value })}
            placeholder="••••••"
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
        </label>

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
          disabled={saving}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3 text-sm font-extrabold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {saving ? 'بيحفظ…' : 'سجّل المريض'}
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

        {pending.length > 0 && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
            <p className="flex items-center gap-1 text-xs font-extrabold text-amber-800 dark:text-amber-300">
              <CloudOff className="size-4" /> {pending.length} تسجيل محفوظ على الموبايل ولم يتزامن
            </p>
            <button
              onClick={doSync}
              className="mt-2 flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
            >
              <RefreshCw className="size-3.5" /> مزامنة الآن
            </button>
          </div>
        )}
      </div>

      {/* قائمة المرضى */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="text-base font-extrabold text-slate-800 dark:text-slate-100">المرضى المسجلين</h3>
          <button
            onClick={() => refresh()}
            className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {loadingList ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />} تحديث
          </button>
        </div>

        <div className="mb-3 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') refresh(query);
            }}
            placeholder="ابحث بالاسم أو الموبايل"
            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-teal-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          />
          <button
            onClick={() => refresh(query)}
            className="rounded-xl bg-slate-800 px-3 py-2 text-white dark:bg-slate-700"
            aria-label="بحث"
          >
            <Search className="size-4" />
          </button>
        </div>

        {list.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-600">
            مفيش مرضى معروضين. اكتب الرقم السري واضغط تحديث.
          </p>
        ) : (
          <div className="space-y-2">
            {list.map((p) => (
              <div key={p.id} className="rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-extrabold text-slate-800 dark:text-slate-100">{p.full_name}</p>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {p.code}
                  </span>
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
      </div>
    </div>
  );
}
