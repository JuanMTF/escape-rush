# Sesión S02 · Blockout del nivel 1 (templo inundado)

- **Fecha:** viernes 18-12-2026 (adelantada un día; la planificada era sáb 19-12) · **Duración:** ~3 h
- **Estado:** ✅

## Objetivo

Un circuito **recorrible en gris**: salida, camino, obstáculos, una sala
para el puzle, checkpoints y meta. Mapa como **datos** (añadir nivel no
tocó el motor).

## Qué aprenderemos

Diseñar un mapa con un esquema antes de modelarlo, y construirlo con
geometría sencilla (después vendrá Blender/GLB si hace falta).

## Decisiones que necesito que tomes

- [x] Temática visual del templo → **D016**: Templo de las Tres Aguas
      (ADR-0006).
- [x] Tamaño aproximado del circuito (carrera de ~20 min) → **~600-800 m
      escalables** con lobby-mercado al inicio (idea del usuario;
      ver `../lluvia-ideas-nivel-1.md` §2 y D017).
- [x] Tipo de obstáculos del tramo inicial → **D020**: tramos 1 y 2
      aprobados (ADR-0010); tramos 3-4 al construirlos.
- [x] Alcance de esta sesión (lo preguntó el agente) → **opción 1**:
      lobby-mercado + tramos 1 y 2 + sala del puzle + meta provisional,
      ~190 m, con la pirámide maya visible desde la salida.
- [x] Cómo se construye el mapa → **D022**: módulo `mapa/` en capas con
      validación y figuras de escala (ADR-0012).

## Plan de trabajo

1. Esquema del mapa a mano (salida → recorrido → sala → meta).
2. Definir el nivel como **datos** (`mapa/` o `datos/niveles.ts`).
3. Construir con cajas/planos: suelo, muros, plataformas, huecos.
4. Marcar salida, checkpoints y meta visualmente.
5. Límites del mapa (que no se salga nadie al vacío por error).

**Plan ejecutado (5 pasos):** tipos y librerías puras → datos del nivel →
cargador → cámara de vuelo libre → verificación + docs.

## Cómo probarlo

- [x] `typecheck`, `pruebas`, `build` en verde.
- [x] Captura: se ve el recorrido completo con salida y meta claras.
- [x] Recorrerlo a mano (sin personaje aún: cámara libre de vuelo está
      bien para esta sesión) → WASD + Espacio/C + Mayús, arrastre de ratón.

## Criterios para darla por terminada

- [x] El mapa se recorre de principio a fin sin agujeros → lo comprueba
      `validarNivel()` (continuidad de suelos por BFS + todo borde sin
      suelo tiene muro) en `pruebas/nivel-1.test.ts`.
- [x] Los niveles son datos; el motor no sabe nada del templo →
      `nivel-1.ts` no tiene ni un `THREE.Mesh`; solo `cargador.ts` dibuja.
- [x] Docs y checklist al día.

## Resumen (al cerrar)

**Hecho**

- `src/mapa/` nuevo, en capas: `tipos`, `trayectorias`, `auxiliares`,
  `paleta` (puros, sin three) → `nivel-1.ts` (solo datos) → `validacion.ts`
  → `cargador.ts` + `marcadores.ts` (los únicos que dibujan).
- Nivel 1 **"Templo de las Tres Aguas"**: lobby-mercado (6 puestos,
  pilono egipcio con dintel dorado), tramo 1 (ropa con viento ×2, 3 caídas
  con sombra de aviso, animal cruzando), tramo 2 (3 piedras, losa
  resbaladiza, 2 manadas), sala del puzle (3 pedestales) y meta
  provisional. ~190 m + pirámide maya escalonada como hito visual.
- **Cámara de vuelo libre** (`escena/camara-vuelo.ts`): WASD, Espacio/C,
  Mayús, arrastre de ratón; rótulo de ayuda en pantalla. Sustituirá la
  del personaje en la S03.
- `config.ts`: números nuevos (`lejaniaCamara`, `radioSombra`,
  `tamañoMapaSombra`, `velocidadVuelo`, `factorImpulsoVuelo`,
  `sensibilidadRaton`, `inclinacionMaximaVuelo`, `alturaJugador`,
  `anchoJugador`); borrado `tamañoSuelo` (ya lo pone el nivel).
- `escena.ts`: ya no crea suelo ni disco provisionales; el sol y sus
  sombras siguen al centro del nivel (parámetro `centroSombra`).
- **35 pruebas en verde** (24 nuevas): trayectorias, validación del
  nivel y **escala del jugador**.

**Arreglos que salieron de las pruebas y de mirar la captura**

- Dos fallos reales detectados por los tests al primer intento: la
  validación rechazaba el campo `movimiento` de los obstáculos, y el
  ciclo de la caída no llegaba a cerrarse por coma flotante (3,8 % 3,8 ≠ 0).
- **Ropa tendida:** cruzaba el corredor entero (12 m) a 1,6-2,0 m: ni se
  esquivaba ni se saltaba. Ahora mide 7 m con carril libre de 4 m a un
  lado (girada en la segunda cuerda) y la cinta baja a 1,4 m (por debajo
  de la cabeza del jugador).
- **Pilono:** sobresalía 1,5 m del borde del lobby y se vería flotando;
  movido a z = −10 (paso libre de 15 m entre torres).
- **Animales:** sus extremos de reposo se metían dentro de los muros;
  recorrido recortado a 4,7 / 6,7 m (1,3 m = medio animal de holgura).
- **Escala del jugador:** tres figuras magenta de 0,6 × 1,7 m (salida,
  ropa, meta) + 7 pruebas que las comparan con `CONFIG` y comprueban que
  las piedras no se saltan (2,5 m > 1,7 m) y los animales sí (1,4 m).

**Checks (cierre):** `format` ✅ · `typecheck` ✅ · `lint` ✅ ·
`pruebas` ✅ (35) · `build` ✅ · `captura` ✅ **mirada** (recorrido
completo, salida con su figura de escala, meta y sala al fondo, pirámide
a la derecha, sin errores en consola).

**Pendiente / siguiente paso**

- **D022** (mapa como datos con validación y figuras de escala) **aprobada
  por el usuario** al cerrar la sesión → `Aprobada` en `decisiones.md`.
- **Commits y push: los hace el usuario** (D021/ADR-0011); se le entregó
  la propuesta con el mensaje y la lista de 26 ficheros al cerrar.
- Recorrer el circuito a mano en el navegador (`npm run dev`) cuando el
  usuario quiera; la vista por defecto es la de `NIVEL_1.vista`.
- Tramos 3 y 4, y el agua que sube (D005), siguen pendientes (S09-S12).

## Referencias preparadas (2026-12-17)

Investigación de mercado y de código lista en
[`../referencias-s02.md`](../referencias-s02.md): moodboard de templos
(Tomb Raider, 80.lv), proceso de blockout (métricas → greybox → probar →
vestir) y cómo otros codifican niveles como **datos** (array de cajas +
cargador), encaja con AGENTS §4.

**Lluvia de ideas de obstáculos** (misma fecha) en
[`../lluvia-obstaculos-nivel-1.md`](../lluvia-obstaculos-nivel-1.md):
lo que gusta según Crash/Fall Guys/teoría, las 5 ideas del usuario
(animales, piedras, carro desbocado, ropa con viento, caídas), propuestas
del agente (T1-T10) y **paquete recomendado para el tramo inicial** —
aprobado como **D020** (ADR-0010).
