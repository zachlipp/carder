import type { PageSelection } from "./pageSelections";

export function renderSelections(
  container: HTMLElement,
  items: PageSelection[],
  onRemove: (index: number) => void,
): void {
  container.replaceChildren();
  if (items.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "No selections on this page.";
    container.append(empty);
    return;
  }
  for (const { index, selection } of items) {
    const row = document.createElement("li");
    const text = document.createElement("span");
    text.textContent = selection.text;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => onRemove(index));
    row.append(text, remove);
    container.append(row);
  }
}
