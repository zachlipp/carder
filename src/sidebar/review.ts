import type { SuggestedCard } from "../agent";
import type { CardSource } from "./card";

export type ReviewCard = { id: number; question: string; answer: string; source: CardSource };

export function addCards(list: ReviewCard[], cards: SuggestedCard[], source: CardSource, firstId: number): ReviewCard[] {
  const added = cards.map((c, i) => ({ id: firstId + i, question: c.question, answer: c.answer, source }));
  return [...list, ...added];
}

export function updateCard(
  list: ReviewCard[],
  id: number,
  patch: Partial<Pick<ReviewCard, "question" | "answer">>,
): ReviewCard[] {
  return list.map((c) => (c.id === id ? { ...c, ...patch } : c));
}

export function removeCard(list: ReviewCard[], id: number): ReviewCard[] {
  return list.filter((c) => c.id !== id);
}
