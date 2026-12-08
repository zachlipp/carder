export type Selection = { text: string; url: string; title: string };

export function addSelection(list: Selection[], sel: Selection): Selection[] {
  const text = sel.text.trim();
  if (!text) return list;
  if (list.some((s) => s.text === text && s.url === sel.url)) return list;
  return [...list, { ...sel, text }];
}

export function removeSelection(list: Selection[], index: number): Selection[] {
  return list.filter((_, i) => i !== index);
}
