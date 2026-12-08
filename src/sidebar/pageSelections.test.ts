import { describe, expect, it } from "vitest";
import { createSelectionStore } from "../selections";
import { pageSelections, removeSent } from "./pageSelections";

function fakeArea() {
  const data: Record<string, unknown> = {};
  return {
    get: async (key: string) => (key in data ? { [key]: data[key] } : {}),
    set: async (items: Record<string, unknown>) => {
      Object.assign(data, items);
    },
  };
}

const sel = (text: string, url: string) => ({ text, url, title: "T" });

describe("pageSelections", () => {
  it("keeps global indices for this page only", () => {
    const list = [sel("a", "u1"), sel("b", "u2"), sel("c", "u1")];
    expect(pageSelections(list, "u1").map((p) => [p.index, p.selection.text])).toEqual([
      [0, "a"],
      [2, "c"],
    ]);
    expect(pageSelections(list, "none")).toEqual([]);
  });
});

describe("removeSent", () => {
  it("removes sent selections on this page and leaves the rest", async () => {
    const store = createSelectionStore(fakeArea());
    for (const s of [sel("a", "u1"), sel("b", "u2"), sel("c", "u1"), sel("late", "u1")]) await store.add(s);
    await removeSent(store, "u1", ["a", "c"]);
    expect((await store.list()).map((s) => s.text)).toEqual(["b", "late"]);
  });
});
