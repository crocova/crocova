module.exports = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat", // New feature
        "fix", // Bug fix
        "docs", // Documentation
        "style", // Formatting, no code change
        "refactor", // Code change that neither fixes bug nor adds feature
        "perf", // Performance improvement
        "test", // Adding tests
        "chore", // Maintenance
        "revert", // Revert commit
      ],
    ],
    "subject-case": [0], // Allow any case for subject
  },
}
