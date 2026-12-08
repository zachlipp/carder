import { describe, expect, it } from "vitest";
import { AnkiError, AnkiUnreachableError } from "../anki";
import { errorMessage, UNREACHABLE_MESSAGE } from "./status";

describe("errorMessage", () => {
  it("explains unreachable Anki", () => {
    expect(errorMessage(new AnkiUnreachableError("http://x"))).toBe(UNREACHABLE_MESSAGE);
  });

  it("passes through AnkiError messages", () => {
    expect(errorMessage(new AnkiError("cannot create note because it is a duplicate"))).toBe(
      "cannot create note because it is a duplicate",
    );
  });

  it("handles other errors and non-errors", () => {
    expect(errorMessage(new Error("boom"))).toBe("boom");
    expect(errorMessage("odd")).toBe("odd");
  });
});
