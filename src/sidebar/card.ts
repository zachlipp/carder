import type { NewCard } from "../anki";
import type { Page } from "./page";

export type FormValues = { deck: string; question: string; answer: string; page: Page };

export type CardResult = { ok: true; card: NewCard } | { ok: false; message: string };

export function buildCard({ deck, question, answer, page }: FormValues): CardResult {
  const q = question.trim();
  const a = answer.trim();
  if (q === "") return { ok: false, message: "Question is required." };
  if (a === "") return { ok: false, message: "Answer is required." };
  return { ok: true, card: { deck, question: q, answer: a, source: { url: page.url, title: page.title } } };
}
