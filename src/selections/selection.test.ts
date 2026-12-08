import { describe, expect, it } from "vitest";
import { addSelection, removeSelection, type Selection } from "./selection";

const a: Selection = { text: "alpha", url: "https://x.test/a", title: "A" };
const b: Selection = { text: "beta", url: "https://x.test/a", title: "A" };

describe("addSelection", () => {
  it("appends and trims", () => {
    expect(addSelection([a], { ...b, text: "  beta \n" })).toEqual([a, b]);
  });

  it("ignores empty text", () => {
    expect(addSelection([a], { ...b, text: "   " })).toEqual([a]);
  });

  it("skips exact duplicates", () => {
    expect(addSelection([a], { ...a, text: " alpha " })).toEqual([a]);
  });

  it("keeps same text from another url", () => {
    const other = { ...a, url: "https://y.test" };
    expect(addSelection([a], other)).toEqual([a, other]);
  });
});

describe("removeSelection", () => {
  it("removes by index", () => {
    expect(removeSelection([a, b], 0)).toEqual([b]);
  });

  it("ignores out-of-range indexes", () => {
    expect(removeSelection([a], 5)).toEqual([a]);
  });
});
