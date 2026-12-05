import type { AnkiConnect } from "./connect";
import { formatSource, type Source } from "./source";

const MODEL = "Carder";

export type NewCard = {
  deck: string;
  question: string;
  answer: string;
  source: Source;
};

export type CarderAnki = {
  ensureModel(): Promise<void>;
  addNote(card: NewCard): Promise<number>;
  deckNames(): Promise<string[]>;
};

export function createCarderAnki(connect: AnkiConnect): CarderAnki {
  const { invoke } = connect;

  async function ensureModel(): Promise<void> {
    const names = await invoke("modelNames", {});
    if (names.includes(MODEL)) return;
    await invoke("createModel", {
      modelName: MODEL,
      inOrderFields: ["Question", "Answer", "Source"],
      cardTemplates: [
        {
          Name: "Card 1",
          Front: "{{Question}}",
          Back: "{{FrontSide}}<hr id=answer>{{Answer}}<br><br>{{Source}}",
        },
      ],
    });
  }

  async function addNote({ deck, question, answer, source }: NewCard): Promise<number> {
    await ensureModel();
    return invoke("addNote", {
      note: {
        deckName: deck,
        modelName: MODEL,
        fields: { Question: question, Answer: answer, Source: formatSource(source) },
        tags: ["carder"],
        options: { allowDuplicate: false },
      },
    });
  }

  return { ensureModel, addNote, deckNames: () => invoke("deckNames", {}) };
}
