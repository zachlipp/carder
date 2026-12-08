import { DEFAULT_PROVIDER } from "../providers";
import type { StorageArea } from "./settings";

export type AiSettings = { apiKey: string; model: string; maxCards: number };

export const DEFAULT_MAX_CARDS = 10;
export const MIN_CARDS = 1;
export const MAX_CARDS = 50;

export function parseMaxCards(value: unknown): number {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return DEFAULT_MAX_CARDS;
  return Math.min(MAX_CARDS, Math.max(MIN_CARDS, Math.round(n)));
}

export function parseAiSettings(raw: Record<string, unknown>): AiSettings {
  const { apiKey, model } = raw;
  return {
    apiKey: typeof apiKey === "string" ? apiKey.trim() : "",
    model: typeof model === "string" && model.trim() !== "" ? model.trim() : DEFAULT_PROVIDER.model,
    maxCards: parseMaxCards(raw["maxCards"]),
  };
}

export async function loadAiSettings(area: StorageArea): Promise<AiSettings> {
  const raw: Record<string, unknown> = {};
  for (const key of ["apiKey", "model", "maxCards"]) Object.assign(raw, await area.get(key));
  return parseAiSettings(raw);
}

export async function saveAiSettings(area: StorageArea, input: Record<string, unknown>): Promise<AiSettings> {
  const settings = parseAiSettings(input);
  await area.set({ ...settings });
  return settings;
}
