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
}

export interface BackupFile {
  app: 'warakati';
  type: 'patients';
  version: 1;
  exported_at: string;
  count: number;
  patients: Patient[];
}

const STORE_KEY = 'wrq-patients-v1';
const BACKUP_KEY = 'wrq-patients-backup-at-v1';

/* ------------------------------ تخزين محلي ------------------------------ */

export function loadPatients(): Patient[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Patient[]) : [];
  } catch {
    return [];
  }
}

function persist(list: Patient[]) {
  localStorage.setItem(STORE_KEY, JSON.stringify(list));
}

export function addPatient(input: Omit<Patient, 'id' | 'code' | 'created_at'>): Patient {
  const created_at = new Date().toISOString();
  const patient: Patient = {
    id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    code: nextCode(loadPatients()),
    created_at,
    ...input,
  };
  persist([patient, ...loadPatients()]);
  return patient;
}

export function updatePatient(id: string, patch: Partial<Patient>): Patient | null {
  const list = loadPatients();
  const idx = list.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const updated = { ...list[idx], ...patch };
  list[idx] = updated;
  persist(list);
  return updated;
}

export function deletePatient(id: string) {
  persist(loadPatients().filter((p) => p.id !== id));
}

export function searchPatients(list: Patient[], query: string): Patient[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((p) =>
    [p.full_name, p.phone, p.code, p.complaint].some((f) => String(f || '').toLowerCase().includes(q))
  );
}

/** رقم ملف متسلسل على الجهاز: P-0001, P-0002 … */
function nextCode(list: Patient[]): string {
  let max = 0;
  for (const p of list) {
    const m = /^P-(\d+)$/.exec(p.code || '');
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `P-${String(max + 1).padStart(4, '0')}`;
}

/* ------------------------------ نسخ احتياطي ------------------------------ */

export function toBackup(list: Patient[]): BackupFile {
  return {
    app: 'warakati',
    type: 'patients',
    version: 1,
    exported_at: new Date().toISOString(),
    count: list.length,
    patients: list,
  };
}

export function toCsv(list: Patient[]): string {
  const esc = (v: string) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  const head = ['code', 'full_name', 'phone', 'age', 'sex', 'complaint', 'notes', 'created_at'];
  const rows = list.map((p) =>
    [p.code, p.full_name, p.phone, p.age, p.sex, p.complaint, p.notes, p.created_at].map((v) => esc(String(v ?? ''))).join(',')
  );
  return ['\ufeff' + head.join(','), ...rows].join('\n');
}

export function backupJson(list: Patient[]): string {
  return JSON.stringify(toBackup(list), null, 2);
}

export interface ImportResult {
  added: number;
  skipped: number;
  total: number;
}

/** يستورد نسخة احتياطية (JSON). يتجاهل المكرر بنفس الكود أو نفس الاسم+الموبايل. */
export function importBackup(text: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('الملف مش JSON صالح.');
  }
  const incoming: Patient[] = Array.isArray(parsed)
    ? (parsed as Patient[])
    : ((parsed as BackupFile)?.patients as Patient[]) || [];
  if (!Array.isArray(incoming) || !incoming.length) throw new Error('مفيش مرضى في الملف.');

  const current = loadPatients();
  const seen = new Set(current.map((p) => `${p.code}|${p.full_name}|${p.phone}`));
  let added = 0;
  let skipped = 0;
  const merged = [...current];
  for (const raw of incoming) {
    const p: Patient = {
      id: raw.id || `p-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      code: raw.code || nextCode(merged),
      full_name: String(raw.full_name || '').trim(),
      phone: String(raw.phone || '').trim(),
      age: String(raw.age || '').trim(),
      sex: String(raw.sex || '').trim(),
      complaint: String(raw.complaint || '').trim(),
      notes: String(raw.notes || '').trim(),
      created_at: raw.created_at || new Date().toISOString(),
    };
    if (!p.full_name) {
      skipped += 1;
      continue;
    }
    const key = `${p.code}|${p.full_name}|${p.phone}`;
    if (seen.has(key) || merged.some((m) => m.id === p.id)) {
      skipped += 1;
      continue;
    }
    seen.add(key);
    merged.push(p);
    added += 1;
  }
  merged.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  persist(merged);
  return { added, skipped, total: merged.length };
}

export function lastBackupAt(): string | null {
  return localStorage.getItem(BACKUP_KEY);
}

export function markBackupDone() {
  localStorage.setItem(BACKUP_KEY, new Date().toISOString());
}

/* ---------------------- حفظ ملف على الجهاز (أندرويد) ---------------------- */

declare global {
  interface Window {
    AndroidBackup?: {
      saveText: (fileName: string, content: string) => string;
      saveBase64: (fileName: string, base64: string, mime: string) => string;
    };
  }
}

/** يرجع 'android' أو 'download' أو 'clipboard' حسب اللي اشتغل. */
export function saveTextFile(fileName: string, content: string, mime: string): 'android' | 'download' {
  if (typeof window !== 'undefined' && window.AndroidBackup?.saveText) {
    window.AndroidBackup.saveText(fileName, content);
    return 'android';
  }
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'download';
}
