import type { LanguageModel } from "ai";
import type { Article, SuggestedCard, SuggestOptions } from "../agent";
import type { ProviderConfig } from "../providers";
import type { AiSettings } from "./aiSettings";
import { errorMessage } from "./status";

export const MISSING_KEY_MESSAGE = "Set your Gemini API key in Settings.";

export type SuggestDeps = {
  extract(tabId: number): Promise<Article>;
  makeModel(config: ProviderConfig): LanguageModel;
  suggest(options: SuggestOptions): Promise<SuggestedCard[]>;
};

export type SuggestInput = { tabId: number; settings: AiSettings; texts: string[] };

export type SuggestOutcome =
  | { ok: true; article: Article; cards: SuggestedCard[] }
  | { ok: false; message: string };

export async function runSuggest(deps: SuggestDeps, input: SuggestInput): Promise<SuggestOutcome> {
  const { tabId, settings, texts } = input;
  try {
    const article = await deps.extract(tabId);
    const model = deps.makeModel({ provider: "google", model: settings.model, apiKey: settings.apiKey });
    const cards = await deps.suggest({ model, article, selections: texts, maxCards: settings.maxCards });
    return { ok: true, article, cards };
  } catch (error) {
    return { ok: false, message: errorMessage(error) };
  }
}
