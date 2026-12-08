import { createGoogleGenerativeAI } from "@ai-sdk/google";
import type { LanguageModel } from "ai";

export type ProviderConfig = { provider: "google"; model: string; apiKey: string };

export const DEFAULT_PROVIDER: Omit<ProviderConfig, "apiKey"> = {
  provider: "google",
  model: "gemini-3.8-flash",
};

export function createModel(config: ProviderConfig): LanguageModel {
  return createGoogleGenerativeAI({ apiKey: config.apiKey })(config.model);
}
