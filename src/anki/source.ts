export type Source = { url: string; title: string };

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (ch) => ESCAPES[ch] ?? ch);
}

export function formatSource({ url, title }: Source): string {
  const label = title === "" ? url : title;
  return `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`;
}
