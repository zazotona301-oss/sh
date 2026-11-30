export interface Patient {
  id: string;
  code: string;
  full_name: string;
  phone: string;
  age: string;
  sex: string;
  complaint: string;
  notes: string;
  created_at: string;
  synced?: boolean;
}

export interface ClinicSettings {
  apiBase: string;
  pin: string;
}

const SETTINGS_KEY = 'wrq-clinic-v1';
const PENDING_KEY = 'wrq-clinic-pending-v1';

export function defaultClinicSettings(): ClinicSettings {
  // في المتصفح: نفس الدومين. في تطبيق الأندرويد: الملفات محلية، فبناخد أصل السيرفر
  // من endpoint المولّد اللي بيتحقن في config.js وقت البناء.
  let apiBase = '/api/patients';
  const cfg = (typeof window !== 'undefined' && (window as any).__WRQ_CONFIG__) || {};
  const endpoint: string | undefined = cfg.endpoint;
  if (endpoint && /^https?:\/\//i.test(endpoint)) {
    try {
      apiBase = new URL(endpoint).origin + '/api/patients';
    } catch {
      /* keep relative */
    }
  }
  return { apiBase, pin: '' };
}

export function loadClinicSettings(): ClinicSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaultClinicSettings();
    return { ...defaultClinicSettings(), ...(JSON.parse(raw) as Partial<ClinicSettings>) };
  } catch {
    return defaultClinicSettings();
  }
}

export function saveClinicSettings(s: ClinicSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

function url(base: string, path = '') {
  const b = base.replace(/\/$/, '');
  return path ? `${b}/${path}` : b;
}

function headers(pin: string): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json' };
  if (pin) h['X-Clinic-Pin'] = pin;
  return h;
}

async function readError(res: Response): Promise<string> {
  let detail = '';
  try {
    const body = await res.json();
    detail = body?.error || body?.message || '';
  } catch {
    /* ignore */
  }
  if (res.status === 401) return 'الرقم السري للعيادة غلط أو مش متسجل. راجع إعدادات العيادة.';
  if (res.status === 503) return 'قاعدة بيانات المرضى لسه مش متوصلة على السيرفر.';
  return detail ? `خطأ من السيرفر: ${detail}` : `خطأ من السيرفر (${res.status}).`;
}

export async function registerPatient(
  s: ClinicSettings,
  patient: Omit<Patient, 'id' | 'code' | 'created_at'>
): Promise<Patient> {
  const res = await fetch(url(s.apiBase), {
    method: 'POST',
    headers: headers(s.pin),
    body: JSON.stringify(patient),
  });
  if (!res.ok) throw new Error(await readError(res));
  const body = await res.json();
  return body.patient as Patient;
}

export async function listPatients(s: ClinicSettings, query = ''): Promise<Patient[]> {
  const qs = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
  const res = await fetch(url(s.apiBase) + qs, { headers: headers(s.pin) });
  if (!res.ok) throw new Error(await readError(res));
  const body = await res.json();
  return (body.patients ?? []) as Patient[];
}

/* ------- تسجيل بدون إنترنت: يتحفظ محليًا ويتزامن بعدين ------- */

export function pendingPatients(): Patient[] {
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || '[]') as Patient[];
  } catch {
    return [];
  }
}

export function savePendingPatients(list: Patient[]) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(list.slice(0, 200)));
}

export function queuePatient(patient: Patient) {
  savePendingPatients([patient, ...pendingPatients()].slice(0, 200));
}

export async function syncPending(s: ClinicSettings): Promise<{ synced: number; failed: number }> {
  const list = pendingPatients();
  const still: Patient[] = [];
  let synced = 0;
  for (const p of list) {
    try {
      await registerPatient(s, {
        full_name: p.full_name,
        phone: p.phone,
        age: p.age,
        sex: p.sex,
        complaint: p.complaint,
        notes: p.notes,
      });
      synced += 1;
    } catch {
      still.push(p);
    }
  }
  savePendingPatients(still);
  return { synced, failed: still.length };
}

export function localCode(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  return `L-${stamp}-${Math.floor(Math.random() * 900 + 100)}`;
}
