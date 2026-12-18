# Registro de decisiones (índice)

> **Formato:** este fichero es solo el **índice**. El texto largo de cada
> decisión vive en su ADR, dentro de `adr/`. Si una decisión cambia, se
> actualiza la fila y se anota el motivo en el ADR; **no se borran** las
> decisiones antiguas.
>
> Estados: `Pendiente` · `Propuesta` (espera confirmación) · `Aprobada` ·
> `Sustituida` (por otra, con enlace).

| ID | Tema | Decisión | Estado | ADR |
|---|---|---|---|---|
| D001 | Nombre | Pendiente: decidirlo según los personajes o la historia por la que corren | Pendiente | — |
| D002 | Modo de juego | Carrera a pie, todos contra todos; gana quien llega primero | Propuesta | — |
| D003 | Cámara | Primera **y** tercera persona, con opción en ajustes (por defecto: tercera) | **Aprobada** 2026-12-16 | [ADR-0002](adr/0002-camara-dual.md) |
| D004 | Niveles | Los 4 temáticas de la guía (y más si se puede); **se empieza por el 1: templo inundado** | **Aprobada** 2026-12-16 | [ADR-0003](adr/0003-plan-de-niveles.md) |
| D005 | Amenaza nivel 1 | El agua va subiendo (templo inundado) | Propuesta | [ADR-0003](adr/0003-plan-de-niveles.md) |
| D006 | Acertijo inicial | Mover estatuas para salir de la sala | Propuesta | — |
| D007 | Cooperación | ¿Acertijos individuales, cooperativos o mezcla? | Pendiente | — |
| D008 | Controles móviles | Joystick virtual + botones de salto/interacción | Propuesta | — |
| D009 | Arquitectura de red | Servidor que valida estado compartido; presentación local por jugador | Pendiente | — |
| D010 | Duración de carrera | Unos **20 minutos** de juego por carrera | **Aprobada** 2026-12-16 | — |
| D011 | Presentación por jugador | Cada jugador ve **su cámara y sus texturas**; el estado de juego es común | Propuesta | — |
| D012 | Ritmo de trabajo | Sesiones de **2,5-3 h**, revisión por la mañana, cierre sin nada a medias | **Aprobada** 2026-12-16 | [ADR-0004](adr/0004-flujo-hasta-2027-01-07.md) |
| D013 | Objetivo 07-01-2027 | **Sesión 4 completa del curso** (físicas, controlador, reglas, pruebas, rivales, marcador y cámara) | **Aprobada** 2026-12-16 | [ADR-0004](adr/0004-flujo-hasta-2027-01-07.md) |
| D014 | Norma anti-duplicados | El código repetido **más de 2 veces** va a una librería/módulo propio | **Aprobada** 2026-12-16 | [ADR-0001](adr/0001-stack-y-arquitectura.md) |
| D015 | Herramientas de calidad | ESLint + Prettier como checks de cierre; TypeScript baja a 6.0.3 (typescript-eslint no soporta aún la 7); captura espera señal de "listo"; arreglos de bucle MDN | **Aprobada** 2026-12-17 | [ADR-0005](adr/0005-herramientas-de-calidad.md) |
| D016 | Temática nivel 1 | **"Templo de las Tres Aguas"**: eje egipcio (pilono→hipóstila→santuario), silueta maya (pirámide escalonada), puentes/puertas romanos | **Aprobada** 2026-12-17 | [ADR-0006](adr/0006-tematica-templo-tres-aguas.md) |
| D017 | Lobby y objetos | Mercado medieval con puestos cosméticos + objetos de carrera (comida/cura); **armas de paintball**: solo manchan y restan fuerza, nunca matan | **Aprobada** 2026-12-17 | [ADR-0007](adr/0007-lobby-mercado-y-paintball.md) |
| D018 | Dificultad | **Híbrida**: progresión fija por tramos ahora; rating individual tipo Elo experimental en S15+ solo para pistas invisibles | **Aprobada** 2026-12-17 | [ADR-0008](adr/0008-dificultad-hibrida.md) |
| D019 | Espera de salida | Red: botón "¡LISTO!"; individual: cuenta atrás aleatoria 40-60 s con botón de listo para adelantarla | **Aprobada** 2026-12-17 | [ADR-0009](adr/0009-espera-listo-y-cuenta-atras.md) |
| D020 | Obstáculos nivel 1 | **Tramos 1 y 2** aprobados para el blockout S02: (1) ropa con viento + caídas con sombra + animal; (2) piedras + losa resbaladiza + manada. Tramos 3-4 se deciden al construirlos | **Aprobada** 2026-12-17 | [ADR-0010](adr/0010-obstaculos-tramos-1-y-2.md) |
| D021 | Commits | El agente **propone** el commit (mensaje + ficheros) y el usuario lo **revisa y aprueba** antes de hacer commit/push: sin aprobación, no se sube nada | **Aprobada** 2026-12-18 | [ADR-0011](adr/0011-commits-revisados-por-usuario.md) |
| D022 | Mapa como datos | Módulo `mapa/` en capas (tipos/trayectorias/auxiliares puros → `nivel-1.ts` solo datos → `cargador.ts` único que dibuja) con `validarNivel()` (sin agujeros) y **figuras de escala** de 1,7 m contra `CONFIG` | **Aprobada** 2026-12-18 | [ADR-0012](adr/0012-mapa-datos-con-validacion.md) |

---

## Cómo se añade una decisión

1. Se añade la fila con su ID siguiente (`D015`...) en estado `Propuesta`.
2. El agente pregunta al usuario y espera respuesta.
3. Se crea el ADR en `adr/NNNN-titulo.md` con **contexto, decisión y
   consecuencias**, y la fila pasa a `Aprobada` con enlace.
