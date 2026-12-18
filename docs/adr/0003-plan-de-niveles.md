# ADR-0003 · Plan de niveles y amenazas

- **Fecha:** 2026-12-16
- **Estado:** Aprobada (D004) · D005 en propuesta

## Contexto

El usuario quiere **los cuatro** niveles de la guía (y más si llega alguno),
pero sin que el proyecto se quede a medias: hay que empezar por uno solo.

## Decisión

- Objetivo: **4 niveles** (templo inundado, fortaleza volcánica, mansión
  encantada, laboratorio secreto) y ampliar si el tiempo lo permite.
- **Se empieza por el nivel 1: templo inundado**, con amenaza **el agua que
  sube** (D005, propuesta).
- **Regla:** no se abre el nivel 2 hasta que el nivel 1 esté **completo y
  jugable** (recorrido, puzle, amenaza, checkpoints y meta).
- Orden de los niveles 2, 3 y 4: por decidir cuando el nivel 1 esté hecho.

## Consecuencias

- Todo el esfuerzo se concentra en un solo mapa hasta tenerlo entero.
- El motor (mapas como datos) tiene que permitir añadir niveles sin tocar
  la lógica: si algo obliga a reescribir el motor, es una señal de alarma.
