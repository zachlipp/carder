import { MockLanguageModelV4 } from "ai/test";
import { describe, expect, it } from "vitest";
import { suggestCards } from "./suggest";

const article = { url: "https://e.com/a", title: "Frogs", text: "Frogs are amphibians." };

function fakeModel(cards: unknown[]) {
  const prompts: string[] = [];
  const model = new MockLanguageModelV4({
    doGenerate: async (options) => {
      prompts.push(JSON.stringify(options.prompt));
      return {
        content: [{ type: "text", text: JSON.stringify({ cards }) }],
        finishReason: { unified: "stop", raw: undefined },
        usage: {
          inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined },
          outputTokens: { total: 1, text: 1, reasoning: undefined },
        },
        warnings: [],
      };
    },
  });
  return { model, prompts };
}

describe("suggestCards", () => {
  it("returns cards and sends the lucky prompt when nothing is selected", async () => {
    const { model, prompts } = fakeModel([{ question: "What are frogs?", answer: "Amphibians" }]);
    const cards = await suggestCards({ model, article, selections: [], maxCards: 5 });
    expect(cards).toEqual([{ question: "What are frogs?", answer: "Amphibians" }]);
    expect(prompts[0]).toContain("most important facts in the article");
  });

  it("sends the selection prompt when selections exist", async () => {
    const { model, prompts } = fakeModel([]);
    await suggestCards({ model, article, selections: ["moist skin"], maxCards: 5 });
    expect(prompts[0]).toContain("ONLY the selected passages");
    expect(prompts[0]).toContain("moist skin");
  });

  it("slices to maxCards", async () => {
    const many = Array.from({ length: 6 }, (_, i) => ({ question: `q${i}`, answer: `a${i}` }));
    const { model } = fakeModel(many);
    const cards = await suggestCards({ model, article, selections: [], maxCards: 2 });
    expect(cards.map((c) => c.question)).toEqual(["q0", "q1"]);
  });

  it("drops cards with empty question or answer", async () => {
    const { model } = fakeModel([
      { question: "  ", answer: "a" },
      { question: "q", answer: "" },
      { question: " ok ", answer: " yes " },
    ]);
    const cards = await suggestCards({ model, article, selections: [], maxCards: 5 });
    expect(cards).toEqual([{ question: "ok", answer: "yes" }]);
  });
});
