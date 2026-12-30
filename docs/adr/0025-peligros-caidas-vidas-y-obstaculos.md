# ADR-0025 · Peligros de la S04: caídas, vidas y obstáculos

- **Fecha:** 2026-12-27
- **Estado:** Aprobada (D035)

## Contexto

La S04 necesita decidir qué le pasa al jugador cuando cae a un hueco o
choca con un obstáculo que se mueve. Antes de codificar, el agente
plantó tres preguntas por el chat (`general` #124) y el usuario las
contestó con «1 si 2 si 3 si» (#125). También se preguntó qué hacer al
agotar las vidas y si se añadía coyote time/buffer de salto.

## Decisión

1. **Caer a un hueco:** cuesta **1 vida** y reapareces en el **último
   checkpoint** alcanzado.
2. **Agotar las vidas:** vuelta a la **salida** con el cronómetro
   corriendo (la carrera no se corta; cuándo termina decide la S05) y
   vidas recargadas (`CONFIG.recargarVidas`).
3. **Salto:** **coyote time** (0,1 s después de salirse del borde) +
   **buffer de salto** (0,1 s antes de aterrizar). Un salto «gasta» el
   coyote: no regala doble salto en el aire.
4. **Obstáculos que se mueven:**
   - las **rocas que caen** (`cicloVertical`) **matan** (misma
     penalización que caer: 1 vida + checkpoint);
   - lo que **cruza** (`recorrido`: animal, ropa con viento) solo
     **empuja** al jugador en la dirección del recorrido (8 m/s);
   - la **losa resbaladiza** (musgo mojado) **quita aceleración** al
     que la pisa (24 → 8 m/s²), así que arranca y frena mal.
5. **Colisión:** cada obstáculo es un **cuerpo cinemático de posición**
   de Rapier movido con `posicionEn()` de `trayectorias.ts`, la MISMA
   función que `cargador.ts` usa para dibujarlo: la imagen y el choque
   no se pueden desincronizar. No son dinámicos porque una roca de 2 m
   con gravedad acabaría rodando por el mapa dejando de ser obstáculo
   de diseño.

## Consecuencias

- La lógica vive en `partida/estado.ts` (vidas, checkpoints, caídas) y
  `partida/peligros.ts` (toque cápsula-caja, reacción, losa resbaladiza):
  puras, probadas con Vitest sin renderizar.
- `main.ts` solo aplica: `resolverPeligros()` y `perderVida()` por paso
  fijo; `fisica/obstaculos.ts` sincroniza los cuerpos antes de
  `mundo.avanzar(dt)`.
- El jugador ve un HUD de vidas y avisos (`ui/hud.ts`).
- Los números (vidas, coyote, buffer, empuje, aceleración resbaladiza)
  están en `config.ts` para poder ajustarlos sin tocar código.
- Queda fuera el **fin de carrera** por vidas agotadas: es regla de la
  S05.
