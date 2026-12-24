const expoConfig = require('eslint-config-expo/flat');

module.exports = [
  ...expoConfig,
  {
    ignores: ['dist/*', 'node_modules/*'],
  },
  {
    // The resolver-dependent import/* rules are disabled because
    // eslint-import-resolver-typescript failed to load under the ESLint 9
    // flat-config dependency combination this was written against. No
    // package.json is committed yet, so neither lint nor a TypeScript
    // typecheck can be run from a fresh clone; re-check whether these
    // rules can be re-enabled once the manifest lands. Everything else in
    // the Expo config — including react-hooks correctness rules — stays
    // active.
    rules: {
      'import/namespace': 'off',
      'import/no-unresolved': 'off',
      'import/default': 'off',
      'import/named': 'off',
      'import/no-cycle': 'off',
    },
  },
];
