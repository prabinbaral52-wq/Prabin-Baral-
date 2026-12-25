import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import firebaseRulesPlugin from '@firebase/eslint-plugin-security-rules';

export default defineConfig([
  globalIgnores(['.next/**', 'out/**', 'build/**', 'dist/**', 'next-env.d.ts']),
  ...nextVitals,
  firebaseRulesPlugin.configs['flat/recommended'],
]);

