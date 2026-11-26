/** 
 * For the tseslint.config (recommended, stylistic,...), visit: https://typescript-eslint.io/rules/ 
 * The rules may be overriden in "rules", e.g "@typescript-eslint/no-unused-vars": "warn";
 * 
 */

const eslint = require("@eslint/js");
const { defineConfig } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const importX = require("eslint-plugin-import-x");
const { createTypeScriptImportResolver } = require("eslint-import-resolver-typescript");

module.exports = defineConfig([
  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
      importX.flatConfigs.typescript,
    ],
    settings: {
      "import-x/resolver-next": [
        createTypeScriptImportResolver({
          alwaysTryTypes: true,
          project: "./tsconfig.json",
        }),
      ],
    },
    processor: angular.processInlineTemplates,
    rules: {
      "@typescript-eslint/no-unused-vars": "warn",
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "type"],
      "@typescript-eslint/no-import-type-side-effects": "error",
      "@angular-eslint/directive-selector": ["error", {
        type: "attribute",
        prefix: "app",
        style: "camelCase",
      }],
      "@angular-eslint/component-selector": ["error", {
        type: "element",
        prefix: "app",
        style: "kebab-case",
      }],
      "import-x/no-cycle": ["error", {
        maxDepth: 3,
        ignoreExternal: true,
      }],
      "import-x/consistent-type-specifier-style": ["error", "prefer-top-level"],
      "import-x/order": ["warn", {
        groups: [
          "builtin",
          "external",
          "internal",
          "parent",
          "sibling",
          "index",
          "type",
        ],
        pathGroups: [
          { pattern: "@angular/**", group: "external", position: "before" },
          { pattern: "@ionic/**", group: "external", position: "before" },
          { pattern: "rxjs{,/**}", group: "external", position: "before" },
          { pattern: "firebase{,/**}", group: "external", position: "before" },
          { pattern: "@core/**", group: "internal", position: "after" },
        ],
        pathGroupsExcludedImportTypes: ["builtin", "type"],
        "newlines-between": "never",
      }],
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility,
    ],
    rules: {},
  },
]);