export const uid = () =>
  (typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || 'U';
}

const DAY = 86_400_000;

/** Groups conversations into Today / Yesterday / Previous 7 Days / Previous 30 Days / Older. */
export function groupConversations(conversations) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const t = start.getTime();
  const groups = {
    Today: [],
    Yesterday: [],
    'Previous 7 Days': [],
    'Previous 30 Days': [],
    Older: [],
  };
  [...conversations]
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .forEach((c) => {
      const u = c.updatedAt;
      if (u >= t) groups.Today.push(c);
      else if (u >= t - DAY) groups.Yesterday.push(c);
      else if (u >= t - 7 * DAY) groups['Previous 7 Days'].push(c);
      else if (u >= t - 30 * DAY) groups['Previous 30 Days'].push(c);
      else groups.Older.push(c);
    });
  return Object.entries(groups)
    .filter(([, items]) => items.length)
    .map(([label, items]) => ({ label, items }));
}

export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

export function downloadFile(filename, content, type = 'text/plain') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function conversationToMarkdown(conv) {
  const lines = [`# ${conv.title}`, ''];
  conv.messages.forEach((m) => {
    lines.push(m.role === 'user' ? '## You' : `## NeuroChat AI (${(m.engine || 'llm').toUpperCase()})`);
    lines.push('', m.content || '_(no content)_', '');
  });
  return lines.join('\n');
}

export const slugify = (s = '') =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').slice(0, 60) || 'conversation';
