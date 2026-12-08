import { describe, expect, it } from "vitest";
import { DEFAULT_PROVIDER } from "../providers";
import { loadAiSettings, parseAiSettings, parseMaxCards, saveAiSettings } from "./aiSettings";
import type { StorageArea } from "./settings";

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

describe("parseMaxCards", () => {
  it("defaults on junk", () => {
    expect(parseMaxCards(undefined)).toBe(10);
    expect(parseMaxCards("abc")).toBe(10);
    expect(parseMaxCards("")).toBe(10);
    expect(parseMaxCards(NaN)).toBe(10);
  });

  it("clamps to 1..50 and rounds", () => {
    expect(parseMaxCards(0)).toBe(1);
    expect(parseMaxCards(-4)).toBe(1);
    expect(parseMaxCards(999)).toBe(50);
    expect(parseMaxCards("7.6")).toBe(8);
    expect(parseMaxCards(25)).toBe(25);
  });
});

describe("AI settings", () => {
  it("uses defaults when storage is empty", async () => {
    expect(await loadAiSettings(fakeStorage())).toEqual({
      apiKey: "",
      model: DEFAULT_PROVIDER.model,
      maxCards: 10,
    });
  });

  it("round-trips saved values with trimming and clamping", async () => {
    const area = fakeStorage();
    const saved = await saveAiSettings(area, { apiKey: " key ", model: " m1 ", maxCards: "80" });
    expect(saved).toEqual({ apiKey: "key", model: "m1", maxCards: 50 });
    expect(await loadAiSettings(area)).toEqual(saved);
  });

  it("falls back on invalid stored values", () => {
    expect(parseAiSettings({ apiKey: 5, model: "  ", maxCards: {} })).toEqual({
      apiKey: "",
      model: DEFAULT_PROVIDER.model,
      maxCards: 10,
    });
  });
});
