import { describe, expect, it } from "vitest";
import type { NewCard } from "./card";
import { acceptCard } from "./accept";

const card = { id: 1, question: " q ", answer: " a ", source: { url: "https://src.test", title: "Src" } };

describe("acceptCard", () => {
  it("adds the card with its own source page and the given deck", async () => {
    const added: NewCard[] = [];
    const result = await acceptCard({ addNote: async (c) => (added.push(c), 1) }, "Bio", card);
    expect(result).toEqual({ ok: true });
    expect(added).toEqual([
      { deck: "Bio", question: "q", answer: "a", source: { url: "https://src.test", title: "Src" } },
    ]);
  });

  it("rejects blank fields without calling Anki", async () => {
    let called = false;
    const anki = { addNote: async () => ((called = true), 1) };
    const result = await acceptCard(anki, "Default", { ...card, answer: "  " });
    expect(result).toEqual({ ok: false, message: "Answer is required." });
    expect(called).toBe(false);
  });

  it("reports Anki failures", async () => {
    const anki = {
      addNote: async (): Promise<number> => {
        throw new Error("duplicate");
      },
    };
    expect(await acceptCard(anki, "Default", card)).toEqual({ ok: false, message: "duplicate" });
  });
});
