module.exports = [
  { ignores: ["**/node_modules/**", ".nx/**"] },
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "commonjs",
      globals: {
        require: "readonly", module: "writable", process: "readonly", console: "readonly",
        __dirname: "readonly", setTimeout: "readonly", fetch: "readonly", URLSearchParams: "readonly",
      },
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-undef": "error",
      eqeqeq: "error",
      "prefer-const": "error",
    },
  },
];
