import { CONTEXT_CHARS, MAX_ARTICLE_CHARS, truncate } from "./truncate";
import type { Article } from "./types";

export const INSTRUCTIONS = `You write Anki flashcards that help a reader durably remember what they read.

Rules:
- One fact per card.
- The question must be self-contained. Never write "according to the article" or "in this text".
- No yes/no questions.
- Keep answers short: a word, a phrase, or one sentence.
- Prefer the most important and durable facts.
- Do not write trivia about the page itself (author, date, site, layout).`;

function header(article: Article): string {
  return `Title: ${article.title}\nURL: ${article.url}`;
}

function selectionPrompt(article: Article, selections: string[], maxCards: number): string {
  const quoted = selections.map((s, i) => `Selection ${i + 1}:\n${s}`).join("\n\n");
  return [
    `Write at most ${maxCards} flashcards about ONLY the selected passages below.`,
    "The article is background context only; do not make cards from it beyond what the selections cover.",
    quoted,
    `${header(article)}\n\nArticle context:\n${truncate(article.text, CONTEXT_CHARS)}`,
  ].join("\n\n");
}

function luckyPrompt(article: Article, maxCards: number): string {
  return [
    `Write at most ${maxCards} flashcards covering the most important facts in the article below.`,
    `${header(article)}\n\nArticle:\n${truncate(article.text, MAX_ARTICLE_CHARS)}`,
  ].join("\n\n");
}

export function buildPrompt(article: Article, selections: string[], maxCards: number): string {
  return selections.length === 0
    ? luckyPrompt(article, maxCards)
    : selectionPrompt(article, selections, maxCards);
}
