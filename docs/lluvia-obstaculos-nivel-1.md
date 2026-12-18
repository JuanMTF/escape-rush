# Lluvia de ideas · Obstáculos del nivel 1 (templo inundado)

> Investigación + propuestas del 2026-12-17. **No es diseño cerrado:**
> cada bloque espera la decisión del usuario (casilla pendiente de la
> S02). Fuentes al final.

---

## 1. Qué dicen los juegos y la teoría (investigado)

### Principios que hacen que un obstáculo guste

1. **Justo, no punitivo:** el fallo debe ser culpa del jugador, no del
   diseño. Crash Bandicoot: "la ruta lineal daba la información
   necesaria → cualquier muerte era del jugador". Evitar muertes sin
   aviso ("leap of faith" sin ver dónde se aterriza).
2. **Aviso previo:** un obstáculo peligroso se **ve venir** (sombra,
   sonido, animación de carga). Fall Guys: todo se anticipa; la gracia
   es el *timing*, no la sorpresa.
3. **Variedad:** "no resolver el mismo problema otra vez" (gamedesignskills).
   Crash combinaba rodillos + zorros + troncos + huecos en "paleta de
   obstáculos" que se recombina y **sube de dificultad** por niveles.
4. **Cadencia con descanso:** obstáculo → zona tranquila → obstáculo
   (Crash: los huecos entre enemigos se llenaban de cajas). Sin pausas,
   frustra; sin peligro, aburre.
5. **Efecto memoria:** los obstáculos **memorables** son los que dan
   identidad (la roca gigante persiguiendo de Crash "Boulders", el
   T-Rex de Crash 4, la babosa subiendo de Fall Guys).
6. **Física chapucera = gracia:** que salgan volando los jugadores y
   los objetos es divertido en sí (Fall Guys: "chaotic fun, lots of
   falling over"). Encaja con nuestro motor de físicas.
7. **Progresión:** primero se enseña el obstáculo **fácil**, luego se
   complica (Crash: mismo conjunto, combinaciones más duras).

### Tipos que mejor funcionan (según análisis de juegos)

| Tipo | Ejemplos reales | ¿Encaja en nuestro templo? |
|---|---|---|
| Persecución (huir hacia delante) | Roca persiguiendo (Crash), T-Rex, babosa subiendo | ✅ ideal con el agua subiendo |
| Rodillos/péndulos de timing | Rodillos laterales (Crash), mazos giratorios (Fall Guys) | ✅ trampas de mecanismo antiguo |
| Suelo que cede/desaparece | Plataformas que se rompen, baldosas falsas | ✅ losa del templo desmoronada |
| Golpes laterales | Manoplas, martillos, puertas que abren | ✅ estatuas con brazo |
| Superficies resbaladizas | Hielo, lodo (Slime Climb) | ✅ suelo mojado/ musgo |
| Viento/ráfagas | Aire que empuja o tira (Fall Guys, gusts) | ✅ ya está en la amenaza |
| Caída de objetos | Roca, hielo, escombros (lista r/gamedesign) | ✅ **idea del usuario** |
| Enemigos en patrulla | Zorros, tortugas (Crash) | ✅ **idea del usuario** |
| Huecos y plataformas móviles | Clásicos | ✅ ya en el diseño |
| Puzles de botón/peso | Bloques conmutadores | ✅ sala de estatuas (D006) |

---

## 2. Las ideas del usuario (con mi valoración técnica)

| # | Idea | Qué da al juego | Coste en S02 (blockout) | Veredicto |
|---|---|---|---|---|
| U1 | **Animales corriendo** por el recorrido (jabalíes, perros, monos) | Enemigo en patrulla tipo Crash; desvía la mirada y obliga a esquivar | Caja con trayectoria → **muy barato** | **Sí** |
| U2 | **Piedras cayendo de tejados/paredes** | Aviso previo (sombra en suelo) + timing; el clásico de Indiana Jones | Caja que cae + sombra → **barato** | **Sí** |
| U3 | **Carro con caballo desbocado** cruzando o persiguiendo | Persecución tipo "Boulders" de Crash → **el más memorable** | Caja larga en trayectoria → **barato** (el modelo ya vendrá después) | **Sí, estrella** |
| U4 | **Ropa tendida que vuela con el viento** y sale volando | Atmósfera + la propia ropa tira al jugador al pasar | Malla simple + empuje → **barato** | **Sí, de ambiente y trampa ligera** |
| U5 | **Cosas cayendo al suelo** (tejados, escombros) | Relleno de tensión entre obstáculos, avisadas con sombra | Igual que U2 → **barato** | **Sí** |

Todas son **baratas en blockout** (cajas con trayectoria) y encajan con
"realismo en 3D" que pide el usuario. Ninguna mata al instante: empujan,
retrasan o pierden fuerza — coherente con D017 (paintball no mata) y con
el principio de "justo, no punitivo".

---

## 3. Ideas mías (templo de las Tres Aguas + amenaza de agua)

**Trampas de mecanismo (egipcio/romano):**
- T1 · **Puertas que se cierran** con ariete (timing para pasar).
- T2 · **Rodillos laterales** con jeroglíficos (mecanismo de sala).
- T3 · **Suelo resbaladizo** (losa mojada + musgo) que frena y desvía.
- T4 · **Baldosas que se hunden** (pierden altura y saltan al agua).
- T5 · **Puente romano que se derrumba** por tramos (correr rápido).

**Naturaleza y ambiente (lo que pide el usuario):**
- T6 · **Ráfagas de viento** por pasillos abiertos (empuja a un lado).
- T7 · **Animales que huyen en manada** cruzando (pánico por el agua).
- T8 · **Goteras que deslizan** la losa (efecto resbalón).

**Amenaza de agua (ya aprobada, D005):**
- T9 · **El agua sube**: nada es estático; si te paras, te alcanza.
- T10 · **Salientes que se inundan** — el atajo arriesgado se moja.

**Sala del puzle (D006, aparte):**
- T11 · Estatuas que se mueven (ya decidido, S10).

---

## 4. Paquete propuesto para el **tramo inicial** (decisión pendiente S02)

Criterio: **justo, memorable, barato en blockout, sube de dificultad**
(D018: progresión por tramos). El tramo 1 enseña a correr y saltar.

| Tramo | Obstáculos | Dificultad |
|---|---|---|
| **1 · Salida (aprender)** | U5 (cosas cayendo, con sombra) + U4 (ropa tendida que empuja) + U1 (un animal cruzando) | Muy amable: todo se ve venir |
| **2 · Plaza (mezclar)** | U2 (piedras cayendo) + T3 (losa resbaladiza) + U1 (manada) | Media: timing + esquivar |
| **3 · Calle del templo (reto)** | U3 (**carro desbocado** cruzando) + T1 (puerta que se cierra) + T6 (ráfaga de viento) | Alta: el carro exige mirar ambos lados |
| **4 · Interior (puzle y agua)** | T4 (baldosas que se hunden) + T5 (puente que se derrumba) + T9 (el agua sube) | Máxima: la amenaza apremia |

**Mi recomendación para empezar:** aprobar el **tramo 1 entero** (U4,
U5, U1) para la S02 — es lo que se puede blockear y probar ya — y decidir
el resto de tramos a medida que se construyan (evita disechar 600 m de
antemano; el curso y Crash recomiendan **construir → probar → iterar**).

**Decisión del usuario (2026-12-17) → D020 (ADR-0010):** se aprueban
**los tramos 1 y 2** para el blockout de la S02; los tramos 3 y 4
(carro desbocado, puerta que cierra, baldosas que se hunden, puente,
agua) se decidirán **cuando se construyan**, iterando.

---

## Fuentes

- Reddit r/gamedesign · lista de obstáculos de plataformas.
- Smith & Schreiber, *A Framework for Analysis of 2D Platformer Levels*
  (ACM 2008): plataformas, obstáculos, ayudas, coleccionables, gatillos.
- gamedesignskills.com · 3D platformer level design (variedad, cadencia,
  progresión, "challenging but fair").
- all-things-andy-gavin.com · Making Crash Bandicoot (paleta de
  obstáculos, niveles introductorios y repetición con twists).
- Crash Mania · Crash 4 analysis; GameSpot · Crash 4 (justo, nunca injusto).
- Fall Guys: interviews (Mediatonic), rankings y reviews — percepción
  de los jugadores, "chaotic fun", Slime Climb como referencia de agua
  subiendo.
