# Sesión S07 · Integración: nivel sesión 4 completo

- **Fecha prevista:** sábado 26-12-2026 (con colchón 24-25) · **Duración:** 2,5-3 h
- **Estado:** ⬜

## Objetivo

Juntar todo lo de S01-S06 y demostrar el **nivel de la sesión 4 completa
del curso**: físicas + controlador + reglas puras + pruebas automáticas +
rivales de prueba + marcador + cámara, **integrado, en verde y
documentado** (D013).

## Qué aprenderemos

Integración: verificar el conjunto, no solo las piezas por separado.

## Decisiones que necesito que tomes

- [ ] ¿Se corrige algo que haya salido mal en la integración antes de
      seguir con S08? (propuesta: sí, sin discutir).

## Plan de trabajo

1. Revisar los checks de S01-S06: ¿siguen todos en verde?
2. Carrera local completa de principio a fin con bots.
3. Buscar duplicados: código repetido **más de 2 veces → módulo** (D014).
4. Perfilar: llamadas de dibujado y triángulos por captura.
5. Documentar: ADRs de lo decidido en la integración, `progreso.md`,
   estado de las sesiones.

## Cómo probarlo

- [ ] `npm run typecheck` ✅
- [ ] `npm run pruebas` ✅ (todas, incluidas las de reglas)
- [ ] `npm run build` ✅
- [ ] `npm run captura` ✅ **mirada**: personaje, circuito, bots y HUD.
- [ ] Carrera completa jugada (o simulada) hasta la meta.

## Criterios para darla por terminada (checklist sesión 4)

- [ ] Físicas: colisiones y gravedad correctas.
- [ ] Controlador del personaje: mover, saltar, caer, recuperarse.
- [ ] Reglas puras: estados, checkpoints, meta, cronómetro, clasificación.
- [ ] Pruebas automáticas verdes.
- [ ] Rivales de prueba jugando con el mismo motor.
- [ ] Marcador visible y coherente.
- [ ] Cámara primera y tercera con ajustes.
- [ ] 60 fps aproximados y sin deformar al redimensionar.
- [ ] `docs/` al día y nada a medias.

## Resumen (al cerrar)

*(pendiente)*
