import { describe, expect, it } from "vitest";
import { toPage } from "./page";

describe("toPage", () => {
  it("extracts url and title", () => {
    expect(toPage({ url: "https://a.test/", title: "A", id: 1 } as never)).toEqual({
      url: "https://a.test/",
      title: "A",
    });
  });

  it("handles missing fields and missing tab", () => {
    expect(toPage({})).toEqual({ url: "", title: "" });
    expect(toPage(undefined)).toEqual({ url: "", title: "" });
  });
});
