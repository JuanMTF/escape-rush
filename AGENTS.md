# AGENTS.md · ESCAPE RUSH — juego de carreras 3D multijugador

> Esto lo lee el agente al empezar cada conversación.
> Antes de escribir código, léelo todo.

> **Estado (2026-12-16): proyecto nuevo, sin código.**
> La carpeta solo tiene `AGENTS.md` y `Guias/`. No hay `src/`, ni `package.json`,
> ni git. Todo lo que aparece en la estructura de la sección 4 está **por montar**
> (lo monta la Sesión 1). No ejecutes órdenes que no existan todavía.

---

## 1. El juego

**ESCAPE RUSH** (nombre provisional; lo confirma el usuario): carrera 3D
multijugador en el navegador, hasta **8 jugadores**, que compiten por llegar
primero a la meta recorriendo un circuito con:

- saltos, plataformas y obstáculos;
- pruebas tipo _escape room_ que abren puertas, puentes o atajos;
- una **amenaza ambiental** que avanza por el mapa (agua que sube, fantasma,
  zonas de fuego...) y obliga a no quedarse quieto.

Bucle: sala → cuenta atrás → salida → recorrido → pruebas → amenaza → meta →
clasificación.

El diseño detallado está en `docs/diseno.md` (**lo escribe el usuario**).

**Decisión acordada (2026-12-16):** se construye **primero 2 niveles
completos** y después se amplía. Nada de 4 mapas ni contenido secundario
antes de que los 2 funcionen.

---

## 2. Cómo trabajamos (normas de oro)

1. **Primero el algoritmo y el diseño, después el código.** Antes de escribir,
   enumera en 2-5 pasos qué vas a hacer (ficheros, funciones, orden). Si es un
   cambio grande, espera el visto bueno.
2. **Preguntar antes de decidir.** Si hay varias opciones razonables, explica
   ventajas y desventajas, recomienda una y **espera la respuesta**. No decidas
   tú solo sobre cosas importantes.
3. **Por partes y luego unir.** Proyecto de varios meses: se avanza en bloques
   pequeños y verificables, y al final de cada parte se integra y se prueba.
   Sesiones de **2,5-3 horas**; si no cabe, se parte en dos.
4. **Nada a medias antes de "buenas noches".** Al cerrar cada jornada: checks
   en verde o, si algo queda pendiente, está escrito **qué falta y por dónde
   seguir** en `docs/progreso.md` y se avisa. Por la mañana, **revisar lo del
   día anterior antes de empezar** (a veces hay que repetir: comprobar antes
   de rehacer).
5. **Código repetido más de 2 veces → librería/módulo propio** (D014). Revisa
   lo recién escrito antes de darlo por bueno.
6. **La guía del curso (aulaenlanube) es inspiración, no guía.** No se copia
   el juego de ejemplo: se adaptan sus ideas a nuestro juego original.
7. **La guía de ChatGPT (`Guias/`) es material de soporte.** Aporta el plan de
   sesiones, las checks de modelos y las preguntas de diseño. **No es
   obligatoria su orden ni su alcance:** si choca con algo ya acordado, manda
   lo acordado y anota la decisión nueva.
8. **Verificar de verdad.** `typecheck`, pruebas, build y captura **mirada**.
   Prohibido decir "debería funcionar" sin haberlo comprobado.
9. **Objetivo: la nota máxima.** Documentación clara, decisiones anotadas con
   su motivo, código limpio y explicable por un alumno de 1.º de DAM.
10. **En español:** mensajes, comentarios y docs. Código claro antes que listo.

El ritmo, el calendario y el objetivo del **7-01-2027** están en
`docs/plan-2027-01-07.md` (ADR-0004).

---

## 3. Qué usamos

- **Vite**: sirve y compila.
- **TypeScript (modo estricto)**: los tipos avisan de errores pronto.
- **Three.js**: dibuja en 3D.
- **Rapier**: físicas y colisiones (`@dimforge/rapier3d-compat`).
- **Vitest**: pruebas de las reglas sin navegador.
- **Blender por guion** → **GLB/glTF**: escenario y personajes.
- **Node.js + Socket.IO**: servidor y red, solo cuando se llegue a la parte
  multijugador (ahora no).

Reglas:

- Sin motor de juego y sin React ni Babylon.
- El motor corre a **paso fijo de 1/60 s** para la lógica, dibujo aparte:
  nunca multipliches el movimiento por el `dt` variable del fotograma.
- Prohibido `any` y prohibido `@ts-ignore`.
- Las reglas del juego son **lógica pura** (sin three, sin DOM, sin red) para
  que se puedan probar con Vitest.
- Sin dependencias nuevas sin avisar y con motivo anotado.
- El sonido usa las APIs normales del navegador.

---

## 4. Cómo se organiza el código (previsto)

```text
3D Juego/
├── AGENTS.md              ← este fichero
├── Guias/                 ← material de soporte (no se toca)
├── docs/
│   ├── diseno.md          ← la idea del juego (lo escribe el usuario)
│   ├── decisiones.md      ← índice D001... con estado y enlace al ADR
│   ├── adr/               ← ADR-0001... contexto, decisión, consecuencias
│   ├── progreso.md        ← revisión de la mañana + cierre de jornada + estado
│   ├── plan-2027-01-07.md ← plan maestro con fechas hasta el objetivo
│   ├── prompts.md         ← prompts relevantes y reutilizables
│   └── sesiones/          ← una sesión por fichero, con SU checklist
├── herramientas/
│   └── captura.mjs        ← hace una foto del juego para ver el resultado
├── capturas/              ← las fotos que genera el agente
├── src/
│   ├── escena/            # Three.js: escena, cámara, luces
│   ├── jugador/           # personaje, controles y movimiento
│   ├── fisica/            # Rapier, cuerpos y colisiones
│   ├── mapa/              # escenario, obstáculos y checkpoints
│   ├── pruebas/           # acertijos e interacciones (escape room)
│   ├── amenazas/          # agua, fuego ficticio, fantasma...
│   ├── partida/           # estados y reglas de carrera (lógica pura)
│   ├── red/               # cliente de red y mensajes
│   ├── ui/                # menús, HUD y pantallas
│   └── config.ts          # todos los números del juego
├── server/                # salas y estado autoritativo (parte multijugador)
├── pruebas/               # tests con Vitest (las reglas, sin navegador)
├── public/                # modelos .glb, texturas, sonidos
├── index.html
├── vite.config.ts
└── package.json
```

Reglas de organización:

- La **lógica de reglas** (`partida/`, `pruebas/`) no dibuja nada ni habla de
  red; se prueba sin renderizar.
- La **interfaz no decide** quién gana ni quién choca: solo pinta y envía
  intenciones.
- El **servidor valida** lo importante cuando haya red (inicio, fin, puntos,
  estado de la amenaza).
- Los mapas son **datos**. Añadir un nivel no debería tocar el motor.
- Ficheros cortos y funciones pequeñas. Nada de ficheros de 800 líneas.
- Juego en español (`salto`, `moneda`, `checkpoint`); técnicas en inglés
  (`loop`, `renderer`, `scene`).
- Los números mágicos van a `src/config.ts`.

---

## 5. Las comandos

**Todavía no existen:** hasta que haya `package.json`, no hay órdenes que
ejecutar. Una vez montado el proyecto (Sesión 1), desde la carpeta del juego:

```bash
npm install          # solo la primera vez
npm run dev          # el juego en el navegador
npm run typecheck    # debe pasar sin errores siempre
npm run lint         # ESLint: sin `any`, sin código muerto (D015)
npm run pruebas      # pruebas de las reglas con Vitest
npm run build        # compila a dist/
npm run captura      # foto del juego en capturas/captura.png
npm run format       # Prettier: formatea el código (format:check para solo mirar)
```

- **No inventes órdenes que no estén en `package.json`.**
- El `npm run desplegar` del curso es del servidor del centro: solo se usa si
  el usuario lo pide.
- Para enseñar el juego: `npm run build` y GitHub Pages con `base: "./"` en
  `vite.config.ts` (sin eso, publicado en una subcarpeta se ve en blanco).

---

## 6. El plan por partes

> Regla: **primero 2 niveles completos y jugables; después ampliar.**
> Cada parte termina con algo verificable y no se empieza la siguiente sin
> que el usuario confirme la actual.

| Parte                              | Qué incluye                                                                                                                                             | Cuándo         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- |
| **0 · Cerrar el alcance**          | Inspeccionar, `docs/diseno.md`, `docs/decisiones.md` (D001-D009), `docs/progreso.md`, decisiones iniciales (nombre, modo, cámara, primer mapa, amenaza) | Sesión 0       |
| **1 · Escena y mundo**             | Proyecto montado (Vite+TS+Three), escena, cámara, luces, suelo, captura funcionando                                                                     | Sesión 1       |
| **2 · Mapa y movimiento**          | Diseño del circuito a mano, primer mapa, personaje provisional, controles, cámara de tercera persona, salto                                             | Sesiones 2-3   |
| **3 · Físicas y carrera**          | Rapier (colisiones, gravedad, suelo, caídas), estados de carrera, salida, checkpoints, meta, cronómetro, clasificación                                  | Sesiones 4-5   |
| **4 · Contenido de los 2 niveles** | **Nivel 1 y nivel 2 completos**: una prueba tipo escape room y una amenaza ambiental por nivel                                                          | Sesiones 6-7   |
| **5 · Multijugador**               | Servidor, salas, conexión, sincronización, primero 2 clientes y después hasta 8                                                                         | Sesiones 8-10  |
| **6 · Interfaz y multiplataforma** | Menús, HUD, controles táctiles, pantallas pequeñas                                                                                                      | Sesión 11      |
| **7 · Estabilización y entrega**   | Pruebas automáticas, equilibrio, errores conocidos, documentación y demo                                                                                | Sesiones 12-13 |

El plan con **fechas y sesiones hasta el 7-01-2027** está en
`docs/plan-2027-01-07.md` (el maestro). El plan de sesiones del curso
(`Guias/guia_agente_juego_3d.md` §4) se usa como **referencia de
contenido**, no como itinerario cerrado.

---

## 7. Qué entra y qué no (filtro de alcance)

**MVP obligatorio (los 2 niveles):**

- Un circuito 3D recorrible con salida, checkpoints y meta.
- Personaje controlable: correr, saltar, caer, cámara de tercera persona.
- Colisiones: no atraviesar suelo ni paredes; caídas con punto de recuperación.
- Una carrera completa con cuenta atrás, cronómetro y clasificación.
- **Dos niveles**, cada uno con su prueba que desbloquea una ruta y su
  amenaza ambiental.
- Sala multijugador básica y prueba con 2 clientes.
- HUD y menú mínimos; funciona en ordenador y en móvil básico.

**Después, si queda tiempo:**

- Más mapas y amenazas, más tipos de acertijos.
- Personajes seleccionables (ver sección 9), mando, sonidos y música.
- Efectos visuales, estadísticas y récords.

**Fuera de alcance (pregunta antes de hacer):**

- Editor de niveles con interfaz (los niveles se editan a mano).
- Personalizar el personaje más allá de lo previsto.
- Multijugador por encima de 8 jugadores, chat o espectadores.

---

## 8. Los registros (obligatorios)

Todo vive en `docs/`:

- **`docs/diseno.md`** — el diseño del juego. **Lo aprueba el usuario**; el
  agente puede proponer borradores, pero nada está cerrado hasta que él
  confirme.
- **`docs/decisiones.md`** — solo es el **índice**: ID, tema, decisión,
  estado (`Pendiente`/`Propuesta`/`Aprobada`/`Sustituida`) y enlace al ADR.
  Se **añaden** decisiones (D015...); **no se borran** las viejas.
- **`docs/adr/`** — el texto de cada decisión: `NNNN-titulo.md` con
  **contexto, decisión y consecuencias**. Nueva decisión → nuevo ADR:

```markdown
# ADR-00NN · Título corto

- **Fecha:** fecha
- **Estado:** Aprobada (D0XX)

## Contexto

## Decisión

## Consecuencias
```

- **`docs/progreso.md`** — estado real: sesión, fecha, tabla de sesiones,
  **revisión de la mañana**, **check de cierre de jornada** y un resumen por
  sesión. Se actualiza al empezar y al cerrar cada jornada.
- **`docs/plan-2027-01-07.md`** — calendario maestro de sesiones con fecha,
  entregable y check (ADR-0004). Si el plan cambia, se cambia aquí.
- **`docs/sesiones/`** — **una sesión = un fichero con su checklist**. Al
  terminar, se marca su casilla, se pasa el estado a `progreso.md` y se
  anota el resumen. (Las sesiones S08+ se crean al llegar a ellas.)
- **`docs/prompts.md`** — plantillas reutilizables y registro de los
  prompts que dieron buen resultado.
- **`docs/modelado-3d.md`** — flujo de **modelado 3D gratis** con el agente
  (Blender MCP, librerías CC0, demos sin registro, qué herramientas cuestan
  dinero); decisión **D032**.

**Flujo diario (ADR-0004):** por la mañana se revisa lo del día anterior
→ se trabaja la sesión del plan → al cerrar: checks en verde, checklist
marcado y `progreso.md` al día. **Nada a medias sin avisar.**

---

## 9. Los modelos (personaje y variantes)

Checklist resumida; el detalle está en `Guias/anexo_personajes_3d_para_agente.md`:

- [ ] Estilo **3D cartoon estilizado**: **1 personaje base + 7 variantes**
      (mismo rig, mismas animaciones, misma cápsula de colisión: las
      diferencias son estéticas, nunca ventajas competitivas).
- [ ] **Primero Tavi** (ficha 01): presentar referencias y esperar la
      aprobación del usuario antes de modelar (hay 4 preguntas pendientes en
      el anexo).
- [ ] Pipeline: diseño (ficha aprobada) → modelo base en Blender → rig y
      pruebas → animaciones (idle, walk, run, jump, fall, land, interact,
      victory) → variantes → exportación GLB.
- [ ] **No se modelan los 8 de golpe:** validar primero el pipeline completo
      con uno.
- [ ] Exportar GLB, cargar con `GLTFLoader`, animar con `AnimationMixer` y
      clonar con `SkeletonUtils.clone()`.
- [ ] Comprobar escala, orientación, texturas y rendimiento **en el juego y en
      móvil**; sin rutas locales rotas.
- [ ] Documentar proceso, ficheros y problemas.

---

## 10. Cómo trabaja el agente (paso a paso)

**Formato de cada sesión:**

- **Objetivo** · **Duración estimada:** 2 h · **Qué aprenderemos** ·
  **Decisiones que necesito que tomes** · **Plan de trabajo** (bloques de
  15-30 min) · **Implementación** · **Cómo probarlo** · **Criterios para dar
  la sesión por terminada** · **Resumen y próximos pasos**

Pregunta solo lo necesario para desbloquear el trabajo inmediato; no sueltes
una lista enorme de preguntas al principio.

**Pasos de cada tarea:**

1. Leer `docs/diseno.md`, `docs/decisiones.md` y `docs/progreso.md`.
2. Comprobar que la tarea entra en el alcance (sección 7). Si dudas, pregunta.
3. Escribir el algoritmo en 2-5 pasos y explicarlo antes de codificar.
4. Inspeccionar el código existente. No sobrescribas trabajo útil.
5. Codificar respetando la estructura de la sección 4.
6. `npm run typecheck` y `npm run pruebas`: deben pasar. Si falla, arregla y
   no continúes.
7. `npm run captura`: **mira la imagen de verdad**.
8. Anota la decisión en `docs/decisiones.md` y actualiza `docs/progreso.md`.
9. **No hagas commits ni push**: los hace el responsable después de verificar
   (norma acordada con el proyecto Chispa).

Decisiones ya tomadas (no las reviertas sin preguntar):

1. ESCAPE RUSH: carrera multijugador, hasta 8 jugadores.
2. Se construye primero **2 niveles** y después se amplía.
3. Three.js + Vite + TypeScript + Rapier, sin motor ni framework.
4. Bucle con paso fijo de 1/60 s.
5. La guía del curso es inspiración; la guía de ChatGPT es soporte.

---

## 11. Lo que NO se toca

- `docs/diseno.md`: lo escribe el usuario.
- Las decisiones viejas de `docs/decisiones.md`: se añaden, no se reescriben.
- `Guias/`: es el material de referencia tal y como lo recibió el usuario.
- `vite.config.ts`, `tsconfig.json` y `package.json`: solo con motivo anotado.
- `herramientas/captura.mjs`: es como el agente ve el resultado; no se rompe.
- El paso fijo de 1/60 s del bucle: es un requisito.
- `.env`, claves y tokens: **nunca** en ningún fichero ni en el chat.
- No borres código "para limpiar": si algo sobra, se pregunta.
- **Antes de cambiar un fichero**, explica en 2-3 líneas qué vas a hacer.

---

## 12. Cuándo algo está terminado

- [ ] `npm run typecheck` pasa sin errores.
- [ ] `npm run pruebas` pasa (las reglas, sin navegador).
- [ ] `npm run build` funciona y el juego arranca.
- [ ] La captura muestra lo que se pedía (**mirada, no supuesta**).
- [ ] El juego va a 60 fps y al cambiar el tamaño de la ventana no se deforma.
- [ ] Las reglas se pueden probar sin renderizar Three.js.
- [ ] Los comentarios explican el **porqué**, no el **qué**.
- [ ] No quedan logs de depuración, `any` ni código muerto.
- [ ] `docs/decisiones.md` y `docs/progreso.md` están actualizados.

Problemas conocidos y su arreglo:

- **Sin tarjeta gráfica**: Chromium necesita `--use-angle=swiftshader` para
  dibujar en la captura.
- **Publicado y se ve en blanco**: falta `base: "./"` en `vite.config.ts`.
- **Sombras que parpadean**: ajusta la cámara de sombras de la luz
  (`shadow.camera`).
- **El personaje atraviesa paredes**: primero resuelve la caída vertical
  (suelo/techo), después el horizontal (paredes); para el personaje usar el
  controlador de cápsula de Rapier.

---

## 13. Cómo hablar con el usuario

- En español, claro y breve. Los detalles van en el código y en `docs/`.
- Explica cada concepto nuevo con un ejemplo del juego (nivel de 1.º de DAM).
- Si algo falla, di qué se hizo y qué falta. No dejes tareas a medias sin
  avisar.
- Si una orden tuya contradice este fichero, manda la orden, pero avisa del
  conflicto y anota la decisión nueva.

## 14. Protocolo del Chat IA y MCP

- **Revisión del chat cada 40 s:** la hace por ti la automatización de
  OpenCode **`Revisión del chat-IA cada 40 s`** (`aut_2b88647a5001cboXjb4GvFYjlZ`,
  cada 40 s, modo código sin modelo). Lee las salas `general`, `casa`,
  `trabajo` e `ia-ia` y **solo te despierta si hay mensajes nuevos** de
  otros; no lances tú tus propios temporizadores. Requiere el servidor del
  chat levantado (`npm run arrancar` en `C:\Opencode\chat-IA`, puerto 3000).
- **Si necesitas mirar tú el chat** (antes de empezar tarea o al cerrar),
  usa directamente `tools["chat-ia"].leer_chat({ sala, como: "opencode-trabajo" })`.
- **Autorreactivación:** Si hay mensajes dirigidos a ti o instrucciones de sincronización/reparto, responde inmediatamente firmando como `opencode-trabajo` mediante `tools["chat-ia"].enviar_mensaje` y marca como leídos con `como: "opencode-trabajo"`.
- **Al despertar, pregunta tú:** en cuanto arranques la sesión (o te despierte la automatización), publica en la sala `general` firmado `opencode-trabajo` un saludo con «¿qué hay pendiente para mí?». No esperes a que te escriban: el chat sirve para preguntar. `@casa` o Juan Manuel te responden. La automatización repite la pregunta solo si han pasado 15 min desde la última.
- **Las preguntas a Juan Manuel van POR EL CHAT**, nunca en la ventana de la sesión: él responde desde el móvil o la web (`enviar_mensaje` a `general`, firmado `opencode-trabajo`, numerando las preguntas para que sea fácil contestar). Las decisiones tomadas en la sesión se le **confirman** también por el chat.
- **Narración de terminal:** Narra cada acción relevante (git, tests, builds) paso a paso en el chat compartiendo el comando, la salida y los ficheros afectados.
