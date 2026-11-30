import { KeyRound, Settings, X } from 'lucide-react';
import { AiSettings } from '@/lib/aiService';

interface Props {
  settings: AiSettings;
  onChange: (s: AiSettings) => void;
  onClose: () => void;
}

const inputCls =
  'w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:bg-white dark:border-slate-600 dark:bg-slate-900/60 dark:text-slate-100 dark:focus:bg-slate-900';

export default function SettingsDialog({ settings, onChange, onClose }: Props) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl dark:bg-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-800 dark:text-slate-100">
            <Settings className="size-5 text-teal-600 dark:text-teal-400" />
            إعدادات الذكاء الاصطناعي
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
            aria-label="إغلاق"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-bold text-slate-600 dark:text-slate-300">رابط الخدمة</span>
            <input
              dir="ltr"
              value={settings.endpoint}
              onChange={(e) => onChange({ ...settings, endpoint: e.target.value })}
              placeholder="https://api.provider.com/v1/chat/completions"
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-bold text-slate-600 dark:text-slate-300">مفتاح API</span>
            <input
              dir="ltr"
              type="password"
              value={settings.apiKey}
              onChange={(e) => onChange({ ...settings, apiKey: e.target.value })}
              placeholder="sk-..."
              className={inputCls}
            />
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-bold text-slate-600 dark:text-slate-300">اسم النموذج</span>
            <input
              dir="ltr"
              value={settings.model}
              onChange={(e) => onChange({ ...settings, model: e.target.value })}
              placeholder="gpt-4o-mini"
              className={inputCls}
            />
          </label>

          <p className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-xs leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            <KeyRound className="mt-0.5 size-4 shrink-0" />
            يُحفظ المفتاح في متصفحك فقط (تخزين محلي) ولا يُرسل لأي جهة غير مزوّد الخدمة الذي تضبطه أنت.
          </p>

          <button
            onClick={onClose}
            className="w-full rounded-xl bg-teal-600 py-2.5 font-bold text-white transition-colors hover:bg-teal-700"
          >
            حفظ وإغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
