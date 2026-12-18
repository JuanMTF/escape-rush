# Sesión S01 · Proyecto montado + escena + captura

- **Fecha prevista:** viernes 18-12-2026 · **Fecha real:** jueves 17-12-2026
  (un día antes de lo previsto) · **Duración:** 2,5-3 h
- **Estado:** ✅ terminada

## Objetivo

Que el proyecto exista y se vea: Vite + TypeScript estricto + Three.js +
Rapier + Vitest, una escena 3D funcionando y una captura mirada.

## Qué aprenderemos

Montaje del proyecto, estructura de carpetas real, bucle a paso fijo
1/60 s y cómo mira el agente el resultado (captura).

## Decisiones que necesito que tomes

- [x] Estructura de carpetas: **confirmada tal cual** la del `../AGENTS.md`
      §4 por el usuario (2026-12-17).
- [x] Nombre de la carpeta/entrada: **sin cambios** (carpeta `3D Juego`,
      entrada `index.html` en la raíz, paquete `escape-rush`).

## Plan de trabajo (bloques de 15-30 min)

- [x] `package.json` + `tsconfig` estricto + `base: "./"` en `vite.config.ts`.
- [x] Dependencias: `three`, `@types/three`, `@dimforge/rapier3d-compat`
      (instaladas, aún sin usar), `vitest`, `puppeteer` (aprobado su script
      de instalación para bajar Chromium).
- [x] Carpetas: `src/{escena,jugador,fisica,mapa,pruebas,amenazas,partida,red,ui}`,
      `pruebas/`, `herramientas/`, `capturas/`, `public/`.
- [x] `src/config.ts` con los primeros números (paso fijo, gravedad, luces...).
- [x] Escena base: renderer, cámara, luces (sol con sombras ajustadas),
      suelo y disco de salida.
- [x] Bucle a paso fijo 1/60 s (`src/escena/bucle.ts` + `src/partida/logica.ts`
      separadas) con comentario del porqué.
- [x] `herramientas/captura.mjs` (puppeteer headless con
      `--use-angle=swiftshader`) → `capturas/captura.png`.

## Cómo probarlo

- [x] `npm run typecheck` sin errores.
- [x] `npm run pruebas` — 4 pruebas verdes (`pruebas/logica.test.ts`).
- [x] `npm run build` en verde (aviso normal de tamaño: three.js pesa ~530 kB;
      se atacará en la sesión de rendimiento S14).
- [x] `npm run captura` y **mirar la imagen**: se ve cielo, suelo, disco de
      salida y sombras — sin errores en consola.

## Criterios para darla por terminada

- [x] Los cuatro checks de arriba en verde.
- [x] Sin `any` ni `@ts-ignore`.
- [x] La estructura de carpetas coincide con `../AGENTS.md` §4.
- [x] `progreso.md` y este checklist actualizados.

## Resumen (al cerrar)

**Hecho:** proyecto montado de cero (Vite 8 + TS estricto + Three + Vitest +
Puppeteer), escena base visible con sol y sombras, bucle a paso fijo 1/60 s
con lógica pura separada, primera prueba automática y captura verificada.

**Pendiente / siguiente:** S02 (sáb 19-12) — esquema a mano y blockout del
nivel 1 (templo): salida, recorrido, obstáculos y meta. Rapier está
instalado pero sin usar (llega en la S04). Decisiones abiertas D001, D002,
D006-D009, D011 siguen sin bloquear.

**Averías corregidas durante la sesión:** import sin usar en `bucle.ts`
(lo detectó `typecheck`), 404 de favicon (icono vacío en `index.html`) y
aviso DEP0190 de Node en `captura.mjs` (se lanza Vite con node directamente).

**Mejoras de la tarde (D015 / ADR-0005)**, tras comparar con la comunidad:
ESLint (`npm run lint`) + Prettier (`npm run format`), TypeScript bajado a
6.0.3 (typescript-eslint no soporta aún la 7), `noUncheckedIndexedAccess`,
captura esperando la señal de "listo" del propio juego en vez de dormir 2 s
(con comprobación de lienzo), y dos arreglos del bucle según MDN (primer
fotograma solo fija el reloj; pedir el siguiente frame al principio).
**Pendiente anotado:** interpolación con `alpha` cuando haya movimiento
(S03/S14) y alias `@/` cuando crezca la profundidad de imports (S02+).
