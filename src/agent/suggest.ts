import { Output, ToolLoopAgent } from "ai";
import type { LanguageModel, ToolSet } from "ai";
import { z } from "zod";
import { buildPrompt, INSTRUCTIONS } from "./prompt";
import type { Article, SuggestedCard } from "./types";

const cardsSchema = z.object({
  cards: z.array(z.object({ question: z.string(), answer: z.string() })),
});

export type SuggestOptions = {
  model: LanguageModel;
  article: Article;
  selections: string[];
  maxCards: number;
  tools?: ToolSet;
};

export function cleanCards(cards: SuggestedCard[], maxCards: number): SuggestedCard[] {
  return cards
    .map((c) => ({ question: c.question.trim(), answer: c.answer.trim() }))
    .filter((c) => c.question !== "" && c.answer !== "")
    .slice(0, maxCards);
}

export async function suggestCards(options: SuggestOptions): Promise<SuggestedCard[]> {
  const { model, article, selections, maxCards, tools } = options;
  const agent = new ToolLoopAgent({
    model,
    instructions: INSTRUCTIONS,
    tools,
    output: Output.object({ schema: cardsSchema }),
  });
  const { output } = await agent.generate({
    prompt: buildPrompt(article, selections, maxCards),
  });
  return cleanCards(output.cards, maxCards);
}
