import { describe, expect, it } from "vitest";
import { formatSource } from "./source";

describe("formatSource", () => {
  it("builds a link", () => {
    expect(formatSource({ url: "https://a.test/x", title: "Hi" })).toBe(
      '<a href="https://a.test/x">Hi</a>',
    );
  });

  it("escapes & < > \" ' in both url and title", () => {
    expect(formatSource({ url: "https://a.test/?a=1&b=\"2\"", title: "<b>'x'</b> & y" })).toBe(
      '<a href="https://a.test/?a=1&amp;b=&quot;2&quot;">&lt;b&gt;&#39;x&#39;&lt;/b&gt; &amp; y</a>',
    );
  });

  it("falls back to the url when title is empty", () => {
    expect(formatSource({ url: "https://a.test/?q=1&r=2", title: "" })).toBe(
      '<a href="https://a.test/?q=1&amp;r=2">https://a.test/?q=1&amp;r=2</a>',
    );
  });
});
