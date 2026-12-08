import { describe, expect, it } from "vitest";
import { normalizeText } from "./normalize";

describe("normalizeText", () => {
  it("collapses runs of spaces and tabs", () => {
    expect(normalizeText("a   b\t\tc")).toBe("a b c");
  });

  it("collapses runs of blank lines to one", () => {
    expect(normalizeText("a\n\n\n\n b")).toBe("a\n\nb");
  });

  it("trims and normalizes line endings", () => {
    expect(normalizeText("  \r\na \r\n b\n\n")).toBe("a\nb");
  });

  it("returns empty for whitespace", () => {
    expect(normalizeText(" \n\t ")).toBe("");
  });
});
