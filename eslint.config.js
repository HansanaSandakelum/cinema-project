import js from '@eslint/js';
import boundaries from 'eslint-plugin-boundaries';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const tests = ['**/*.test.{ts,tsx}', 'src/test/**'];
const clientImport = {
  group: ['**/api/client'],
  message: 'Only files in an api/ folder call the server. Use a hook or an api/ function.',
};
const element = (type) => ({ element: { type } });

export default tseslint.config(
  {
    ignores: [
      'dist',
      'design',
      'node_modules',
      'public',
      'src/mocks/generated',
      'playwright-report',
      'test-results',
    ],
  },
  js.configs.recommended,
  { files: ['**/*.{ts,tsx}'], extends: [tseslint.configs.strict, tseslint.configs.stylistic] },
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat['recommended-latest']],
    plugins: { boundaries },
    settings: {
      'import/resolver': { './tools/eslint-resolver.cjs': {} },
      'boundaries/include': ['src/**/*'],
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app' },
        { type: 'feature', pattern: 'src/features/*', capture: ['name'] },
        { type: 'shared', pattern: 'src/shared' },
        { type: 'config', pattern: 'src/config' },
        { type: 'mocks', pattern: 'src/mocks' },
      ],
    },
    rules: {
      // app -> features -> shared. A feature is entered only through its index.ts.
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            { from: element('*'), allow: { to: element('config') } },
            { from: element(['app', 'feature', 'mocks']), allow: { to: element('shared') } },
            {
              from: element(['app', 'feature', 'mocks']),
              allow: { to: { element: { type: 'feature', fileInternalPath: 'index.ts' } } },
            },
            { from: element('app'), allow: { to: element('mocks') } },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Use apiRequest from shared/api/client.' },
      ],
      'no-restricted-imports': ['error', { patterns: [clientImport] }],
      'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true, named: true } }],
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXAttribute[name.name="dangerouslySetInnerHTML"]',
          message: 'API content is never trusted as HTML.',
        },
        {
          selector: 'JSXAttribute Literal[value=/#[0-9a-fA-F]{3,8}\\b/]',
          message: 'Use a theme colour from styles/index.css.',
        },
      ],
      'no-console': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': ['error', { 'ts-ignore': true, 'ts-nocheck': true }],
    },
  },
  {
    files: ['src/shared/api/**', 'src/features/**/api/**', 'src/mocks/payment/testPaymentApi.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
  { files: ['src/shared/api/client.ts'], rules: { 'no-restricted-globals': 'off' } },
  { files: ['src/shared/lib/logger.ts'], rules: { 'no-console': 'off' } },
  {
    files: tests,
    rules: {
      'no-restricted-imports': 'off',
      'no-restricted-globals': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}', 'scripts/**'],
    languageOptions: {
      globals: {
        process: 'readonly',
        console: 'readonly',
        URL: 'readonly',
        require: 'readonly',
        exports: 'writable',
        __dirname: 'readonly',
      },
    },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
);
