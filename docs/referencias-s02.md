# Referencias para la S02 · Templo inundado (blockout)

> Investigación hecha el 2026-12-17 para preparar la sesión S02.
> No es diseño cerrado: sirve de inspiración. Lo aprueba el usuario.

## 1. Moodboard · templos y ruinas en otros juegos

- **Temple Raider (ArtCenter)** — nivel tipo Tomb Raider con puentes
  rotos y ruinas flotantes:
  <https://gradshow.artcenter.edu/project/jingyuan-zhang/temple-raider-level>
- **Forgotten Temple (80.lv)** — ruinas de templo mesoamericano en UE5,
  muy buen ejemplo de "ruinas con musgo y agua":
  <https://80.lv/articles/tomb-raider-inspired-temple-ruins-created-with-unreal-engine-5>
- **Rise of the Tomb Raider · concept art oficial** — *The Flooded Archive*
  (archivo inundado, inspirado en Éfeso) e *Ephesus*: la sección "The
  Flooded Archive" es exactamente nuestra temática:
  <https://www.gamespot.com/gallery/rise-of-the-tomb-raiders-true-to-life-world/2900-335>
- **Blood Temple (Eugen Canic)** — portfolio con **top-down map, level
  flow & beats, vistas**: buen ejemplo del proceso completo:
  <https://www.eugencanicld.com/blood-temple>
- **Shadow of the Tomb Raider · desglose de nivel** — bucle
  *traversal + puzzle + combat* y ritmo de salas:
  <https://ketul1776.medium.com/level-design-breakdown-challenge-tombs-in-shadow-of-the-tomb-raider-7bfb8429fbe4>

## 2. Qué proceso siguen (resumen de las fuentes)

1. **Métricas primero** (Level Design Book / skill de level-design):
   medir al personaje — altura y distancia máxima de salto, velocidad,
   alcance de cámara — y **congelar esas medidas antes de construir**.
   Todos los huecos y escalones se miden en esas unidades.
2. **Blockout o greybox**: construir todo el nivel con cajas grises sin
   texturas a escala real; validar flujo, líneas de visión y que se pueda
   llegar a todo. **El arte viene después**, nunca al revés.
3. **Camino crítico** (salida → meta) primero; los atajos y secretos se
   añaden encima.
4. **Ritmo**: alternar tensión y descanso; en un templo, el patrón típico
   es *introducción del puzle → refuerzo → puzle final* (Shadow of the
   Tomb Raider).
5. **Probar a mano tras cada cambio**: "un nivel puede verse bien y ser
   imposible" (paprika3d).

## 3. Cómo lo codifican otros (niveles como DATOS)

La idea común en todos los proyectos encontrados: **el nivel es un dato,
la función cargadora lo construye** (paprika3d, *make levels as data*):

- **Texto en filas** (laberintos): `#` muro, `.` suelo, `P` salida,
  `E` meta. Muy visual, ideal para mapas en cuadrícula.
- **Array de cajas** (plataformas 3D, codegamelab):

  ```ts
  const plataformas = [
    { x: 0, y: 0.5, z: 0, w: 4, h: 1, d: 4 },
    { x: 4, y: 1.5, z: 0, w: 2, h: 0.5, d: 2 },
  ];
  ```

  Un bucle crea las mallas; el mismo array se reutiliza para colisiones.
- **Editor tipo Tiled / BlockoutBench**: el mapa se dibuja y se guarda
  como JSON que el juego lee. Interesante a futuro, **fuera de alcance
  ahora** (AGENTS §7: sin editor de niveles).

**Aplicación al nuestro (coincide con AGENTS §4: "los mapas son datos"):**

```text
src/mapa/nivel-1.ts   →  exporta el nivel como datos (tipos + array)
src/mapa/cargador.ts  →  recibe los datos y construye mallas en gris
```

El motor no sabrá nada del templo: añadir el nivel 2 será otro fichero de
datos.

## 4. Imágenes propuestas (pendiente)

Se intentaron generar dos imágenes de referencia con el generador del
entorno y **falló por credencial**. Mientras tanto, el moodboard son los
enlaces del apartado 1. Si el usuario consigue imágenes suyas, se guardan
en `docs/referencias/`.
