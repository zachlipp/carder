import { describe, expect, it } from "vitest";
import { truncate } from "./truncate";

describe("truncate", () => {
  it("leaves short text alone", () => {
    expect(truncate("abc", 5)).toBe("abc");
  });

  it("cuts long text to the limit", () => {
    expect(truncate("abcdef", 4)).toBe("abcd");
  });
});
