import type { Selection, SelectionStore } from "../selections";

export type PageSelection = { index: number; selection: Selection };

export function pageSelections(list: Selection[], url: string): PageSelection[] {
  return list.flatMap((selection, index) => (selection.url === url ? [{ index, selection }] : []));
}

export async function removeSent(store: SelectionStore, url: string, texts: string[]): Promise<void> {
  const sent = new Set(texts);
  const indices = pageSelections(await store.list(), url)
    .filter((p) => sent.has(p.selection.text))
    .map((p) => p.index);
  for (const index of indices.reverse()) await store.remove(index);
}
