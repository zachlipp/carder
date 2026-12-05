export type StorageArea = {
  get(key: string): Promise<Record<string, unknown>>;
  set(items: Record<string, unknown>): Promise<void>;
};

export const DEFAULT_DECK = "Default";

export async function loadDeck(area: StorageArea): Promise<string> {
  const { deck } = await area.get("deck");
  return typeof deck === "string" && deck.trim() !== "" ? deck : DEFAULT_DECK;
}

export async function saveDeck(area: StorageArea, deck: string): Promise<void> {
  await area.set({ deck: deck.trim() || DEFAULT_DECK });
}
