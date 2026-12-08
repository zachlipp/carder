import { buildCard, type CardSink } from "./card";
import { errorMessage } from "./status";
import type { ReviewCard } from "./review";

export type AcceptResult = { ok: true } | { ok: false; message: string };

export async function acceptCard(
  anki: CardSink,
  deck: string,
  card: ReviewCard,
): Promise<AcceptResult> {
  const built = buildCard({ deck, question: card.question, answer: card.answer, page: card.source });
  if (!built.ok) return built;
  try {
    await anki.addNote(built.card);
    return { ok: true };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
