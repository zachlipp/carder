import type { Article, CarderGlobal } from "./types";

export async function extractArticle(tabId: number): Promise<Article> {
  const target = { tabId };
  await browser.scripting.executeScript({ target, files: ["extract.js"] });
  const [result] = await browser.scripting.executeScript({
    target,
    func: () => (globalThis as CarderGlobal).__carderExtract?.(),
  });
  const article = result?.result as Article | undefined;
  if (!article) {
    throw new Error("Could not read this page. Browser pages and some sites cannot be scripted.");
  }
  return article;
}
