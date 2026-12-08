import { suggestCards } from "../agent";
import { extractArticle } from "../extract/run";
import { createModel } from "../providers";
import { createSelectionStore } from "../selections";
import { acceptCard } from "./accept";
import { loadAiSettings } from "./aiSettings";
import type { CardSink } from "./card";
import { $, showStatus } from "./dom";
import { activeTabId, type Page } from "./page";
import { pageSelections, removeSent } from "./pageSelections";
import { renderReview } from "./renderReview";
import { renderSelections } from "./renderSelections";
import { addCards, removeCard, updateCard, type ReviewCard } from "./review";
import { errorMessage } from "./status";
import { MISSING_KEY_MESSAGE, runSuggest } from "./suggest";

export type AiPanel = { refresh(): Promise<void> };

const deps = { extract: extractArticle, makeModel: createModel, suggest: suggestCards };

export function initAiPanel(anki: CardSink, page: () => Page, deck: () => string): AiPanel {
  const status = $<HTMLElement>("ai-status");
  const generate = $<HTMLButtonElement>("generate");
  const lucky = $<HTMLButtonElement>("lucky");
  const store = createSelectionStore(browser.storage.session);
  const show = (message: string, isError: boolean) => showStatus(status, message, isError);

  let cards: ReviewCard[] = [];
  let nextId = 1;
  let busy = false;
  let pageCount = 0;

  function updateButtons(): void {
    generate.disabled = busy || pageCount === 0;
    lucky.disabled = busy;
  }

  async function refresh(): Promise<void> {
    const items = pageSelections(await store.list(), page().url);
    pageCount = items.length;
    renderSelections($("selections"), items, (index) => void store.remove(index));
    updateButtons();
  }

  function draw(): void {
    renderReview($("review"), cards, {
      onEdit: (id, patch) => (cards = updateCard(cards, id, patch)),
      onAccept: (id) => void accept(id),
      onDiscard: (id) => {
        cards = removeCard(cards, id);
        draw();
      },
    });
  }

  async function accept(id: number): Promise<void> {
    const card = cards.find((c) => c.id === id);
    if (!card) return;
    const result = await acceptCard(anki, deck(), card);
    if (!result.ok) return show(result.message, true);
    cards = removeCard(cards, id);
    draw();
    show("Added.", false);
  }

  async function suggest(texts: string[]): Promise<void> {
    const settings = await loadAiSettings(browser.storage.local);
    if (settings.apiKey === "") return show(MISSING_KEY_MESSAGE, true);
    const outcome = await runSuggest(deps, { tabId: await activeTabId(), settings, texts });
    if (!outcome.ok) return show(outcome.message, true);
    const { url, title } = outcome.article;
    cards = addCards(cards, outcome.cards, { url, title }, nextId);
    nextId += outcome.cards.length;
    draw();
    show(`Suggested ${outcome.cards.length} card(s).`, false);
    if (texts.length > 0) await removeSent(store, page().url, texts);
  }

  async function run(useSelections: boolean): Promise<void> {
    busy = true;
    updateButtons();
    show("Thinking…", false);
    try {
      const texts = useSelections ? pageSelections(await store.list(), page().url).map((p) => p.selection.text) : [];
      await suggest(texts);
    } catch (error) {
      show(errorMessage(error), true);
    } finally {
      busy = false;
      await refresh();
    }
  }

  generate.addEventListener("click", () => void run(true));
  lucky.addEventListener("click", () => void run(false));
  browser.storage.onChanged.addListener((_changes, area) => {
    if (area === "session") void refresh();
  });

  return { refresh };
}
