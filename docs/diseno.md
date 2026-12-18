# Diseño de ESCAPE RUSH (nombre provisional)

> **ESTADO: APROBADO por el usuario (2026-12-16).** Redactado por el agente
> a partir de las respuestas del usuario y validado por él. El diseño sigue
> siendo suyo: si algo hay que cambiar, se cambia y se anota en
> `decisiones.md`. Las decisiones que siguen abiertas (D001, D002, D006,
> D007, D008, D009, D011) están en `decisiones.md`.

---

## 1. Idea

Carrera **a pie** en 3D, en el navegador, hasta **8 jugadores conectados**.
Los jugadores recorren un circuito con trampas, caídas y **salas con
puzles** (acertijos y mecanismos como mover estatuas para salir) y tienen
que llegar a la meta antes que nadie.

- **Nombre:** provisional `ESCAPE RUSH`. El definitivo se decide después:
  puede salir de los personajes o de la historia por la que corren (D001).
- **Duración de carrera:** unos **20 minutos** de juego (D010).
- **Ritmo:** cada mapa tiene una **amenaza ambiental** que avanza y obliga a
  no quedarse quieto.

## 2. Bucle de juego

1. Sala de partida y selección de personaje.
2. Se muestra el mapa y empieza la cuenta atrás.
3. Salida. Se recorre el circuito corriendo.
4. Trampas, caídas y salas con puzles que abren puertas, puentes o atajos.
5. La amenaza del mapa avanza.
6. Meta. Se muestra la clasificación y los tiempos.

## 3. Los niveles (D004)

Cuatro temáticas, y si llega alguna más, se amplía. **Se empieza por el 1**
y no se abre el siguiente hasta que el primero esté completo y jugable:

| # | Temática | Amenaza (D005) | Estado |
|---|---|---|---|
| 1 | **Templo inundado** | El agua va subiendo | **Primero** |
| 2 | Fortaleza volcánica | Calor / lava ficticia | Pendiente |
| 3 | Mansión encantada | Un fantasma patrulla | Pendiente |
| 4 | Laboratorio secreto | Por definir (láseres, radiación...) | Pendiente |

Cada nivel lleva: salida, recorrido, obstáculos, una o dos **salas con
puzle**, checkpoints y meta.

## 4. Mecánicas

- Correr, saltar, esquivar trampas y recuperarse de caídas.
- **Puzles de sala:** acertijos y mecanismos (mover estatuas, interruptores,
  placas) que desbloquean rutas. Algunos individuales, otros cooperativos
  (D007, pendiente de decidir).
- **Caídas:** zonas de caída con punto de recuperación; en las salas
  profundas, caer cuesta tiempo (o vida: por decidir).
- **Amenaza ambiental por mapa** con reglas sencillas: cómo avanza, qué zonas
  afecta y qué ocurre si te alcanza.

## 5. Multijugador y red (D009, pendiente)

- Partida con **estado compartido y coherente**: posiciones relevantes,
  carrera, puertas, puzles, amenaza, puntuación y jugadores conectados.
- El **servidor valida** lo importante (inicio, fin, puntos, estado de la
  amenaza) para reducir trampas y desincronizaciones.
- **Cada jugador ve cosas distintas:** cada uno lleva **su cámara y sus
  texturas** (presentación local), pero **el estado de juego es el mismo
  para todos** (como explica el profesor en el ejemplo del curso).
  → Distinguir siempre: *estado de juego* (se comparte) vs *presentación
  local* (cámara, texturas, animaciones, sonido, efectos).
- Empezar probando con **2 clientes** y subir hasta 8. No esperar al final
  para probar la red.

## 6. Rendimiento y plataformas

- **60 fps** estables como requisito.
- Objetivo: ordenador de sobremesa, portátil y **móvil** (controles
  táctiles). Mando opcional si hay tiempo.
- Presupuesto técnico: mirar llamadas de dibujado y triángulos en cada
  captura (como en Chispa: 200 llamadas / 300 000 triángulos como tope de
  referencia, se ajustará al primer perfilado).

## 7. Cámara y controles (D003, D008)

- **Primera y tercera persona, con opción en ajustes** (por defecto:
  tercera persona). La cámara no atraviesa paredes (recorte con rayo).
- Ordenador: teclado y ratón. Móvil: joystick virtual y botones de
  salto/interacción. Mando: opcional.

## 8. Personajes

- Estilo 3D cartoon: **1 personaje base + 7 variantes**, mismo rig,
  mismas animaciones y misma cápsula de colisión (diferencias estéticas,
  nunca ventajas). Ver `../Guias/anexo_personajes_3d_para_agente.md`.
- Las fichas de personaje (Tavi y las demás) **están pendientes de
  aprobación**; el nombre del juego puede salir de ahí (D001).

## 9. Fuera de alcance por ahora (preguntar antes de hacer)

- Editor de niveles con interfaz.
- Personalizar el personaje más allá de lo previsto.
- Más de 8 jugadores, chat o espectadores.
