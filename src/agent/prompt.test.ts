import { describe, expect, it } from "vitest";
import { buildPrompt } from "./prompt";
import { CONTEXT_CHARS, MAX_ARTICLE_CHARS } from "./truncate";

const article = { url: "https://e.com/a", title: "Frogs", text: "x".repeat(MAX_ARTICLE_CHARS + 500) };

describe("buildPrompt", () => {
  it("lucky mode covers the whole article up to the cap", () => {
    const p = buildPrompt(article, [], 7);
    expect(p).toContain("at most 7");
    expect(p).toContain("Title: Frogs");
    expect(p).toContain("x".repeat(MAX_ARTICLE_CHARS));
    expect(p).not.toContain("x".repeat(MAX_ARTICLE_CHARS + 1));
  });

  it("selection mode quotes selections and shortens the context", () => {
    const p = buildPrompt(article, ["Frogs breathe through skin", "Tadpoles have gills"], 3);
    expect(p).toContain("ONLY the selected passages");
    expect(p).toContain("Selection 1:\nFrogs breathe through skin");
    expect(p).toContain("Selection 2:\nTadpoles have gills");
    expect(p).toContain("x".repeat(CONTEXT_CHARS));
    expect(p).not.toContain("x".repeat(CONTEXT_CHARS + 1));
  });
});
