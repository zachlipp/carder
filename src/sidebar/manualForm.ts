import { buildCard, type CardSink, type CardSource } from "./card";
import { $, showStatus } from "./dom";
import { errorMessage } from "./status";

export function initManualForm(anki: CardSink, page: () => CardSource, deck: () => string): void {
  const form = $<HTMLFormElement>("card-form");
  const question = $<HTMLTextAreaElement>("question");
  const answer = $<HTMLTextAreaElement>("answer");
  const status = $<HTMLElement>("status");

  async function submit(): Promise<void> {
    const result = buildCard({ deck: deck(), question: question.value, answer: answer.value, page: page() });
    if (!result.ok) return showStatus(status, result.message, true);
    try {
      await anki.addNote(result.card);
      question.value = "";
      answer.value = "";
      showStatus(status, "Added.", false);
    } catch (error) {
      showStatus(status, errorMessage(error), true);
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    void submit();
  });
}
