import { Bot, Loader2, Moon, Settings, Sparkles, Stethoscope, Sun, Table2, Wand2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { DocKind, GeneratedDoc, ThemeId } from '@/types';
import { generateInstantDoc } from '@/lib/programmaticGenerators';
import { AiSettings, defaultAiSettings, generateWithAi } from '@/lib/aiService';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import ModePanel, { GenMode } from '@/components/ModePanel';
import InputPanel from '@/components/InputPanel';
import DocumentPreview from '@/components/DocumentPreview';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import ExportBar from '@/components/ExportBar';
import SavedList from '@/components/SavedList';
import SettingsDialog from '@/components/SettingsDialog';
import ClinicView from '@/components/ClinicView';

export default function App() {
  const [dark, setDark] = useLocalStorage<boolean>('wrq-dark', false);
  const [saved, setSaved] = useLocalStorage<GeneratedDoc[]>('wrq-saved', []);
  const [ai, setAi] = useLocalStorage<AiSettings>('wrq-ai-v2', defaultAiSettings());

  const [kind, setKind] = useState<DocKind>('plan');
  const [mode, setMode] = useState<GenMode>('instant');
  const [theme, setTheme] = useState<ThemeId>('classic');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [rawText, setRawText] = useState('');
  const [doc, setDoc] = useState<GeneratedDoc | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSettings, setShowSettings] = useState(false);
  const [showSaved, setShowSaved] = useState(true);
  const [section, setSection] = useLocalStorage<'tables' | 'clinic'>('wrq-section', 'tables');

  const isSaved = useMemo(
    () => !!doc && saved.some((d) => d.id === doc.id),
    [doc, saved]
  );

  const handleGenerate = async () => {
    setError('');
    if (mode === 'instant') {
      setDoc(generateInstantDoc({ kind, title, subtitle, rawText }));
      return;
    }
    const text = rawText.trim() || title.trim();
    if (!text) {
      setError('اكتب وصفًا أو محتوى في صندوق النص أولًا حتى يولّد الذكاء الاصطناعي المستند.');
      return;
    }
    setLoading(true);
    try {
      setDoc(await generateWithAi(kind, rawText.trim() || title.trim(), ai));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!doc || isSaved) return;
    setSaved((prev) => [doc, ...prev].slice(0, 50));
  };

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-slate-100 to-slate-100 transition-colors dark:from-slate-950 dark:via-slate-950 dark:to-slate-900">
        {/* الشريط العلوي */}
        <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/85">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="relative grid size-11 place-items-center rounded-2xl bg-gradient-to-br from-teal-400 via-emerald-500 to-cyan-500 font-extrabold text-white shadow-lg shadow-emerald-500/30">
                ورقة
                <Sparkles className="absolute -right-1.5 -top-1.5 size-4 rounded-full bg-amber-400 p-0.5 text-white shadow" />
              </div>
              <div>
                <h1 className="text-lg font-extrabold leading-tight text-slate-800 dark:text-slate-100">ورقتي</h1>
                <p className="text-xs text-slate-400 dark:text-slate-500">جداول وأوراق جميلة بضغطة زر</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <button
                  onClick={() => setSection('tables')}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                    section === 'tables'
                      ? 'bg-gradient-to-l from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/30'
                      : 'text-slate-500 hover:bg-indigo-50 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <Table2 className={`size-4 ${section === 'tables' ? 'text-white' : 'text-indigo-500'}`} />
                  جداول
                </button>
                <button
                  onClick={() => setSection('clinic')}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                    section === 'clinic'
                      ? 'bg-gradient-to-l from-teal-500 to-emerald-600 text-white shadow-md shadow-emerald-500/30'
                      : 'text-slate-500 hover:bg-teal-50 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  <Stethoscope className={`size-4 ${section === 'clinic' ? 'text-white' : 'text-teal-500'}`} />
                  العيادة
                </button>
              </div>
              <button
                onClick={() => setDark(!dark)}
                className={`rounded-xl border p-2.5 transition-colors ${
                  dark
                    ? 'border-amber-400/40 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25'
                    : 'border-slate-200 bg-white text-indigo-500 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800'
                }`}
                aria-label={dark ? 'الوضع النهاري' : 'الوضع الليلي'}
              >
                {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
              </button>
              <button
                onClick={() => setShowSettings(true)}
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-bold text-slate-600 transition-colors hover:bg-violet-50 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Settings className="size-4 text-violet-500" />
                <span className="hidden sm:inline">الإعدادات</span>
                {!ai.apiKey && <span className="size-2 rounded-full bg-rose-500" aria-hidden />}
              </button>
            </div>
          </div>
        </header>

        {section === 'clinic' ? (
          <main className="mx-auto max-w-7xl px-4 py-6">
            <ClinicView ai={ai} />
          </main>
        ) : (
        <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[320px_1fr_260px]">
          {/* لوحة التحكم */}
          <div className="space-y-4">
            <ModePanel kind={kind} mode={mode} onKind={setKind} onMode={setMode} />
            <InputPanel
              kind={kind}
              title={title}
              subtitle={subtitle}
              rawText={rawText}
              onTitle={setTitle}
              onSubtitle={setSubtitle}
              onRawText={setRawText}
            />
            <button
              onClick={handleGenerate}
              disabled={loading}
              className="no-print flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-l from-teal-500 via-emerald-500 to-cyan-500 py-3.5 text-base font-extrabold text-white shadow-lg shadow-emerald-500/30 transition-all hover:brightness-105 active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 className="size-5 animate-spin" /> جارٍ التوليد…
                </>
              ) : mode === 'instant' ? (
                <>
                  <Wand2 className="size-5" /> ولّد الآن — فورًا
                </>
              ) : (
                <>
                  <Bot className="size-5" /> ولّد بالذكاء الاصطناعي
                </>
              )}
            </button>
            {error && (
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </p>
            )}
          </div>

          {/* المعاينة الحية */}
          <div className="space-y-4">
            <ThemeSwitcher theme={theme} onChange={setTheme} doc={doc} />
            <DocumentPreview doc={doc} theme={theme} />
            {doc && <ExportBar doc={doc} onSaved={handleSave} isSaved={isSaved} />}
          </div>

          {/* المكتبة المحفوظة */}
          <div className="no-print">
            {showSaved ? (
              <SavedList
                docs={saved}
                activeId={doc?.id ?? null}
                onOpen={(d) => {
                  setDoc(d);
                  setKind(d.kind);
                  setTitle('');
                  setSubtitle('');
                  setRawText('');
                  setError('');
                }}
                onDelete={(id) => setSaved((prev) => prev.filter((d) => d.id !== id))}
                onClose={() => setShowSaved(false)}
              />
            ) : (
              <button
                onClick={() => setShowSaved(true)}
                className="w-full rounded-2xl border border-dashed border-slate-300 py-4 text-sm font-bold text-slate-500 transition-colors hover:bg-slate-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                عرض مكتبتي ({saved.length})
              </button>
            )}
          </div>
        </main>
        )}
      </div>

      {showSettings && (
        <SettingsDialog settings={ai} onChange={setAi} onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
}
