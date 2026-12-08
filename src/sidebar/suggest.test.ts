import { describe, expect, it } from "vitest";
import type { LanguageModel } from "ai";
import type { ProviderConfig } from "../providers";
import type { SuggestOptions } from "../agent";
import { runSuggest, type SuggestDeps } from "./suggest";

const article = { url: "https://x.test", title: "X", text: "body" };
const settings = { apiKey: "k", model: "m", maxCards: 3 };
const fakeModel = { id: "fake" } as unknown as LanguageModel;

function fakes(overrides: Partial<SuggestDeps> = {}) {
  const calls: { tabId?: number; config?: ProviderConfig; options?: SuggestOptions } = {};
  const deps: SuggestDeps = {
    extract: async (tabId) => {
      calls.tabId = tabId;
      return article;
    },
    makeModel: (config) => {
      calls.config = config;
      return fakeModel;
    },
    suggest: async (options) => {
      calls.options = options;
      return [{ question: "q", answer: "a" }];
    },
    ...overrides,
  };
  return { deps, calls };
}

describe("runSuggest", () => {
  it("wires extract, model and suggest together", async () => {
    const { deps, calls } = fakes();
    const outcome = await runSuggest(deps, { tabId: 7, settings, texts: ["s1"] });
    expect(outcome).toEqual({ ok: true, article, cards: [{ question: "q", answer: "a" }] });
    expect(calls.tabId).toBe(7);
    expect(calls.config).toEqual({ provider: "google", model: "m", apiKey: "k" });
    expect(calls.options).toEqual({ model: fakeModel, article, selections: ["s1"], maxCards: 3 });
  });

  it("passes empty selections for feeling lucky", async () => {
    const { deps, calls } = fakes();
    await runSuggest(deps, { tabId: 1, settings, texts: [] });
    expect(calls.options?.selections).toEqual([]);
  });

  it("returns the message when extraction fails", async () => {
    const { deps } = fakes({
      extract: async () => {
        throw new Error("cannot read");
      },
    });
    expect(await runSuggest(deps, { tabId: 1, settings, texts: [] })).toEqual({ ok: false, message: "cannot read" });
  });

  it("returns the message when the agent fails", async () => {
    const { deps } = fakes({
      suggest: async () => {
        throw new Error("quota");
      },
    });
    expect(await runSuggest(deps, { tabId: 1, settings, texts: ["s"] })).toEqual({ ok: false, message: "quota" });
  });
});
