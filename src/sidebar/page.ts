export type Page = { url: string; title: string };

export type TabLike = { url?: string; title?: string };

export function toPage(tab: TabLike | undefined): Page {
  return { url: tab?.url ?? "", title: tab?.title ?? "" };
}

export async function currentPage(): Promise<Page> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return toPage(tab);
}
