const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: ['./jsconfig.json'],
        },
        node: {
          extensions: ['.js', '.jsx', '.json'],
        },
      },
    },
    rules: {
      // jsconfig paths aren't read by the TS resolver without a tsconfig;
      // tell import/no-unresolved to trust the @/ alias directly.
      'import/no-unresolved': ['error', { ignore: ['^@/'] }],
    },
    ignores: ['dist/*', 'node_modules/*', 'android/*', 'ios/*', '.expo/*'],
  },
]);
