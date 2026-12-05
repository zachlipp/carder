import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { createAnkiConnect } from "./connect";
import { AnkiError, AnkiUnreachableError } from "./errors";

const servers: Server[] = [];

async function listen(reply: unknown, bodies: unknown[] = []): Promise<string> {
  const server = createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on("data", (c: Buffer) => chunks.push(c));
    req.on("end", () => {
      bodies.push(JSON.parse(Buffer.concat(chunks).toString()));
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(reply));
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

afterEach(() => {
  for (const s of servers.splice(0)) s.close();
});

describe("createAnkiConnect", () => {
  it("posts action, version 6 and params, and returns the result", async () => {
    const bodies: unknown[] = [];
    const url = await listen({ result: ["Default"], error: null }, bodies);
    const result = await createAnkiConnect(url).invoke("deckNames", {});
    expect(result).toEqual(["Default"]);
    expect(bodies).toEqual([{ action: "deckNames", version: 6, params: {} }]);
  });

  it("sends params through", async () => {
    const bodies: unknown[] = [];
    const url = await listen({ result: [1, 2], error: null }, bodies);
    await createAnkiConnect(url).invoke("findNotes", { query: "tag:carder" });
    expect(bodies).toEqual([{ action: "findNotes", version: 6, params: { query: "tag:carder" } }]);
  });

  it("throws AnkiError with the error message", async () => {
    const url = await listen({ result: null, error: "deck was not found" });
    const err = await createAnkiConnect(url)
      .invoke("deckNames", {})
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AnkiError);
    expect((err as Error).message).toBe("deck was not found");
  });

  it("throws AnkiUnreachableError when nothing is listening", async () => {
    const url = await listen({ result: null, error: null });
    const server = servers.pop();
    await new Promise((resolve) => server?.close(resolve));
    const err = await createAnkiConnect(url)
      .invoke("deckNames", {})
      .catch((e: unknown) => e);
    expect(err).toBeInstanceOf(AnkiUnreachableError);
  });

  it("does not express other actions", () => {
    const connect = createAnkiConnect();
    const probe = () => {
      // @ts-expect-error deleteNotes is not an allowed action
      void connect.invoke("deleteNotes", { notes: [1] });
    };
    expect(typeof probe).toBe("function");
  });
});
