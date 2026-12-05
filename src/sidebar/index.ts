import { createAnkiConnect, createCarderAnki } from "../anki";
import { buildCard } from "./card";
import { currentPage, type Page } from "./page";
import { loadDeck, saveDeck } from "./settings";
import { errorMessage } from "./status";

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;

const anki = createCarderAnki(createAnkiConnect());
const form = $<HTMLFormElement>("card-form");
const deckInput = $<HTMLInputElement>("deck");
const question = $<HTMLTextAreaElement>("question");
const answer = $<HTMLTextAreaElement>("answer");
const status = $<HTMLElement>("status");

let page: Page = { url: "", title: "" };

function show(message: string, isError: boolean): void {
  status.textContent = message;
  status.className = isError ? "error" : "";
}

async function refreshPage(): Promise<void> {
  page = await currentPage();
  $("page-title").textContent = page.title;
  $("page-url").textContent = page.url;
}

async function fillDecks(): Promise<void> {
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

async function submit(): Promise<void> {
  const result = buildCard({
    deck: deckInput.value.trim() || "Default",
    question: question.value,
    answer: answer.value,
    page,
  });
  if (!result.ok) return show(result.message, true);
  try {
    await anki.addNote(result.card);
    question.value = "";
    answer.value = "";
    show("Added.", false);
  } catch (error) {
    show(errorMessage(error), true);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  void submit();
});

deckInput.addEventListener("change", () => {
  void saveDeck(browser.storage.local, deckInput.value);
});

browser.tabs.onActivated.addListener(() => void refreshPage());
browser.tabs.onUpdated.addListener((_id, _change, tab) => {
  if (tab.active) void refreshPage();
});

void refreshPage();
void fillDecks();
void loadDeck(browser.storage.local).then((deck) => {
  deckInput.value = deck;
});
