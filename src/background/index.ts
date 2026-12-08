import { createSelectionStore } from "../selections";

const MENU_ID = "add-to-carder";
const store = createSelectionStore(browser.storage.session);

browser.action.onClicked.addListener(() => {
  void browser.sidebarAction.toggle();
});

browser.runtime.onInstalled.addListener(() => {
  browser.contextMenus.create({ id: MENU_ID, title: "Add to Carder", contexts: ["selection"] });
});

browser.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId !== MENU_ID) return;
  void store.add({
    text: info.selectionText ?? "",
    url: tab?.url ?? "",
    title: tab?.title ?? "",
  });
});
