import ts from "typescript-eslint";
export default [
  {
    files: ["src/**/*.ts", "src/**/*.tsx"],
    languageOptions: {
      parser: ts.parser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: { "@typescript-eslint": ts.plugin },
    rules: {
      "no-debugger": "error",
      "no-duplicate-case": "error",
      "@typescript-eslint/no-unused-vars": "error",
      "no-unreachable": "error",
    },
  },
];
