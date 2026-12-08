module.exports = {
  forbidden: [
    {
      name: "ai-sdk-only-in-providers",
      severity: "error",
      from: { pathNot: "^src/providers/" },
      to: { path: "@ai-sdk/" },
    },
    {
      name: "agent-is-ui-free",
      severity: "error",
      from: { path: "^src/agent/" },
      to: { path: "^src/(sidebar|background)/" },
    },
    {
      name: "cli-allowed-imports",
      severity: "error",
      from: { path: "^cli/" },
      to: { path: "^src/", pathNot: "^src/(agent|providers|anki)/" },
    },
    {
      name: "cli-anki-types-only",
      severity: "error",
      from: { path: "^cli/" },
      to: { path: "^src/anki/", dependencyTypesNot: ["type-only"] },
    },
    {
      name: "no-circular",
      severity: "error",
      from: {},
      to: { circular: true },
    },
    {
      name: "fan-in-cap",
      severity: "error",
      from: { pathNot: "\\.test\\.ts$" },
      module: { path: "^(src|cli)/", numberOfDependentsMoreThan: 5 },
    },
    {
      name: "no-orphans",
      severity: "warn",
      from: { orphan: true, pathNot: "\\.(test|d)\\.ts$" },
      to: {},
    },
  ],
  options: {
    doNotFollow: { path: "node_modules" },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: "tsconfig.json" },
  },
};
