import { describe, expect, it } from "vitest";
import { createSelectionStore, type StorageAreaLike } from "./store";

function fakeArea(): StorageAreaLike & { data: Record<string, unknown> } {
  const data: Record<string, unknown> = {};
  return {
    data,
    get: async (key) => (key in data ? { [key]: data[key] } : {}),
    set: async (items) => {
      Object.assign(data, items);
    },
  };
}

const a = { text: "alpha", url: "https://x.test", title: "A" };
const b = { text: "beta", url: "https://x.test", title: "A" };

describe("createSelectionStore", () => {
  it("starts empty", async () => {
    expect(await createSelectionStore(fakeArea()).list()).toEqual([]);
  });

  it("adds, dedupes and persists under the selections key", async () => {
    const area = fakeArea();
    const store = createSelectionStore(area);
    await store.add(a);
    await store.add(a);
    await store.add(b);
    expect(await store.list()).toEqual([a, b]);
    expect(area.data["selections"]).toEqual([a, b]);
  });

  it("removes by index", async () => {
    const store = createSelectionStore(fakeArea());
    await store.add(a);
    await store.add(b);
    await store.remove(0);
    expect(await store.list()).toEqual([b]);
  });

  it("clears", async () => {
    const store = createSelectionStore(fakeArea());
    await store.add(a);
    await store.clear();
    expect(await store.list()).toEqual([]);
  });

  it("treats malformed stored data as empty", async () => {
    const area = fakeArea();
    area.data["selections"] = "junk";
    expect(await createSelectionStore(area).list()).toEqual([]);
  });
});
