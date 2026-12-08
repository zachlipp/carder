import { createAnkiConnect, createCarderAnki } from "../anki";
import { initAiPanel } from "./aiPanel";
import { $ } from "./dom";
import { initManualForm } from "./manualForm";
import { currentPage, type Page } from "./page";
import { initSettingsPanel } from "./settingsPanel";

const anki = createCarderAnki(createAnkiConnect());
let page: Page = { url: "", title: "" };
const getPage = () => page;

const settings = initSettingsPanel(anki);
initManualForm(anki, getPage, settings.deck);
const ai = initAiPanel(anki, getPage, settings.deck);

async function refreshPage(): Promise<void> {
  page = await currentPage();
  $("page-title").textContent = page.title;
  $("page-url").textContent = page.url;
  await ai.refresh();
}

browser.tabs.onActivated.addListener(() => void refreshPage());
browser.tabs.onUpdated.addListener((_id, _change, tab) => {
  if (tab.active) void refreshPage();
});

void refreshPage();
