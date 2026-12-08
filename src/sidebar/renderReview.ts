import type { ReviewCard } from "./review";

export type ReviewHandlers = {
  onEdit(id: number, patch: { question?: string; answer?: string }): void;
  onAccept(id: number): void;
  onDiscard(id: number): void;
};

function field(label: string, value: string, onInput: (value: string) => void): HTMLLabelElement {
  const wrapper = document.createElement("label");
  wrapper.append(label);
  const area = document.createElement("textarea");
  area.value = value;
  area.addEventListener("input", () => onInput(area.value));
  wrapper.append(area);
  return wrapper;
}

function button(label: string, onClick: () => void): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.textContent = label;
  el.addEventListener("click", onClick);
  return el;
}

function renderCard(card: ReviewCard, handlers: ReviewHandlers): HTMLElement {
  const item = document.createElement("li");
  const source = document.createElement("div");
  source.className = "source";
  source.textContent = card.source.title || card.source.url;
  item.append(
    source,
    field("Question", card.question, (question) => handlers.onEdit(card.id, { question })),
    field("Answer", card.answer, (answer) => handlers.onEdit(card.id, { answer })),
    button("Accept", () => handlers.onAccept(card.id)),
    button("Discard", () => handlers.onDiscard(card.id)),
  );
  return item;
}

export function renderReview(container: HTMLElement, cards: ReviewCard[], handlers: ReviewHandlers): void {
  container.replaceChildren(...cards.map((card) => renderCard(card, handlers)));
}
