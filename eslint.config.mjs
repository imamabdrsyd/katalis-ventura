import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      'react-hooks/exhaustive-deps': 'warn',
      // Warn, bukan error: masih ada `any` warisan yang dibersihkan bertahap.
      '@typescript-eslint/no-explicit-any': 'warn',
      // Prefiks `_` = sengaja tak dipakai (parameter route wajib, destructuring buang field).
      '@typescript-eslint/no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      // Aturan React Compiler dari eslint-plugin-react-hooks v7. Proyek ini React 18
      // tanpa compiler; pola yang ditandai (setState di effect untuk sinkronisasi,
      // baca ref saat render, useMemo/useCallback manual) sah di sini. Merapikannya
      // = refactor tersendiri — backlog, bukan bagian migrasi ESLint 9.
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
    },
  },
  {
    // Fixture Playwright memakai parameter `use`, bukan hook React.
    files: ['tests/e2e/**'],
    rules: { 'react-hooks/rules-of-hooks': 'off' },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Hasil generate Supabase — jangan disunting manual.
    'src/types/database.types.ts',
  ]),
]);
