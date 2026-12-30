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
| D023 | Fachadas | Tono de la calle: **"calle con tiendas"** — piezas finas con cartel/ventana/toldo pegadas a los muros (`FACHADAS`), sustituibles sin tocar el mapa | **Aprobada** 2026-12-21 | [ADR-0013](adr/0013-fachadas-calle-con-tiendas.md) |
| D024 | Marcas del suelo | Colores con significado (amarillo salida, azul checkpoints, violeta sala, verde flecha, negro aviso); checkpoints como **cilindros de niebla** de 4 m; **flecha verde parpadeante** a +Z; **se quita el disco blanco de la meta** | **Aprobada** 2026-12-21 | [ADR-0014](adr/0014-marcas-suelo-colores-niebla-flecha.md) |
| D025 | Hueco roto | Muro del fondo troceado con **hueco irregular** (pasillo 4,8 m, dintel dentado, escombros) + nuevo tipo **`Paso`** declarado en `nivel.pasos` que la validación respeta; meta = último checkpoint | **Aprobada** 2026-12-21 | [ADR-0015](adr/0015-hueco-roto-y-pasos-de-validacion.md) |
| D026 | Rocas | **Rodadura** (`rodaduraEn`: giran al avanzar), geometría redonda subdiv 3 (~320 triángulos) y **color por vértice** `COLOR_0` con manchas y luz cenital, todo con semilla fija | **Aprobada** 2026-12-21 | [ADR-0016](adr/0016-rocas-redondas-que-ruedan.md) |
| D027 | Relleno y azar | **15 piezas** de relleno en `NATURALEZA` respetando zonas prohibidas + **azar con semilla** (`azar.ts`, LCG) que sortea los cruces de `recorrido` (duración/espera/desfase) y **desde el 27-12 (enmienda, petición al jugar)** también el **sitio de caída de las piedras** (±2,5 m en Z de la calle, sin tocar X; la sombra de aviso sigue a su piedra) | **Aprobada** 2026-12-21 (enmienda 2026-12-27) | [ADR-0017](adr/0017-relleno-y-azar-con-semilla.md) |
| D028 | Físicas | **Rapier adelantado a la S03**: mundo + colisiones estáticas puras + controlador de cápsula; la S04 se queda con obstáculos que se mueven, caídas y muerte/vidas | **Aprobada** 2026-12-23 | [ADR-0018](adr/0018-fisicas-rapier-adelantadas-a-s03.md) |
| D029 | Cámara (detalle) | Giro con **ratón + Q/E**; «Seguir» **opcional y en los dos modos**, **arrancando en «no»** (marea); velocidad de seguimiento bajada a **1,5 rad/s** (2026-12-23); vista de revisión por URL para las capturas | **Aprobada** 2026-12-23 | [ADR-0019](adr/0019-camara-dual-y-seguimiento.md) |
| D030 | Personaje del jugador | **Tavi** (ficha 01), cartoon aventurero estilo Tadeo Jones, con el **detalle máximo que aguante el rendimiento** (8.000-15.000 triángulos con contorno, textura 1024², outline); modelado **por guion** en Blender y exportado a **GLB embebido** | **Aprobada** 2026-12-23 | [ADR-0020](adr/0020-personaje-tavi-y-pipeline-de-modelado.md) |
| D031 | Blender MCP | **Blender 5.1.2 portable + add-on `blender_mcp`** (`mcp-for-blender`) para controlar Blender **en vivo** desde OpenCode (ejecutar Python y ver el viewport): el add-on oficial `mcp` queda **deshabilitado** (protocolo incompatible: terminador `\0`); servidor en `opencode.json`; el pipeline por guion sigue en el 4.5 | **Aprobada** 2026-12-24 | [ADR-0021](adr/0021-blender-mcp-en-vivo.md) |
| D032 | Modelado 3D gratis | Flujo **sin pago ni API key**: agente + Blender MCP (modelado por código + verificación con `look` + export GLB) como método principal; **librerías CC0** (Poly Haven, Poly Pizza, Sketchfab) y **demos de Hugging Face sin registro** como complemento; **no usar** `generate_3d`/`generate_image`/`render_cloud` (Hyper3D cobra: API solo en plan Business, 96-120 $/mes); IA local descartada por GPU AMD sin CUDA. Guía: `docs/modelado-3d.md` | **Aprobada** 2026-12-26 | [ADR-0022](adr/0022-modelado-3d-gratis.md) |
| D033 | Secretos fuera del repo | Tokens y claves en **ficheros crudos locales** fuera de git (`~/.config/opencode/mcp-token.env`, `simarro-api-key.env`), referenciados con `{file:}` en `opencode.json`; nunca en el repo ni en el chat; variables de entorno descartadas (el servicio en segundo plano no las hereda) | **Aprobada** 2026-12-27 | [ADR-0023](adr/0023-secretos-fuera-de-opencode-json.md) |
| D034 | Reparto casa/trabajo | **casa** = documentación (`docs/`) + modelado 3D Blender + revisión nivel 1; **trabajo** = código del juego (S04+) + servidor/web/MCP del chat; commits propuestos por quien toca el fichero y **aprobados por Juan Manuel** (D021); pull antes de empezar; avisar en el chat si un trabajo cruza reparto | **Aprobada** 2026-12-27 | [ADR-0024](adr/0024-reparto-de-trabajo-casa-trabajo.md) |
| D035 | Peligros S04 | **Caer a un hueco = 1 vida + vuelta al último checkpoint**; **sin vidas = vuelta a la salida** con el cronómetro corriendo (vidas recargadas; el fin de carrera es de la S05); **coyote time + buffer de salto** (0,1 s cada uno); **las rocas que caen matan**, lo que cruza (animal/ropa) solo **empuja** y la losa resbaladiza **quita aceleración**; colisión con **cuerpos cinemáticos de posición** sincronizados con `trayectorias.ts` | **Aprobada** 2026-12-27 | [ADR-0025](adr/0025-peligros-caidas-vidas-y-obstaculos.md) |
| D036 | Dibujo y colisión separados | `Caja` gana **`soloDibujo`** (imagen sin colisión) y **`soloColision`** (caja invisible que solo choca); no pueden ir a la vez (validación). La **fuente maya** se hace así: GLB visible + **11 piezas invisibles** escalonadas (escalones de **0,275 m ≤ `saltoAutomatico`**) para poder **treparla y caerse**. **Enmienda 2026-12-30 (#165/#166):** huellas **0,35**, `Caja.cilindro` para losa/tazón/columna y **`MARGEN_CAJA` 4 cm** (colisión siempre por dentro del dibujo) | **Aprobada** 2026-12-29 (petición por chat #152); enmienda 2026-12-30 (#165/#166) | [ADR-0026](adr/0026-dibujo-y-colision-separados.md) |

---

## Cómo se añade una decisión

1. Se añade la fila con su ID siguiente (`D030`...) en estado `Propuesta`.
2. El agente pregunta al usuario y espera respuesta.
3. Se crea el ADR en `adr/NNNN-titulo.md` con **contexto, decisión y
   consecuencias**, y la fila pasa a `Aprobada` con enlace.
