import { loadAiSettings, saveAiSettings, type AiSettings } from "./aiSettings";
import { $ } from "./dom";
import { DEFAULT_DECK, loadDeck, saveDeck } from "./settings";

export type SettingsPanel = { deck(): string };

type DeckSource = { deckNames(): Promise<string[]> };

async function fillDecks(anki: DeckSource): Promise<void> {
  try {
    const list = $("decks");
    for (const name of await anki.deckNames()) {
      const option = document.createElement("option");
      option.value = name;
      list.append(option);
    }
  } catch {
    // Anki may be closed; the deck input still works as free text.
  }
}

export function initSettingsPanel(anki: DeckSource): SettingsPanel {
  const deckInput = $<HTMLInputElement>("deck");
  const apiKey = $<HTMLInputElement>("api-key");
  const model = $<HTMLInputElement>("model");
  const maxCards = $<HTMLInputElement>("max-cards");

  const fillAi = (s: AiSettings): void => {
    apiKey.value = s.apiKey;
    model.value = s.model;
    maxCards.value = String(s.maxCards);
  };

  deckInput.addEventListener("change", () => void saveDeck(browser.storage.local, deckInput.value));
  for (const input of [apiKey, model, maxCards]) {
    input.addEventListener("change", () => {
      const raw = { apiKey: apiKey.value, model: model.value, maxCards: maxCards.value };
      void saveAiSettings(browser.storage.local, raw).then(fillAi);
    });
  }

  void fillDecks(anki);
  void loadDeck(browser.storage.local).then((deck) => (deckInput.value = deck));
  void loadAiSettings(browser.storage.local).then(fillAi);

  return { deck: () => deckInput.value.trim() || DEFAULT_DECK };
}
