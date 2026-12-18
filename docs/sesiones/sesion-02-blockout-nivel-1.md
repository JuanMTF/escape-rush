# Sesión S02 · Blockout del nivel 1 (templo inundado)

- **Fecha prevista:** sábado 19-12-2026 · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

Un circuito **recorrible en gris**: salida, camino, obstáculos, una sala
para el puzle, checkpoints y meta. Mapa como **datos** (añadir nivel no
toca el motor).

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

## Plan de trabajo

1. Esquema del mapa a mano (salida → recorrido → sala → meta).
2. Definir el nivel como **datos** (`mapa/` o `datos/niveles.ts`).
3. Construir con cajas/planos: suelo, muros, plataformas, huecos.
4. Marcar salida, checkpoints y meta visualmente.
5. Límites del mapa (que no se salga nadie al vacío por error).

## Cómo probarlo

- [ ] `typecheck`, `pruebas`, `build` en verde.
- [ ] Captura: se ve el recorrido completo con salida y meta claras.
- [ ] Recorrerlo a mano (sin personaje aún: cámara libre de vuelo está
      bien para esta sesión).

## Criterios para darla por terminada

- [ ] El mapa se recorre de principio a fin sin agujeros.
- [ ] Los niveles son datos; el motor no sabe nada del templo.
- [ ] Docs y checklist al día.

## Resumen (al cerrar)

*(pendiente)*

## Referencias preparadas (2026-12-17)

Investigación de mercado y de código lista en
[`../referencias-s02.md`](../referencias-s02.md): moodboard de templos
(Tomb Raider, 80.lv), proceso de blockout (métricas → greybox → probar →
vestir) y cómo otros codifican niveles como **datos** (array de cajas +
cargador), encaja con AGENTS §4.

**Lluvia de ideas de obstáculos** (misma fecha) en
[`../lluvia-obstaculos-nivel-1.md`](../lluvia-obstaculos-nivel-1.md):
lo que gusta según Crash/Fall Guys/teoría, las 5 ideas del usuario
animales, piedras, carro desbocado, ropa con viento, caídas), propuestas
del agente (T1-T10) y **paquete recomendado para el tramo inicial** —
pendiente de aprobación en "Decisiones que necesito que tomes".
