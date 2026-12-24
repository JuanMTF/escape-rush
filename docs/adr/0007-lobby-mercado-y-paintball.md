# ADR-0007 · Lobby-mercado cosmético + objetos de carrera con armas de paintball

- **Fecha:** 2026-12-17
- **Estado:** Aprobada (D017)

## Contexto

El usuario quiere una **sala de espera estilo mercado medieval** donde
los jugadores se preparan antes de la carrera (puestos de ropa, armas,
comida). La lluvia de ideas planteó tres alcances: solo cosmético (1),
cosmético + objetos de carrera (2), o combate real (3, cambiaría el
diseño aprobado). Además el usuario especificó el comportamiento de las
armas: **de paintball — solo manchan y restan fuerza, no matan**.

## Decisión

Opción **2 ampliada**:

- **Puestos cosméticos:** ropa (color, texturas, gorros) y "armas"
  como accesorio visual.
- **Puestos de objetos de carrera:** comida (guardar/recuperar
  fuerzas) y cura (recuperarse de una caída).
- **Armas de paintball:** impactan solo **manchan** (marca visual) y
  **restan fuerza** momentánea; **nunca matan ni eliminan** al
  adversario. Es un elemento de carreras, no un combate.

## Consecuencias

- **No cambia el género:** seguimos en "carrera con trampas" (D002);
  el paintball afecta a la puntuación de esfuerzo, no a la vida.
- Entra en el plan: puestos y cosmético → **S08 (menús)** y S15 (sala
  multijugador); objetos de carrera → S05-S06 (reglas) con pruebas
  Vitest (fuerza = lógica pura). *(Enmienda 2026-12-23: decía «S11»;
  en el plan los menús son S08 y la S11 es el agua.)*
- **`docs/diseno.md` §9** (personalización "fuera de alcance") queda
  desactualizada en este punto; corresponde al **usuario** actualizarla
  si lo considera oportuno.
- Riesgo de equilibrio: "restar fuerza" debe medirse en la S06 para no
  hacer la carrera injusta.
