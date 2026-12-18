# Sesión S03 · Personaje, controles y cámara dual

- **Fecha prevista:** domingo 20-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

Controlar un personaje provisional por el circuito: correr, saltar, caer,
con **cámara en primera y tercera persona y opción en ajustes** (D003,
ADR-0002).

## Qué aprenderemos

Separar **entrada → intención → movimiento** (la cámara no decide el
movimiento), y por qué eso permite cambiar de cámara sin tocar la lógica.

## Decisiones que necesito que tomes

- [ ] Controles: esquema de teclas (WASD + flechas) y ratón.
- [ ] Cámara por defecto: tercera (propuesta) o primera.
- [ ] Personaje provisional: caja/cápsula con marca, o modelo del curso.

## Plan de trabajo

1. `entrada.ts`: teclado y ratón → estructura `Entrada` (intención).
2. Movimiento del personaje con esa intención (sin física todavía:
   velocidad + gravedad simple es suficiente aquí).
3. Cámara de tercera persona (sigue con retardo) y de primera (en el
   jugador).
4. Menú de ajustes mínimo: cambiar de cámara y volver.
5. Recorte de cámara ante paredes (rayo) si da tiempo; si no, queda
   anotado para S04/S07.

## Cómo probarlo

- [ ] `typecheck`, `pruebas`, `build` en verde.
- [ ] Captura en tercera persona **y** en primera: se ven las dos.
- [ ] Probar a caminar, saltar y girar sin que la cámara se vuelva loca.

## Criterios para darla por terminada

- [ ] Se recorre el circuito de S02 con el personaje.
- [ ] Se cambia de cámara desde ajustes y se nota el cambio.
- [ ] La lógica de movimiento no depende de la cámara.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*
