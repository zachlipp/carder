import { describe, expect, it } from "vitest";
import { addCards, removeCard, updateCard } from "./review";

const source = { url: "https://x.test", title: "X" };
const other = { url: "https://y.test", title: "Y" };

describe("review list", () => {
  it("appends cards with ids and their source page", () => {
    const first = addCards([], [{ question: "q1", answer: "a1" }], source, 1);
    const list = addCards(first, [{ question: "q2", answer: "a2" }, { question: "q3", answer: "a3" }], other, 2);
    expect(list.map((c) => c.id)).toEqual([1, 2, 3]);
    expect(list[0]?.source).toEqual(source);
    expect(list[2]?.source).toEqual(other);
  });

  it("does not mutate the input list", () => {
    const list = addCards([], [{ question: "q", answer: "a" }], source, 1);
    addCards(list, [{ question: "q2", answer: "a2" }], source, 2);
    expect(list).toHaveLength(1);
  });

  it("updates only the matching card", () => {
    const list = addCards([], [{ question: "q1", answer: "a1" }, { question: "q2", answer: "a2" }], source, 1);
    const next = updateCard(list, 2, { answer: "edited" });
    expect(next[0]).toEqual(list[0]);
    expect(next[1]).toMatchObject({ question: "q2", answer: "edited", source });
  });

  it("removes by id", () => {
    const list = addCards([], [{ question: "q1", answer: "a1" }, { question: "q2", answer: "a2" }], source, 1);
    expect(removeCard(list, 1).map((c) => c.id)).toEqual([2]);
    expect(removeCard(list, 99)).toHaveLength(2);
  });
});
