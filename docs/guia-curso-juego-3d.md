# Guía del curso · juego 3D (4 sesiones) — correspondencia con ESCAPE RUSH

> Recogido el 2026-12-17 de
> <https://aulaenlanube.com/programacion-ia/juego-3d/sesion-01/> … `-04/`.
> El usuario confirma: **"es solo una guía de estudio; el proyecto se hace
> como cada uno quiera y pueda"**. La usamos como referencia de contenido,
> no como itinerario (AGENTS §2.6). Fuentes: las 4 páginas de sesión.

## Qué pide el curso (resumen)

| Sesión | Contenido | Equivalente en nuestro plan |
|---|---|---|
| **01 · Fundamentos** | Escena, cámara, luces, **suelo con sombra proyectada**, cubos/esferas/cilindros, movimiento con WASD, `render()` animado | **S01** (hecho: además, paso fijo 1/60 s, TS estricto, tests, captura) |
| **02 · Mundo y física** | Plataformas (no suelo infinito), **Rapier** (cápsula personaje, gravedad, rocas con `Restitution`), **cámara orbital desde atrás con `lerp`**, **estacionario** vs **en curso**, botón jugar, **touch: 1 solo listener** (mitad izquierda mover, derecha saltar) | **S02-S05** (bloqueo, físicas, personaje) |
| **03 · IA y sonido** | **IA aliada** que sigue `checkpoints` y para en `Intermission`/`GameOver`, nunca gana; sonido con **HTML Audio** + `play()` (carga al hacer clic por política de autoplay) | Parcial: **audio** → S10 (fuera de alcance ahora); **IA** → no aplica (nuestro juego es multijugador) |
| **04 · UI** | Panel con **overlay** (puntos, vidas, pausa, game over, "¡Has ganado!"), **menú inicial**, **responsive** (`resize` + media queries), **controles táctiles** | **S11** (interfaz y multiplataforma) |

## Diferencias importantes (nuestro proyecto vs el curso)

- **Nosotros: carrera multijugador hasta 8 (D002).** El curso: aventura
  solitaria con **IA aliada**. Su sesión 03 no aplica tal cual → no
  implementamos IA que "nunca gana"; si algún día se quiere un rival NPC
  para probar sin segundo jugador, sería un extra preguntando antes.
- **Nuestro motor de reglas es puro y paso fijo**; el curso usa `dt`
  variable. Mantenemos lo nuestro (AGENTS §3).
- **Tests, TS estricto, ESLint, Prettier, niveles como datos, red
  Socket.IO**: el curso no llega ahí; es donde ganamos puntos de nota
  (rúbrica del profe: repo ordenado, defensa oral de "¿por qué?").
- **El curso no toca**: servidor, salas, sincronización, trampas
  letales, amenaza ambiental, adaptación de dificultad.

## Trucos técnicos del curso que sí adoptamos

1. **Rapier por npm y `await RAPIER.init()`** — el curso avisa de un
   bug con `import.meta.url` al copiar el `.js` a mano y de problemas de
   certificado CDN en España. Nosotros lo instalamos por npm (sin CDN);
   **comprobar `init()` en la S05** y si el bug aparece, seguir su
   workaround (copia local del compat + `globalThis.__RAPIER`).
2. **Cámara orbital con `lerp` y umbral de distancia** (S03) → directo a
   nuestro `src/escena/camara.ts`.
3. **Sombras: ajustar `shadow.camera`** (ya en AGENTS §12) y `receiveShadow`
   en el suelo (ya hecho en S01).
4. **Touch con un único `pointerdown`/`pointermove`** y zonas de la
   pantalla (S02/S04) → S11.
5. **`isIntermission` / `isGameOver` como booleanos** y overlays
   superpuestos con `z-index` → nuestro flujo de estados de carrera (S04).
6. **Audio:** HTML Audio simple, cargar con el primer clic del usuario →
   cuando entre sonido (S10+).
7. **Pantallas pequeñas:** media queries + `renderer.setSize` en `resize`
   (S04) → S11.

## Conclusión

El curso cubre nuestro **S01 (hecho), S02-S05 (en camino) y S11 (UI)** con
ideas válidas; no cubre multijugador ni nuestra calidad de ingeniería.
**Plan intacto**, incorporando los trucos de la lista anterior.
