# Carder

Carder is a Firefox extension that turns the page you are reading into Anki flashcards. Open the sidebar, write a question and an answer, and Carder adds the note to Anki through AnkiConnect with a link back to the page.

## Setup

- Install Anki desktop and the AnkiConnect add-on (code 2055492159).
- Build: `npm install`, `npm run build`, `npm start` (runs `web-ext run`). Or load `dist/manifest.json` via about:debugging → This Firefox → Load Temporary Add-on.
- CORS: find the extension's Internal UUID at about:debugging → This Firefox → Carder. In Anki, open Tools → Add-ons → AnkiConnect → Config and add `"moz-extension://<that UUID>"` to `webCorsOriginList` (keep `"http://localhost"`), then restart Anki. The UUID changes with each install of a temporary add-on, so repeat this after reinstalling.

## Usage

- Click the Carder toolbar button to open the sidebar.
- Fill in Question and Answer, then click Add card.
- Notes land in the configured deck (default `Default`) with note type `Carder`, tag `carder`, and a Source field linking back to the page.

## AI suggestions

- Get a Gemini API key at https://aistudio.google.com/apikey and paste it into Settings in the sidebar. You can also change the model and the maximum number of suggested cards (default 10).
- Highlight text on a page, right-click and choose "Add to Carder", then click Generate to get cards about your selections. Or click Feeling lucky to get cards from the whole article.
- Review the suggested cards, edit the question and answer as you like, then Accept (adds the note to Anki) or Discard.
- The API key is stored unencrypted in `browser.storage.local`. Page text is sent to Google only when you click Generate or Feeling lucky.
