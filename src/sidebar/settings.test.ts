import { describe, expect, it } from "vitest";
import { loadDeck, saveDeck, type StorageArea } from "./settings";

function fakeStorage(initial: Record<string, unknown> = {}): StorageArea {
  const data = { ...initial };
  return {
    async get(key) {
      return key in data ? { [key]: data[key] } : {};
    },
    async set(items) {
      Object.assign(data, items);
    },
  };
}

describe("settings", () => {
  it("defaults to Default", async () => {
    expect(await loadDeck(fakeStorage())).toBe("Default");
  });

  it("round-trips a saved deck", async () => {
    const area = fakeStorage();
    await saveDeck(area, "  Biology ");
    expect(await loadDeck(area)).toBe("Biology");
  });

  it("falls back when stored value is invalid or blank", async () => {
    expect(await loadDeck(fakeStorage({ deck: 5 }))).toBe("Default");
    const area = fakeStorage();
    await saveDeck(area, "   ");
    expect(await loadDeck(area)).toBe("Default");
  });
});
