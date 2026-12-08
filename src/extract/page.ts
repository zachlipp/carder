import { Readability } from "@mozilla/readability";
import { normalizeText } from "./normalize";
import type { Article, CarderGlobal } from "./types";

function extract(): Article {
  const parsed = new Readability(document.cloneNode(true) as Document).parse();
  const title = parsed?.title || document.title;
  const text = parsed?.textContent || document.body.innerText;
  return { url: location.href, title, text: normalizeText(text ?? "") };
}

(globalThis as CarderGlobal).__carderExtract = extract;
