export const MAX_ARTICLE_CHARS = 24000;
export const CONTEXT_CHARS = 4000;

export function truncate(text: string, max: number): string {
  return text.length <= max ? text : text.slice(0, max);
}
