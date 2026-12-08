import { addSelection, removeSelection, type Selection } from "./selection";

export type StorageAreaLike = {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
};

export type SelectionStore = {
  list(): Promise<Selection[]>;
  add(sel: Selection): Promise<void>;
  remove(index: number): Promise<void>;
  clear(): Promise<void>;
};

const KEY = "selections";

export function createSelectionStore(area: StorageAreaLike): SelectionStore {
  const list = async (): Promise<Selection[]> => {
    const stored = (await area.get(KEY))[KEY];
    return Array.isArray(stored) ? (stored as Selection[]) : [];
  };
  const save = (items: Selection[]) => area.set({ [KEY]: items });
  return {
    list,
    add: async (sel) => save(addSelection(await list(), sel)),
    remove: async (index) => save(removeSelection(await list(), index)),
    clear: () => save([]),
  };
}
