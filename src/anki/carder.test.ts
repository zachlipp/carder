import { describe, expect, it } from "vitest";
import { createCarderAnki } from "./carder";
import type { AnkiAction, AnkiConnect } from "./connect";

type Call = { action: string; params: unknown };

function fakeConnect(models: string[]): { connect: AnkiConnect; calls: Call[] } {
  const calls: Call[] = [];
  const connect: AnkiConnect = {
    async invoke(action: AnkiAction, params: unknown) {
      calls.push({ action, params });
      const results: Record<AnkiAction, unknown> = {
        modelNames: models,
        deckNames: ["Default", "Bio"],
        addNote: 42,
        createModel: {},
        findNotes: [],
        notesInfo: [],
      };
      return results[action] as never;
    },
  };
  return { connect, calls };
}

const card = {
  deck: "Bio",
  question: "Q?",
  answer: "A",
  source: { url: "https://a.test/?a=1&b=2", title: "T" },
};

describe("createCarderAnki", () => {
  it("creates the model when missing", async () => {
    const { connect, calls } = fakeConnect(["Basic"]);
    await createCarderAnki(connect).ensureModel();
    expect(calls.map((c) => c.action)).toEqual(["modelNames", "createModel"]);
    expect(calls[1]?.params).toEqual({
      modelName: "Carder",
      inOrderFields: ["Question", "Answer", "Source"],
      cardTemplates: [
        {
          Name: "Card 1",
          Front: "{{Question}}",
          Back: "{{FrontSide}}<hr id=answer>{{Answer}}<br><br>{{Source}}",
        },
      ],
    });
  });

  it("skips createModel when the model exists", async () => {
    const { connect, calls } = fakeConnect(["Carder"]);
    await createCarderAnki(connect).ensureModel();
    expect(calls.map((c) => c.action)).toEqual(["modelNames"]);
  });

  it("adds a note after ensuring the model and returns its id", async () => {
    const { connect, calls } = fakeConnect(["Carder"]);
    const id = await createCarderAnki(connect).addNote(card);
    expect(id).toBe(42);
    expect(calls.map((c) => c.action)).toEqual(["modelNames", "addNote"]);
    expect(calls[1]?.params).toEqual({
      note: {
        deckName: "Bio",
        modelName: "Carder",
        fields: {
          Question: "Q?",
          Answer: "A",
          Source: '<a href="https://a.test/?a=1&amp;b=2">T</a>',
        },
        tags: ["carder"],
        options: { allowDuplicate: false },
      },
    });
  });

  it("passes deckNames through", async () => {
    const { connect } = fakeConnect([]);
    expect(await createCarderAnki(connect).deckNames()).toEqual(["Default", "Bio"]);
  });
});
