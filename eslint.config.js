import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist/", "node_modules/", "evals/"] },
  ...tseslint.configs.recommended,
  {
    files: ["**/*.ts"],
    rules: {
      "max-lines": ["error", { max: 200, skipBlankLines: true, skipComments: true }],
      complexity: ["error", 10],
      "max-depth": ["error", 3],
      "max-params": ["error", 4],
      "no-restricted-globals": [
        "error",
        { name: "fetch", message: "Only src/anki/ talks to AnkiConnect. Inject a client instead." },
      ],
    },
  },
  {
    files: ["src/anki/**/*.ts"],
    rules: { "no-restricted-globals": "off" },
  },
  {
    files: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            { name: "vitest", importNames: ["vi"], message: "No mocks or spies. Inject a real fake." },
          ],
          patterns: [
            { group: ["**/__mocks__/**", "jest-mock", "sinon"], message: "No mocks. Inject a real fake." },
          ],
        },
      ],
    },
  },
);
