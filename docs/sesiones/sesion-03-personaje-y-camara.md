# Sesión S03 · Personaje, controles y cámara dual

- **Fecha prevista:** domingo 20-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ✅ (cerrada 2026-12-23; se hizo en 20-22 y 23-12)

## Objetivo

Controlar un personaje provisional por el circuito: correr, saltar, caer,
con **cámara en primera y tercera persona y opción en ajustes** (D003,
ADR-0002).

## Qué aprenderemos

Separar **entrada → intención → movimiento** (la cámara no decide el
movimiento), y por qué eso permite cambiar de cámara sin tocar la lógica.

## Decisiones que necesito que tomes

- [x] Controles: esquema de teclas (WASD + flechas) y ratón → **WASD o
      flechas + Espacio; ratón para mirar; Q/E (o botón izq.) para girar
      la cámara; V = vista libre**.
- [x] Cámara por defecto: tercera (propuesta) o primera → **tercera**.
- [x] Personaje provisional: caja/cápsula con marca, o modelo del curso →
      **cápsula con franja y "nariz"** (`jugador/vista.ts`), sustituible
      por el GLB sin tocar el controlador.

## Plan de trabajo

1. [x] `entrada.ts`: teclado y ratón → estructura `Entrada` (intención).
2. [x] Movimiento del personaje con esa intención → con **Rapier**
       (cápsula + controlador de personaje, D028/ADR-0018): suelo, muros
       y gravedad sin atravesar nada.
3. [x] Cámara de tercera persona (sigue con lerp) y de primera (en los
       ojos), con **Q/E** y ratón; seguimiento opcional (D029).
4. [x] Menú de ajustes mínimo: cambiar de cámara y activar/apagar
       «Seguir» (arranca en **no**).
5. [x] Recorte de cámara ante paredes (rayo) si da tiempo; si no, queda
       anotado para S04/S07 → **NO se hizo: queda anotado en
       `progreso.md` para S04/S07**.

## Cómo probarlo

- [x] `typecheck`, `pruebas`, `build` en verde → **verde** (140 pruebas).
- [x] Captura en tercera persona **y** en primera: se ven las dos →
      `captura.png` y `captura-primera.png`, miradas.
- [x] Probar a caminar, saltar y girar sin que la cámara se vuelva loca →
      usuario lo probó: «funciona bien» (2026-12-23); el giro automático
      se dejó **apagado por defecto** porque marea.

## Criterios para darla por terminada

- [x] Se recorre el circuito de S02 con el personaje.
- [x] Se cambia de cámara desde ajustes y se nota el cambio.
- [x] La lógica de movimiento no depende de la cámara → la cámara solo
      pasa un **número** (`giroCamara`) al controlador.
- [x] Docs y checklist al día.

## Resumen (al cerrar)

- **Hecho:** `entrada.ts` (teclado/ratón → intención), `controlador.ts`
  (intención → movimiento con Rapier: cápsula + character controller;
  velocidad y giro como funciones puras), `fisica/{mundo,colisiones}.ts`
  (mundo + colisiones estáticas puras desde los datos del nivel),
  `vista.ts` (cápsula provisional), `camara-jugador.ts` (tercera con
  lerp / primera en los ojos, Q/E + ratón, seguimiento opcional),
  `modos.ts` (V = vista libre), `ajustes.ts` (botones Cámara y Seguir),
  `ayuda-jugador.ts`, `vista-revision.ts` (posición fija por URL para
  las capturas) y `herramientas/captura.mjs` con los modos `primera` y
  `mercado`.
- **Arreglo de contenido:** la **juguetería** estaba tapada por un puesto
  → movida a `z = −27` y toldos de puestos de 3,2 a 2,6 m, con prueba de
  regresión ("ninguna tienda del mercado queda tapada").
- **Checks:** `typecheck` ✅ · `lint` ✅ · `format:check` ✅ ·
  `pruebas` ✅ (**140**) · `build` ✅ · `captura` ✅ **mirada** (3 fotos:
  tercera, primera y mercado).
- **Decisiones:** D029/ADR-0019 (cámara) y D028/ADR-0018 (Rapier
  adelantado a S03) — **ambas aprobadas** por el usuario 2026-12-23.
- **Pendiente para siguientes sesiones:** recorte de cámara con rayo
  (S04/S07); **S04**: obstáculos sólidos que se mueven + muerte/vidas;
  **S06**: puestos girados + mercancías; **S06-S07**: personajes de
  relleno; fuente en la `losa-resbaladiza`.
