# ADR-0002 · Cámara dual (primera y tercera persona) con ajustes

- **Fecha:** 2026-12-16
- **Estado:** Aprobada (D003)

## Contexto

La guía propone cámara en tercera persona; también se valoró la primera.
El usuario quiere **las dos**, con opción en ajustes. Afecta a controles,
diseño de las salas con puzles y a qué se ve desde cada cámara.

## Decisión

- Implementar **ambas cámaras** con opción en el menú de ajustes.
- **Por defecto: tercera persona** (se ve al personaje por detrás, con
  retardo suave).
- La lógica de entrada y de movimiento **no depende de la cámara**: la
  cámara solo cambia dónde mira el jugador.
- La cámara **no atraviesa paredes**: recorte con rayo contra el escenario
  (lección de Chispa, sesión 4).
  - **Pendiente (2026-12-23):** el recorte con rayo **no está hecho**;
    quedó anotado en la checklist de la S03 para **S04/S07**. Todo lo
    demás de este ADR sí está en verde (D029/ADR-0019 añade Q/E, ratón y
    el seguimiento opcional).
- El menú de ajustes se crea pronto (no al final), para poder cambiar de
  cámara al probar.

## Consecuencias

- Hay que probar las salas con puzles y las trampas **con las dos
  cámaras** (algo que se ve bien en tercera puede ser ilegible en primera).
- Un poco más de trabajo en la Sesión 3, pero evita rehacerla después.
