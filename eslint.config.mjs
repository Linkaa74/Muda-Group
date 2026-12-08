import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default [
  {
    ignores: ['dist/**/*', 'node_modules/**/*', 'js/**/*', 'server.js', 'tests/**/*'],
  },
  firebaseRulesPlugin.configs['flat/recommended'],
];
