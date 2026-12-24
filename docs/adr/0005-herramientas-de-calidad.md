# ADR-0005 · Herramientas de calidad: ESLint, Prettier y TypeScript 6

- **Fecha:** 2026-12-17
- **Estado:** Aprobada (D015)

## Contexto

La S01 dejó el proyecto con `tsc` estricto pero sin lint ni formateo. Al
revisar en internet qué hace la comunidad (typescript-eslint, guía de Vite,
MDN), salieron cuatro mejoras: (1) ESLint con reglas de TypeScript para
prohibir `any` y cazar código muerto, (2) Prettier para formato uniforme,
(3) esperar una señal de "listo" en la captura en vez de dormir 2 s, y
(4) dos arreglos del bucle recomendados por MDN. Surgió un conflicto:
`typescript-eslint@8.76` pide `typescript >=4.8.4 <6.1.0` y el proyecto
tenía TypeScript 7.0.2 (ninguna versión, ni la canaria, soporta todavía
TypeScript 7).

## Decisión

1. **Bajar TypeScript a 6.0.3** (última versión soportada por
   typescript-eslint) en lugar de instalar con `--legacy-peer-deps`: se
   prioriza el combo oficial y soportado sobre la última versión.
2. Añadir **ESLint** (flat config, `js/recommended` +
   `typescript-eslint/recommended`) y **Prettier** con
   `eslint-config-prettier` al final. Nuevos comandos: `npm run lint`,
   `npm run format`, `npm run format:check`.
3. Añadir `noUncheckedIndexedAccess` al `tsconfig` (más estricto con
   accesos por índice).
4. Captura: la app marca `data-listo="1"` tras el **primer fotograma
   pintado** y `captura.mjs` espera esa señal (más dos `requestAnimationFrame`)
   en vez de dormir; además comprueba que el lienzo tiene tamaño distinto
   de cero antes de dar la imagen por buena.
5. Bucle: el **primer fotograma solo fija el reloj** (los navegadores
   esperan varios frames al arrancar y ese tiempo no es de juego) y se pide
   el siguiente `requestAnimationFrame` **al principio** del fotograma
   (recomendación de MDN).
6. Queda anotada para más adelante la **interpolación con `alpha`**
   (render entre pasos), pendiente de cuando haya objetos que se muevan
   (la S03 pasó sin necesitarla; sigue anotada para **S14**).

## Consecuencias

- `npm run lint` pasa a ser un check más de cierre junto a `typecheck`,
  `pruebas`, `build` y `captura`.
- TypeScript 6.0.3 en vez de 7: mismo lenguaje y mismo typecheck; cuando
  `typescript-eslint` soporte la 7, se sube (revisar en cada sesión).
- Prettier formatea `AGENTS.md` por estar en la raíz: se añadió a
  `.prettierignore` para que el fichero de instrucciones no cambie solo.
- La captura deja de tener la carrera de "dormir 2 s y esperar lo mejor".
