# ADR-0019 · Cámara dual (Q/E + ratón) y seguimiento opcional

- **Fecha:** 2026-12-23
- **Estado:** Aprobada (D029)

## Contexto

D003/ADR-0002 dejó la cámara dual (primera y tercera persona) aprobada
pero sin detallar **cómo se gira** ni **qué hace el seguimiento**. En la
S03 se montó y el usuario probó: pidió girar con **Q/E** además del ratón,
y encontró que el giro automático de la tercera persona **marea**.

## Decisión

1. **Giro de la cámara:** ratón (opcional) y teclas **Q/E** (y el botón
   izquierdo del ratón). Manda quien toque: si hay mano en la cámara, el
   seguimiento se aparta mientras se controla.
2. **Seguimiento opcional con botón «Seguir»** en los ajustes, que aplica
   **igual en tercera y en primera persona** (petición del usuario
   2026-12-23: en primera también da opción; allí no marea porque no hay
   cámara detrás, y solo se nota al esquivar de lado).
3. **Arranca en «no»** en los dos modos: en tercera persona el giro
   automático marea (petición del usuario 2026-12-22). Quien lo quiera lo
   activa con el botón.
4. **Velocidad del seguimiento bajada a 1,5 rad/s** (antes 6): el usuario
   probó el «Seguir» activo y pidió bajarlo (2026-12-23) porque "marea y
   te lleva donde no quieres". Ahora el automático es más lento que las
   propias teclas Q/E (2,4): quien manda eres tú.
5. **Vista de revisión por URL** (`?camara=x,y,z&giro=…`, módulo
   `src/escena/vista-revision.ts`): posición fija para que
   `herramientas/captura.mjs` fotografié siempre el mismo sitio. Antes los
   vuelos cronometrados salían distintos porque la velocidad de la cámara
   libre depende de los fotogramas (con SwiftShader van a ~10/s).

## Consecuencias

- `siguienteGiroCamara` ya no mira el modo de cámara: solo *mano →
  seguimiento → quieto*. El campo `modo` desapareció de
  `CondicionesSeguimiento`.
- Pruebas: 140 en verde, incluidas las de Q/E, `siguienteGiroCamara`, el
  arranque en «no» y la lectura de la URL de revisión.
- Capturas con tres modos: `npm run captura` (tercera),
  `-- primera` y `-- mercado` (vista de la juguetería).
- Si en el futuro se mete el menú completo (S08), el botón «Seguir» se
  sustituye por una casilla de ajustes con el mismo comportamiento.
