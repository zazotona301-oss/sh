import { GeneratedDoc } from '@/types';

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob(['\ufeff' + content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function safeName(doc: GeneratedDoc): string {
  return doc.title.replace(/[\\/:*?"<>|]/g, '').trim() || 'مستند';
}

export function toMarkdown(doc: GeneratedDoc): string {
  const header = `| ${doc.columns.map((c) => c.label).join(' | ')} |`;
  const sep = `| ${doc.columns.map(() => '---').join(' | ')} |`;
  const rows = doc.rows.map(
    (r) => `| ${doc.columns.map((c) => r.cells[c.key] ?? '').join(' | ')} |`
  );
  return `# ${doc.title}\n${doc.subtitle}\n\n${[header, sep, ...rows].join('\n')}\n`;
}

export function toCsv(doc: GeneratedDoc): string {
  const header = doc.columns.map((c) => csvEscape(c.label)).join(',');
  const rows = doc.rows.map((r) =>
    doc.columns.map((c) => csvEscape(r.cells[c.key] ?? '')).join(',')
  );
  return [header, ...rows].join('\n');
}

export function toJson(doc: GeneratedDoc): string {
  return JSON.stringify(doc, null, 2);
}

export function exportDoc(doc: GeneratedDoc, format: 'md' | 'csv' | 'json') {
  const name = safeName(doc);
  if (format === 'md') download(`${name}.md`, toMarkdown(doc), 'text/markdown;charset=utf-8');
  if (format === 'csv') download(`${name}.csv`, toCsv(doc), 'text/csv;charset=utf-8');
  if (format === 'json') download(`${name}.json`, toJson(doc), 'application/json');
}

export async function copyDocText(doc: GeneratedDoc): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(toMarkdown(doc));
    return true;
  } catch {
    return false;
  }
}
