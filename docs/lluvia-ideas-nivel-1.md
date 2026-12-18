# Lluvia de ideas · Nivel 1 (templo inundado) y sala de inicio

> Investigación + propuestas del 2026-12-17. **No es diseño cerrado:**
> cada bloque espera la decisión del usuario. Fuentes en
> [`referencias-s02.md`](referencias-s02.md) y enlaces de este fichero.

---

## 1. Temática visual única (mezcla sutil maya + egipcio + romano)

### Qué aporta cada cultura (investigado)

| Cultura | Rasgos reconocibles | Para qué nos sirve |
|---|---|---|
| **Maya** | Pirámice escalonada con escalera monumental, cresta sobre el templo (roof comb), bóveda careta, mascarillas de serpiente, estuco pintado en rojo | Silueta del nivel vista de lejos; identidad |
| **Egipcio** | **Pilono** (puerta monumental en trapecio), sala **hipóstila** (bosque de columnas de papiro), eje axial de luz a oscuridad, oro y lapislázuli | Estructura de las salas y recorrido interior |
| **Romano** | **Arco de medio punto**, podium con escalón frontal, mosaicos, plazas (foro), columnas corintias | Puentes, puertas y zonas de descanso |

### Tres opciones de mezcla

- **A · "El Templo de las Tres Aguas" (recomendada):** eje central
  **egipcio** (pilono de entrada → hipóstila → santuario), tramos
  exteriores con **pirámide maya** escalonada y cresta como hito visible
  desde cualquier punto, **arcos romanos** en puentes y puertas de
  secciones. Paleta: caliza clara + estuco rojo maya + agua turquesa +
  oro egipcio. *Ventaja:* cada zona se reconoce de un vistazo (ayuda al
  jugador y a la evaluación visual); la mezcla es sutil porque cada
  cultura "aporta" una zona, no se mezclan en el mismo muro.
- **B · Sintética total:** los tres estilos en cada sala. Más original,
  pero caótico y difícil de leer.
- **C · Solo maya con detalles exóticos:** más rápido de construir,
  menos distintiva (el usuario pidió algo que destaque).

---

## 2. Sala de inicio estilo mercado medieval (lobby)

### La idea del usuario

Plaza-mercado donde se espera a los jugadores y se configuran:
puesto de **ropa** (color, texturas, gorros/sombreros), puesto de
**armas** (espadas, armaduras, pistolas, metralletas), puesto de
**curas** y puesto de **comida** (guardar y recuperar fuerzas). Cuando
todos están listos —o pasan 3-4 minutos— **estallido** y sale la carrera.

### Lo que dice la evaluación (investigado)

- Los jurados puntúan **"diversión inmediata"**: si no engancha en los
  primeros minutos, la nota baja (criterios de competiciones de game dev
  y de Arcade Spot: gameplay 30%, controles 20%, rendimiento 20%).
- **Consecuencia directa:** una espera fija de 3-4 minutos *mataría* la
  primera impresión. Propuesta: espera con **botón "¡LISTO!"** y cuenta
  atrás corta (la sala se puede saltar al instante en solitario).

### Conflicto de alcance (avisar, norma 7)

- **Armas con efecto** (pistolas, metralletas) cambiarían el juego:
  hoy el diseño aprobado es **carrera a pie con trampas, sin combate**
  (`diseno.md` §4 y §9: personalización fuera de alcance). Meterlas es
  cambiar el diseño → requiere decisión explícita.
- **Opciones:**
  1. **Mercado cosmético puro** (recomendada): ropa, colores, gorros y
     "armas" solo visuales (como gorro de soldado). Encaja en el plan
     (S06 menús, S15 sala) sin tocar reglas.
  2. Cosmético + objetos de carrera (comida = impulso puntual, cura =
     recuperarse de una caída): añade jugabilidad ligera, toca reglas
     (S05+).
  3. Mercado con combate real: cambia el diseño; fuera del plan actual.

---

## 3. Recorrido y dificultad (¿adaptativa por jugador?)

### Qué se encontró (investigado)

Existe mucho sobre **DDA** (*Dynamic Difficulty Adjustment*): revisión
sistemática (Springer 2024), lógica difusa, KNN, tipo Elo de jugador…
Las tres necesidades clásicas (Andrade et al.): (1) seguir la habilidad
del jugador, (2) mantener el equilibrio, (3) **que la adaptación no se
note**. En multijugador hay estudios (MDPI 2026) con algoritmo de
*rating* por jugador que funciona, pero costoso.

### Opciones

- **A · Progresión fija por tramos (recomendada para empezar):** el
  circuito sube de dificultad de salida a meta (tramo 1 muy amable:
  sin perder en los primeros 10 m…; tramo final duro). Justo lo que
  pide el usuario ("que suba poco a poco"). Todos los jugadores ven lo
  mismo → **coherente con el estado compartido** y con el servidor
  validador (D009). Fácil de probar y equilibrar.
- **B · Adaptativa por jugador (rating individual):** cada jugador
  lleva una puntuación tipo Elo (sube al saltar bien, baja al caerse) y
  eso elige **variante** de sus obstáculos/pistas del puzle (no el
  mapa: pistas más o menos evidentes, puntos de reaparición más
  generosos). *Problemas:* en carrera compartida un jugador con mapa
  más fácil sería injusto visible para el resto; más complejidad en
  red; móvil y PC con rendimiento distinto. Se puede reservar la
  adaptividad a lo **invisible** (pistas, ayuda al reaparecer).
- **C · Híbrida por fases:** A para el mapa (S02-S12) y B experimental
  solo en pistas de puzle cuando exista red (S15+), con el rating
  guardado por sesión.

### Rendimiento (móvil + PC + online)

La dificultad adaptativa no debe añadir coste de dibujado: es lógica
pura (paso fijo 1/60 s), se prueba con Vitest y el servidor solo
valida. No choca con el requisito de 60 fps.

---

## 4. Qué le gustará a la gente que puntúa (investigado)

Síntesis de los criterios de jurados (game dev competitions, Arcade
Spot, GDC "early stage evaluation", GameFlow):

1. **Diversión inmediata** — los primeros segundos deciden.
2. **Accesibilidad** — que se entienda sin manual; dificultad suave al
   principio (coincide con lo que pide el usuario).
3. **Estabilidad** — que no se rompa ni se cuelgue (nuestros 6 checks).
4. **Presentación** — estilo artístico coherente y reconocible (la
   mezcla de culturas da **originalidad**, que es un criterio aparte).
5. **Rendimiento** — 60 fps en PC y móvil.
6. **Originalidad** — mercadillo + templo de tres culturas + amenaza de
   agua es una combinación poco vista.

**Implicaciones prácticas:** lobby saltable y corto, tramo inicial
ameno, estilo visual con personalidad, cero bugs en la demo.

---

## 5. Paquete recomendado (para decidir)

| Bloque | Recomendación |
|---|---|
| Temática | **A · Templo de las Tres Aguas** (egipcio en el eje, maya en la silueta, romano en puentes) |
| Lobby | Mercado medieval **cosmético** + botón "¡LISTO!" + cuenta atrás corta; estallido de salida |
| Dificultad | **A** ahora (progresión por tramos), **C** como experimento futuro en pistas |
| Obstáculos | Básicos de carrera al inicio y subiendo (ya decidido en S02) |

**Decisiones del usuario (2026-12-17) → D016-D019 (ADR-0006 a ADR-0009):**

- Temática: **A · Templo de las Tres Aguas** (D016).
- Lobby: **opción 2 ampliada** — cosmético + objetos de carrera, con
  **armas de paintball** (manchan y restan fuerza, nunca matan) (D017).
- Dificultad: **C · híbrida** — progresión fija por tramos ahora,
  rating adaptativo experimental en S15+ (D018).
- Espera: red → botón **"¡LISTO!"**; individual → cuenta atrás
  **aleatoria 40-60 s** con botón de listo para adelantarla (D019).

*Quedan sin decidir de este documento: nombre del paquete y si la
espera máxima del lobby necesita acortarse para la demo (se verá en
S11 con la interfaz real).*
