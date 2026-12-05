import { AnkiError, AnkiUnreachableError } from "./errors";

export type CardTemplate = { Name: string; Front: string; Back: string };

export type NoteInfo = {
  noteId: number;
  modelName: string;
  tags: string[];
  fields: Record<string, { value: string; order: number }>;
};

export type AnkiActions = {
  addNote: {
    params: {
      note: {
        deckName: string;
        modelName: string;
        fields: Record<string, string>;
        tags: string[];
        options: { allowDuplicate: boolean };
      };
    };
    result: number;
  };
  createModel: {
    params: {
      modelName: string;
      inOrderFields: string[];
      cardTemplates: CardTemplate[];
    };
    result: unknown;
  };
  modelNames: { params: Record<string, never>; result: string[] };
  deckNames: { params: Record<string, never>; result: string[] };
  findNotes: { params: { query: string }; result: number[] };
  notesInfo: { params: { notes: number[] }; result: NoteInfo[] };
};

export type AnkiAction = keyof AnkiActions;

export type AnkiConnect = {
  invoke<A extends AnkiAction>(
    action: A,
    params: AnkiActions[A]["params"],
  ): Promise<AnkiActions[A]["result"]>;
};

type Envelope = { result: unknown; error: string | null };

async function post(endpoint: string, body: unknown): Promise<Envelope> {
  let response: Response;
  try {
    response = await fetch(endpoint, { method: "POST", body: JSON.stringify(body) });
  } catch (cause) {
    throw new AnkiUnreachableError(endpoint, { cause });
  }
  return (await response.json()) as Envelope;
}

export function createAnkiConnect(endpoint = "http://localhost:8765"): AnkiConnect {
  return {
    async invoke(action, params) {
      const envelope = await post(endpoint, { action, version: 6, params });
      if (envelope.error !== null) throw new AnkiError(envelope.error);
      return envelope.result as never;
    },
  };
}
