import { describe, expect, it } from "vitest";
import { buildCard } from "./card";

const page = { url: "https://a.test/", title: "A" };

describe("buildCard", () => {
  it("builds a trimmed card", () => {
    expect(buildCard({ deck: "D", question: " q ", answer: " a\n", page })).toEqual({
      ok: true,
      card: { deck: "D", question: "q", answer: "a", source: page },
    });
  });

  it("rejects a blank question", () => {
    expect(buildCard({ deck: "D", question: "  ", answer: "a", page })).toEqual({
      ok: false,
      message: "Question is required.",
    });
  });

  it("rejects a blank answer", () => {
    expect(buildCard({ deck: "D", question: "q", answer: "", page })).toEqual({
      ok: false,
      message: "Answer is required.",
    });
  });
});
