const commitlintConfig = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat",
        "fix",
        "docs",
        "style",
        "refactor",
        "perf",
        "test",
        "build",
        "ci",
        "chore",
        "revert",
      ],
    ],
    "scope-enum": [
      1,
      "always",
      ["web", "ui", "api", "db", "cron", "lib", "deps", "config", "release"],
    ],
    "subject-max-length": [2, "always", 72],
  },
};

export default commitlintConfig;
