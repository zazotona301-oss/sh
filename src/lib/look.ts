/** ألوان واجهة ورقتي: كل عنصر له لون، وكل الأسماء مكتوبة صريحة لأن Tailwind بيقرأ الملف. */
export type Tone =
  | 'teal'
  | 'emerald'
  | 'indigo'
  | 'violet'
  | 'fuchsia'
  | 'rose'
  | 'amber'
  | 'sky'
  | 'cyan'
  | 'orange'
  | 'slate';

export interface ToneStyle {
  /** تدرّج المربّع الملوّن */
  tile: string;
  /** ظل ملوّن خفيف تحت المربّع */
  glow: string;
  /** خلفية فاتحة بلون العنصر */
  soft: string;
  /** لون النص */
  text: string;
  /** إطار عند الاختيار */
  ring: string;
  /** لون الأيقونة لو كانت سادة */
  icon: string;
}

export const TONES: Record<Tone, ToneStyle> = {
  teal: {
    tile: 'from-teal-400 to-emerald-600',
    glow: 'shadow-teal-500/25',
    soft: 'bg-teal-50 dark:bg-teal-500/10',
    text: 'text-teal-700 dark:text-teal-300',
    ring: 'ring-teal-300 dark:ring-teal-500/40',
    icon: 'text-teal-500',
  },
  emerald: {
    tile: 'from-emerald-400 to-green-600',
    glow: 'shadow-emerald-500/25',
    soft: 'bg-emerald-50 dark:bg-emerald-500/10',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-300 dark:ring-emerald-500/40',
    icon: 'text-emerald-500',
  },
  indigo: {
    tile: 'from-indigo-400 to-blue-600',
    glow: 'shadow-indigo-500/25',
    soft: 'bg-indigo-50 dark:bg-indigo-500/10',
    text: 'text-indigo-700 dark:text-indigo-300',
    ring: 'ring-indigo-300 dark:ring-indigo-500/40',
    icon: 'text-indigo-500',
  },
  violet: {
    tile: 'from-violet-400 to-purple-600',
    glow: 'shadow-violet-500/25',
    soft: 'bg-violet-50 dark:bg-violet-500/10',
    text: 'text-violet-700 dark:text-violet-300',
    ring: 'ring-violet-300 dark:ring-violet-500/40',
    icon: 'text-violet-500',
  },
  fuchsia: {
    tile: 'from-fuchsia-400 to-pink-600',
    glow: 'shadow-fuchsia-500/25',
    soft: 'bg-fuchsia-50 dark:bg-fuchsia-500/10',
    text: 'text-fuchsia-700 dark:text-fuchsia-300',
    ring: 'ring-fuchsia-300 dark:ring-fuchsia-500/40',
    icon: 'text-fuchsia-500',
  },
  rose: {
    tile: 'from-rose-400 to-red-500',
    glow: 'shadow-rose-500/25',
    soft: 'bg-rose-50 dark:bg-rose-500/10',
    text: 'text-rose-700 dark:text-rose-300',
    ring: 'ring-rose-300 dark:ring-rose-500/40',
    icon: 'text-rose-500',
  },
  amber: {
    tile: 'from-amber-300 to-orange-500',
    glow: 'shadow-amber-500/25',
    soft: 'bg-amber-50 dark:bg-amber-500/10',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'ring-amber-300 dark:ring-amber-500/40',
    icon: 'text-amber-500',
  },
  sky: {
    tile: 'from-sky-400 to-blue-500',
    glow: 'shadow-sky-500/25',
    soft: 'bg-sky-50 dark:bg-sky-500/10',
    text: 'text-sky-700 dark:text-sky-300',
    ring: 'ring-sky-300 dark:ring-sky-500/40',
    icon: 'text-sky-500',
  },
  cyan: {
    tile: 'from-cyan-400 to-teal-500',
    glow: 'shadow-cyan-500/25',
    soft: 'bg-cyan-50 dark:bg-cyan-500/10',
    text: 'text-cyan-700 dark:text-cyan-300',
    ring: 'ring-cyan-300 dark:ring-cyan-500/40',
    icon: 'text-cyan-500',
  },
  orange: {
    tile: 'from-orange-400 to-rose-500',
    glow: 'shadow-orange-500/25',
    soft: 'bg-orange-50 dark:bg-orange-500/10',
    text: 'text-orange-700 dark:text-orange-300',
    ring: 'ring-orange-300 dark:ring-orange-500/40',
    icon: 'text-orange-500',
  },
  slate: {
    tile: 'from-slate-400 to-slate-600',
    glow: 'shadow-slate-500/20',
    soft: 'bg-slate-100 dark:bg-slate-700/40',
    text: 'text-slate-700 dark:text-slate-200',
    ring: 'ring-slate-300 dark:ring-slate-500/40',
    icon: 'text-slate-500',
  },
};
