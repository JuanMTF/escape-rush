// @ts-check
// Configuración de ESLint (formato "flat", el único soportado desde v9).
// Reglas de calidad de código: prohíbe `any`, código muerto, etc.
// El orden importa: prettier va al final porque solo apaga reglas.
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import globals from 'globals';

export default defineConfig(
  {
    ignores: ['dist/**', 'node_modules/**', 'capturas/**', 'public/**'],
  },
  {
    // Código del juego y pruebas: TypeScript con reglas recomendadas.
    files: ['src/**/*.ts', 'pruebas/**/*.ts', '*.ts'],
    extends: [js.configs.recommended, tseslint.configs.recommended],
    languageOptions: {
      globals: { ...globals.browser },
    },
  },
  {
    // Herramientas de nodo (captura) y propios de Vite/Node. Incluye
    // globales de navegador porque los callbacks de pagina.evaluate()
    // se serializan y se ejecutan dentro de la página.
    files: ['herramientas/**/*.mjs', '*.mjs'],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: { ...globals.node, ...globals.browser },
    },
  },
  eslintConfigPrettier,
);
