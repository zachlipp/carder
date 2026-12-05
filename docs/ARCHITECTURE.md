# Carder — Architecture

```mermaid
flowchart LR
  subgraph Firefox
    BG[background event page] -->|selections| SS[(browser.storage.session)]
    SB[sidebar_action page] --> SS
    SB --> SL[(browser.storage.local: deck, card cap, provider, model, key)]
    SB -->|scripting.executeScript| EX[extractor: @mozilla/readability]
    SB --> AG[agent: Vercel AI SDK Agent]
    AG --> PR[providers: @ai-sdk/google]
    AG --> AK[anki client]
    SB --> AK
  end
  PR --> GEM[Google Gemini API]
  AK --> AC[AnkiConnect on localhost:8765] --> ANKI[Anki desktop]
  FX[(evals/fixtures/*.json)] --> CLI[Node CLI: agent-batch]
  CLI --> AG
  FX --> FAKE[fake anki client] --> AG
  CLI --> OUT[(evals/out/*.json)] --> DE[pytest + DeepEval]
```

## Components

- **background** (`src/background/`): Registers the "Add to Carder" context menu and writes selections to `browser.storage.session`.
- **sidebar** (`src/sidebar/`, vanilla TypeScript DOM): Holds all of the UI: the manual card form, the selection list, the Generate and Feeling lucky buttons, the review list and the settings. The agent runs here.
- **extractor** (`src/extract/`): A function injected into the page that returns `{url, title, text}` using `@mozilla/readability`.
- **agent** (`src/agent/`): A Vercel AI SDK `Agent` with a zod card schema. The `LanguageModel`, the Anki client and the card cap are injected. The `searchAnki` tool arrives in v3.
- **providers** (`src/providers/`): Maps `{provider, model, key}` to an AI SDK `LanguageModel`. It is the only module that imports `@ai-sdk/*`.
- **anki client** (`src/anki/`): A typed AnkiConnect wrapper and the only module that talks to `localhost:8765`. It allows `addNote`, `createModel`, `modelNames`, `deckNames`, `findNotes` and `notesInfo`. It exposes no delete or update actions.
- **agent-batch** (`cli/`, Node): Runs the same agent over fixture files and writes the output JSON. In place of AnkiConnect it injects a fake Anki client that serves existing notes from the fixture, so evals run without Anki.
- **evals** (`evals/`, Python, uv, pytest, DeepEval): Reads the output JSON and scores it.

## Permissions

- v1: `storage`, `tabs`, `http://localhost:8765/*`.
- v2 adds `contextMenus` for selections, and `scripting` plus `<all_urls>` for extraction.

## Dependency rules

- Only `providers/` imports `@ai-sdk/*` provider packages.
- Only `anki/` calls `fetch` against AnkiConnect.
- `agent/` does not import `sidebar/` or `background/`.
- `cli/` imports `agent/`, `providers/`, and types only from `anki/`.
