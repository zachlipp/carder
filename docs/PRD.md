# Carder

Carder converts information in your browser into knowledge you retain. It's an extension that runs in your browser and works with you to create question/answer pairs from the page so you can have flashcards to study.

## Goals

### v1: Manual flow
- If the extension is enabled, the Firefox sidebar shows a "question/answer" form field.
- Submitting the form creates a note in Anki through AnkiConnect. The deck name is configurable, defaulting to `Default` (Anki's default).
    - AnkiConnect's `webCorsOriginList` must include the extension's `moz-extension://` origin. Provide a one-time setup step in the README
- The notes:
  - Type `Carder` (created if it does not exist)
    - Fields:
      - `Question`
      - `Answer`
      - `Source`, which the extension automatically populated with `<a href="{url}">{title}</a>`
    - Tagged `carder`
- If Anki or AnkiConnect is unreachable, the sidebar shows an error and the card information stays in the form

### v2: AI

- When you highlight text, the context menu offers "Add to Carder". Each selection you add is collected in the sidebar.
- One "Generate" click runs the agent over all collected selections, with the extracted article as light context.
- A "Feeling lucky" button runs the agent over the whole article, extracted with Readability.
  - Configurable max suggested cards per page, defaulting to 10
- Suggested cards appear in the sidebar. You can edit each one, then accept or discard it. Accepted cards follow the v1 path.
- The LLM runs only when you click. No page is analyzed automatically.
- The default provider is Google Gemini Flash, using an API key you enter in the options.
- Switching provider means changing a provider id, a model string and a key. No agent code changes.

### v3: Quality

- Before suggesting cards, the agent searches existing Anki notes with `findNotes` / `notesInfo`. It skips duplicates or rephrases them.
- Running Feeling lucky twice on the same page adds no duplicate cards.
- A DeepEval harness that you maintain scores the agent's output over fixtures. A Node CLI runs the agent and writes JSON, and pytest + DeepEval read that JSON.
- You can write fixtures by hand. You can also save them from a dev-only "Save as fixture" button in the sidebar.

## Non-goals

- Deleting, editing or moving existing Anki notes. The Anki client exposes no such actions.
- An offline queue for when Anki isn't running.
- A self-critique pass inside the agent. The evals replace it.
- Following links, using context from more than one page, or annotating the page inline.
- Browsers other than Firefox. Mobile.
- Secure key storage. The API key is stored in `browser.storage.local`.
- Cost metering or spending caps.
- Wiring up a second provider in v2.
