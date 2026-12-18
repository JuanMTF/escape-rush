# ADR-0011 · Los commits y el push los revisa y aprueba el usuario

- **Fecha:** 2026-12-18
- **Estado:** Aprobada (D021)

## Contexto

El 2026-12-17 se avisó de que a partir del lunes 22-12 se trabajaría con
git. Antes de arrancar hay que fijar **quién hace los commits**: AGENTS §10.9
dice "no hagas commits ni push: los hace el responsable", pero hace falta
dejar claro el flujo completo para que no se suba nada sin revisar (por
ejemplo, un fichero vacío o datos personales que se colen sin querer).

## Decisión

El agente **propone** cada commit y el usuario lo **revisa y aprueba**
antes de que se haga:

1. El agente termina un bloque de trabajo y verifica los checks.
2. El agente **propone** el commit: mensaje + lista exacta de ficheros.
3. El usuario revisa que **no haya nada confidencial** (claves, tokens,
   `.env`, datos personales) ni ficheros que no toquen.
4. Solo entonces se hace `git commit` (y `push` si procede).

Mientras no haya aprobación explícita: **sin commit, sin push**.

## Consecuencias

- Un fichero colado por error (como `docs/Nuevo Documento de texto.txt`)
  se detecta en la revisión antes de subirse.
- El agente debe **listar los ficheros** en cada propuesta de commit:
  es la información con la que el usuario decide.
- El flujo es un poco más lento, pero es el criterio de la nota máxima
  (documentación y trazabilidad limpias) y evita sorpresas en el repo
  público `JuanMTF/escape-rush`.
- Sustituye en la práctica el paso 9 de AGENTS §10 ("los hace el
  responsable") dándole forma de flujo de 4 pasos.
