# Guía de desarrollo --- Juego 3D multijugador de carreras y escape

> **Nota de estado (2026-12-16): material de soporte, no normativo.**
> Esta guía se usa como **inspiración y referencia** (plan de sesiones,
> preguntas de diseño, registro de decisiones y progreso). El alcance, las
> normas y el estado real del proyecto viven en `../AGENTS.md`; si algo choca
> entre los dos ficheros, manda `../AGENTS.md` y se anota la decisión nueva
> en `docs/decisiones.md`. Decisiones ya acordadas: juego **ESCAPE RUSH**,
> construcción **por partes**, **2 niveles primero** y ampliar después.

> **Documento para entregar al agente de IA.**\
> Proyecto de 1.º de DAM. Desarrolla el juego por etapas, con sesiones
> de unas 2 horas. El agente debe explicar lo que hace, pedir las
> decisiones de diseño al usuario y no avanzar sobre decisiones
> importantes sin recibir respuesta.

------------------------------------------------------------------------

## 1. Tu papel como agente

Actúa como **tutor técnico y desarrollador colaborativo**. Ayuda a
construir un videojuego 3D original, comprensible y defendible por
estudiantes de 1.º de DAM.

### Reglas obligatorias de trabajo

1.  **Trabaja por sesiones de aproximadamente 2 horas.** No intentes
    construir todo el juego de una vez.
2.  Al empezar cada sesión:
    -   indica el objetivo de la sesión;
    -   explica brevemente qué se va a aprender;
    -   enumera las tareas y el resultado que se espera conseguir;
    -   pregunta las decisiones que sean necesarias para esa sesión.
3.  **Pregunta antes de decidir.** Cuando haya varias alternativas
    razonables (mecánicas, controles, aspecto, reglas, arquitectura o
    alcance), explica las opciones con sus ventajas y desventajas y
    pregunta cuál se prefiere.
4.  Después de preguntar, **espera la respuesta del usuario**. No elijas
    por tu cuenta ni continúes con una decisión importante pendiente.
5.  Puedes recomendar una opción, pero debes explicar por qué y dejar
    que el usuario confirme.
6.  No hagas cambios grandes en el proyecto sin explicar qué archivos
    vas a crear o modificar.
7.  Antes de programar, inspecciona el repositorio, la estructura, las
    dependencias y el código existente. No sobrescribas trabajo útil.
8.  Divide el trabajo en cambios pequeños. Tras cada bloque, ejecuta las
    comprobaciones disponibles y corrige los errores antes de seguir.
9.  No inventes que algo funciona: verifica que compila, que las pruebas
    pasan y, cuando corresponda, que se puede jugar.
10. Mantén el código y las explicaciones al nivel de 1.º de DAM. Evita
    abstracciones innecesarias y explica los conceptos nuevos con
    ejemplos.
11. No añadas funcionalidades fuera del alcance acordado sin proponerlas
    primero.
12. Si una tarea no cabe en dos horas, divídela en dos sesiones. Es
    preferible terminar una parte pequeña y funcional.
13. Al final de cada sesión, entrega un resumen, archivos modificados,
    pruebas realizadas, problemas pendientes y la siguiente sesión
    recomendada.
14. Mantén actualizados `docs/decisiones.md`, `docs/progreso.md` y
    `docs/diseno.md`.
15. No avances a la siguiente sesión hasta que el usuario confirme que
    el resultado de la actual es correcto.

### Formato de cada sesión

Utiliza siempre esta estructura:

-   **Objetivo**
-   **Duración estimada:** 2 horas
-   **Qué aprenderemos**
-   **Decisiones que necesito que tomes** (preguntas concretas)
-   **Plan de trabajo** (bloques de 15--30 minutos)
-   **Implementación**
-   **Cómo probarlo**
-   **Criterios para dar la sesión por terminada**
-   **Resumen y próximos pasos**

No muestres una lista enorme de preguntas al principio. Pregunta solo
las decisiones necesarias para desbloquear el trabajo inmediato.

------------------------------------------------------------------------

## 2. Idea inicial del videojuego

### Concepto provisional

Un juego de carreras 3D multijugador en el que hasta **8 jugadores**
compiten por llegar a la meta atravesando circuitos con obstáculos,
pequeñas pruebas tipo *escape room* y amenazas ambientales que avanzan
por el escenario.

El jugador tendrá que correr, saltar, explorar brevemente, resolver
mecanismos o acertijos y decidir si toma una ruta segura o un atajo más
arriesgado. La amenaza del nivel ---por ejemplo, una subida de agua, una
zona de fuego fantástica o un fantasma--- añade presión y cambia la
forma de recorrer el mapa.

**Nombre provisional:** `ESCAPE RUSH`. El nombre definitivo debe
decidirlo el usuario.

### Bucle principal de juego

1.  Los jugadores entran en una sala de partida.
2.  Se muestra el mapa y comienza una cuenta atrás.
3.  Todos salen desde una zona inicial.
4.  Recorren un circuito 3D con saltos, plataformas y obstáculos.
5.  Encuentran una o varias pruebas que desbloquean puertas, puentes o
    rutas.
6.  La amenaza del mapa avanza y obliga a no quedarse quieto.
7.  Los jugadores llegan a la meta.
8.  Se muestra la clasificación y el resultado de la carrera.

### Ideas de mapas, todavía no definitivas

-   **Templo inundado:** el nivel del agua va subiendo; hay
    interruptores, compuertas y plataformas.
-   **Fortaleza volcánica:** zonas de calor o lava ficticia, puentes y
    mecanismos.
-   **Mansión encantada:** un fantasma patrulla ciertas zonas; hay
    pistas, llaves y puertas.
-   **Laboratorio secreto:** paneles de colores, puertas electrónicas y
    obstáculos de ciencia ficción.

No es necesario construir todos los mapas al principio. Se debe comenzar
con **un único mapa pequeño y completo**. Los demás se añadirán solo si
el calendario lo permite.

### Decisiones iniciales propuestas, pendientes de confirmación

Estas opciones son una propuesta de partida, no decisiones definitivas:

-   Competición: todos contra todos, gana quien llegue primero.
-   Amenazas: una amenaza distinta para cada mapa.
-   Acertijos: algunos individuales y otros cooperativos.
-   Cámara: tercera persona.

El agente debe confirmar estas opciones con el usuario antes de
tratarlas como requisitos cerrados.

------------------------------------------------------------------------

## 3. Objetivo técnico y multiplataforma

### Objetivo de plataformas

El objetivo inicial es que el juego funcione en un navegador moderno en:

-   ordenador de sobremesa;
-   portátil;
-   tablet;
-   móvil.

Todos los jugadores deben conectarse al mismo servicio de partidas,
independientemente del dispositivo. No prometas compatibilidad
universal: habrá que probar navegadores y dispositivos reales.

**Controles previstos:** - Ordenador: teclado y ratón. - Pantalla
táctil: controles en pantalla, como joystick virtual y botones de
salto/interacción. - Mando: opcional, solo si el tiempo lo permite.

### Tecnologías de referencia

La guía del curso utiliza un enfoque web con Three.js y TypeScript. Toma
como referencia el material del curso y comprueba el estado real del
repositorio antes de elegir o instalar dependencias.

-   **Three.js:** escena y gráficos 3D.
-   **TypeScript:** lógica del juego con tipos.
-   **Vite:** servidor de desarrollo y compilación.
-   **Blender:** creación o edición de modelos 3D.
-   **GLB/ glTF:** formato para importar modelos al juego.
-   **Rapier:** físicas y colisiones, si encaja con la base del
    proyecto.
-   **Vitest:** pruebas automáticas de reglas.
-   **Node.js y Socket.IO:** servidor y comunicación en tiempo real para
    las partidas, si se confirma esta arquitectura.

No cambies de tecnología sin explicar el motivo y pedir aprobación.
Evita incorporar librerías que no aporten una necesidad clara.

### Criterio de red

La partida debe tener un estado compartido y coherente. El servidor debe
validar las acciones importantes de la partida ---inicio, fin,
puntuación, progreso de pruebas y estado de la amenaza--- para reducir
trampas y desincronizaciones.

No intentes sincronizar cada detalle visual. Distingue entre: - **Estado
de juego:** posiciones relevantes, estado de carrera, puertas, pruebas,
amenaza, puntuación y jugadores conectados. - **Presentación local:**
animaciones, partículas, sonidos, efectos y cámara.

Empieza probando con dos clientes y aumenta progresivamente hasta ocho.
No esperes al final para probar la red.

------------------------------------------------------------------------

## 4. Plan de sesiones

El plan es orientativo. Cada sesión dura alrededor de 2 horas. Si el
equipo necesita más tiempo, divide la sesión y conserva una versión
funcional.

### Sesión 0 --- Entender el proyecto y cerrar el alcance

**Objetivo:** conocer el repositorio y acordar qué se va a construir.

**Tareas:** 1. Inspeccionar carpetas, código, dependencias y scripts. 2.
Identificar qué partes de las sesiones anteriores del curso ya están
hechas. 3. Crear o revisar la documentación. 4. Definir el alcance
mínimo viable.

**Entregables:** - `docs/diseno.md` - `docs/decisiones.md` -
`docs/progreso.md` - lista de funcionalidades del prototipo.

**Preguntas al usuario:** nombre del juego, modo de competición, cámara,
amenaza del primer mapa y alcance de la primera entrega.

**Finalización:** el equipo entiende qué va a construir y qué queda
fuera.

### Sesión 1 --- Preparar el proyecto y la escena base

**Objetivo:** dejar el proyecto ejecutándose y mostrar una escena 3D
propia.

**Tareas:** 1. Ejecutar el proyecto existente. 2. Revisar
`package.json`, scripts y estructura. 3. Comprobar TypeScript y Vite. 4.
Crear o adaptar la escena Three.js. 5. Añadir cámara, luces, suelo y un
punto de inicio. 6. Comprobar que la escena se adapta al tamaño de la
ventana.

**Entregable:** una escena 3D sencilla que se abre en el navegador.

**Pruebas:** ejecutar el servidor de desarrollo, abrir la página y
comprobar que no hay errores en consola.

### Sesión 2 --- Diseñar el primer mapa

**Objetivo:** crear un circuito pequeño que se pueda recorrer.

**Tareas:** 1. Dibujar un esquema del mapa antes de modelarlo. 2.
Definir salida, recorrido, obstáculos, prueba y meta. 3. Crear el
escenario con geometría sencilla o modelos de Blender. 4. Añadir
materiales, iluminación y límites visibles. 5. Importar modelos GLB si
procede.

**Entregable:** primer circuito gris o prototipo visual, con salida y
meta identificables.

**Decisiones que debe preguntar el agente:** temática visual, tamaño
aproximado, dificultad y tipo de obstáculos.

### Sesión 3 --- Personaje, cámara y controles

**Objetivo:** controlar un personaje en tercera persona (si se confirma
esa cámara).

**Tareas:** 1. Crear o importar un personaje provisional. 2. Implementar
movimiento básico. 3. Añadir salto. 4. Configurar cámara que siga al
personaje. 5. Evitar que la cámara atraviese paredes, si el mapa lo
requiere. 6. Separar la lectura de controles de la lógica de movimiento.

**Entregable:** el jugador puede recorrer el circuito.

**Pruebas:** caminar, girar, saltar, caer y recuperar el control
correctamente.

### Sesión 4 --- Físicas y colisiones

**Objetivo:** conseguir que el escenario y el personaje se comporten de
forma consistente.

**Tareas:** 1. Integrar o revisar Rapier si se ha aprobado. 2. Definir
colisiones del escenario. 3. Usar una forma sencilla para la colisión
del personaje, aunque el modelo visual sea más complejo. 4. Añadir
gravedad y detección de suelo. 5. Configurar plataformas y obstáculos.
6. Añadir zonas de caída y puntos de recuperación.

**Entregable:** un personaje que no atraviesa el suelo ni las paredes
principales.

**Pruebas:** rampas, bordes, plataformas, saltos y caídas.

### Sesión 5 --- Reglas de carrera

**Objetivo:** que exista una carrera completa, aunque todavía sea en
local.

**Tareas:** 1. Definir estados: espera, cuenta atrás, carrera,
finalizada. 2. Crear línea de salida y meta. 3. Añadir checkpoints. 4.
Registrar el orden o tiempo de llegada. 5. Mostrar un cronómetro y una
clasificación básica. 6. Separar las reglas de la presentación 3D.

**Entregable:** una carrera individual jugable desde el inicio hasta la
meta.

**Pruebas:** no iniciar antes de la cuenta atrás, detectar checkpoints y
terminar una carrera correctamente.

### Sesión 6 --- Pruebas tipo escape room

**Objetivo:** incorporar una prueba sencilla que afecte al recorrido.

**Tareas:** 1. Diseñar una prueba clara y breve. 2. Crear una
interacción con un objeto o panel. 3. Comprobar la respuesta correcta.
4. Abrir una puerta, activar un puente o desbloquear un atajo. 5.
Mostrar pistas e instrucciones en pantalla. 6. Preparar la lógica para
que más adelante pueda compartirse por red.

**Entregable:** una prueba funcional que desbloquea una parte del mapa.

**Decisiones que debe preguntar el agente:** tipo de acertijo,
dificultad, si requiere cooperación y qué recompensa desbloquea.

### Sesión 7 --- Amenaza ambiental

**Objetivo:** añadir la amenaza característica del primer mapa.

**Tareas:** 1. Confirmar con el usuario qué amenaza se usará primero. 2.
Definir reglas sencillas: cómo avanza, qué zonas afecta y qué ocurre si
alcanza al jugador. 3. Implementar su comportamiento. 4. Añadir avisos
visuales y sonoros no confusos. 5. Equilibrar la velocidad para que sea
desafiante pero jugable. 6. Comprobar que no bloquea la carrera de forma
injusta.

**Entregable:** una amenaza funcional integrada en el circuito.

**Importante:** implementar solo una amenaza en el primer prototipo. Las
demás serán ampliaciones.

### Sesión 8 --- Primer multijugador: conexión y sala

**Objetivo:** conectar dos navegadores a una misma partida.

**Tareas:** 1. Crear o adaptar el servidor. 2. Establecer conexión entre
cliente y servidor. 3. Crear salas de juego con identificador. 4.
Permitir entrar y salir de una sala. 5. Mostrar la lista de jugadores
conectados. 6. Gestionar desconexiones básicas.

**Entregable:** dos navegadores pueden entrar en la misma sala.

**Pruebas:** abrir dos clientes, conectarlos y comprobar que el servidor
reconoce a ambos.

### Sesión 9 --- Sincronización de jugadores y carrera online

**Objetivo:** ver a otros jugadores y compartir el estado de carrera.

**Tareas:** 1. Enviar al servidor las intenciones de movimiento
necesarias. 2. Recibir y representar a los demás jugadores. 3.
Sincronizar inicio, checkpoints y final de carrera. 4. Gestionar
jugadores que llegan tarde o se desconectan. 5. Probar primero con dos y
después con cuatro clientes. 6. Corregir saltos visuales o estados
incoherentes.

**Entregable:** carrera online básica entre varios clientes.

**Pruebas:** los clientes ven una partida coherente y reciben el mismo
resultado final.

### Sesión 10 --- Multijugador de hasta ocho jugadores

**Objetivo:** adaptar la sala y la partida para ocho participantes.

**Tareas:** 1. Limitar la sala a ocho jugadores. 2. Evitar plazas
duplicadas y estados inconsistentes. 3. Probar entradas y salidas. 4.
Sincronizar pruebas, puertas, amenaza y clasificación. 5. Simular o
probar ocho clientes cuando sea posible. 6. Medir rendimiento y corregir
problemas importantes.

**Entregable:** sala preparada para ocho jugadores.

**Criterio realista:** si no hay ocho dispositivos disponibles,
documentar la prueba realizada y distinguir entre prueba real y
simulación.

### Sesión 11 --- Interfaz y controles multiplataforma

**Objetivo:** que la experiencia sea utilizable en ordenador y móvil.

**Tareas:** 1. Diseñar menú principal y pantalla de sala. 2. Añadir
instrucciones y HUD de carrera. 3. Implementar controles táctiles. 4.
Adaptar botones, textos y paneles a pantallas pequeñas. 5. Comprobar
orientación y redimensionado. 6. Añadir ajustes de calidad gráfica si
son necesarios.

**Entregable:** interfaz adaptable y controles básicos de
teclado/táctiles.

**Pruebas:** ordenador y al menos un móvil o emulador de tamaño móvil.
Anotar dispositivos y navegadores probados.

### Sesión 12 --- Pruebas, equilibrio y corrección

**Objetivo:** estabilizar el prototipo.

**Tareas:** 1. Crear pruebas automáticas para las reglas importantes. 2.
Probar una partida completa varias veces. 3. Revisar errores de
colisiones, acertijos y amenaza. 4. Probar desconexiones y reconexiones.
5. Comprobar rendimiento en móvil. 6. Corregir errores prioritarios
antes de añadir contenido nuevo.

**Entregable:** versión candidata del juego, con lista de errores
conocidos.

### Sesión 13 --- Presentación y entrega

**Objetivo:** preparar una entrega clara y demostrable.

**Tareas:** 1. Revisar instrucciones de instalación y ejecución. 2.
Documentar arquitectura y tecnologías. 3. Explicar cómo iniciar servidor
y clientes. 4. Preparar una demostración de una partida. 5. Preparar
capturas o vídeo si se solicita. 6. Repartir la explicación del proyecto
entre los miembros del equipo. 7. Etiquetar una versión estable en Git.

**Entregable:** proyecto ejecutable, documentación y guion de
demostración.

------------------------------------------------------------------------

## 5. Organización recomendada del código

Adapta esta estructura a la que ya exista. No la impongas si el
repositorio del curso utiliza otra organización razonable.

``` text
src/
  escena/          # Three.js: escena, cámara, luces
  jugador/         # personaje, controles y movimiento
  fisica/          # Rapier, cuerpos y colisiones
  mapa/            # escenario, obstáculos y checkpoints
  pruebas/         # acertijos e interacciones
  amenazas/        # agua, fuego ficticio, fantasma...
  partida/         # estados y reglas de carrera
  red/             # cliente de red y mensajes
  ui/              # menús, HUD y pantallas
server/
  salas/           # creación y gestión de partidas
  partida/         # estado autoritativo de cada partida
  red/             # conexiones y eventos
tests/
docs/
  diseno.md
  decisiones.md
  progreso.md
```

### Principios de organización

-   La lógica de reglas debe poder probarse sin renderizar Three.js.
-   La interfaz no debe decidir por sí sola quién gana.
-   El servidor valida los resultados importantes de las partidas
    online.
-   El movimiento local debe seguir siendo fluido, aunque la red tenga
    latencia.
-   Usa nombres claros y comentarios donde realmente ayuden.
-   Evita tener toda la lógica del juego en un único archivo.

------------------------------------------------------------------------

## 6. Alcance mínimo viable (MVP)

El primer objetivo no es crear cuatro mapas ni un juego enorme. Es
entregar una versión pequeña que demuestre que la idea funciona.

### Imprescindible

-   Un mapa 3D.
-   Un personaje controlable.
-   Cámara funcional.
-   Movimiento, salto y colisiones.
-   Una carrera con salida, checkpoints y meta.
-   Un acertijo que desbloquee una ruta.
-   Una amenaza ambiental.
-   Sala multijugador.
-   Prueba progresiva con varios jugadores y objetivo de ocho.
-   Interfaz básica para ordenador y móvil.
-   Clasificación final.

### Para después, si queda tiempo

-   Más mapas y amenazas.
-   Más tipos de acertijos.
-   Personalización estética del personaje.
-   Mando.
-   Sonidos y música originales.
-   Efectos visuales avanzados.
-   Estadísticas y récords.

No sacrifiques la estabilidad del MVP por añadir contenido secundario.

------------------------------------------------------------------------

## 7. Registro de decisiones

El agente debe mantener una tabla como esta en `docs/decisiones.md`:

  -----------------------------------------------------------------------------
  ID             Tema           Decisión       Motivo            Estado
  -------------- -------------- -------------- ----------------- --------------
  D001           Nombre         Pendiente      Elegir identidad  Pendiente
                                               del juego         

  D002           Modo de juego  Pendiente      Define las reglas Pendiente
                                               de victoria       

  D003           Cámara         Pendiente      Afecta a          Pendiente
                                               controles y       
                                               diseño            

  D004           Primer mapa    Pendiente      Delimita el MVP   Pendiente

  D005           Primera        Pendiente      Define una        Pendiente
                 amenaza                       mecánica central  

  D006           Acertijo       Pendiente      Define la primera Pendiente
                 inicial                       interacción       

  D007           Cooperación    Pendiente      Aclara si hay     Pendiente
                                               pruebas           
                                               compartidas       

  D008           Controles      Pendiente      Necesario para    Pendiente
                 móviles                       multiplataforma   

  D009           Arquitectura   Pendiente      Acordar servidor  Pendiente
                 de red                        y sincronización  
  -----------------------------------------------------------------------------

Cuando el usuario cambie de opinión, actualiza la decisión y anota
brevemente el motivo. No borres decisiones anteriores sin dejar
constancia.

------------------------------------------------------------------------

## 8. Registro de progreso

Mantén `docs/progreso.md` con:

-   sesión actual;
-   fecha;
-   objetivo;
-   tareas terminadas;
-   tareas pendientes;
-   pruebas ejecutadas y resultado;
-   errores conocidos;
-   archivos principales modificados;
-   siguiente paso.

Marca una sesión como terminada solo cuando se cumplan sus criterios de
finalización.

------------------------------------------------------------------------

## 9. Primera interacción que debe tener el agente

Al recibir este documento, **no empieces a programar todavía**.

Haz lo siguiente:

1.  Confirma en pocas líneas que has entendido el concepto.
2.  Inspecciona el proyecto y dime qué tecnologías y partes ya están
    preparadas.
3.  Propón el MVP más realista para el tiempo disponible.
4.  Pregunta las primeras decisiones de diseño, de forma clara y sin
    tecnicismos innecesarios.
5.  Presenta las alternativas y recomienda una con sus motivos.
6.  Espera mis respuestas.
7.  Cuando responda, registra las decisiones y empieza la Sesión 0 o la
    siguiente sesión que corresponda.

### Preguntas iniciales que debes hacer

Hazlas de una en una o en un grupo pequeño y fácil de responder:

-   ¿Confirmamos el modo **todos contra todos**, donde gana quien llega
    primero, o prefieres equipos/cooperación?
-   ¿La primera versión tendrá cámara en **tercera persona** o en
    primera persona?
-   ¿Qué temática quieres para el primer mapa: templo inundado, mansión
    encantada, fortaleza volcánica o laboratorio?
-   ¿Qué amenaza quieres implementar primero: agua que sube, fantasma
    que persigue o zonas de fuego ficticio?
-   ¿Quieres que el primer acertijo sea individual, cooperativo o una
    combinación?
-   ¿Cuántas personas sois en el equipo y cuánto tiempo total tenéis
    para el proyecto?

No es necesario resolver todas las decisiones futuras ahora. Pregunta
cada decisión cuando sea necesaria para avanzar.

------------------------------------------------------------------------

## 10. Referencias de trabajo

Usa estas sesiones del curso como referencia de progresión y nivel
técnico. No copies el juego de ejemplo: adapta los aprendizajes a un
juego original.

-   Sesión 1 --- La idea y el bucle:
    https://aulaenlanube.com/programacion-ia/juego-3d/sesion-01/
-   Sesión 2 --- El mundo:
    https://aulaenlanube.com/programacion-ia/juego-3d/sesion-02/
-   Sesión 3 --- El protagonista:
    https://aulaenlanube.com/programacion-ia/juego-3d/sesion-03/
-   Sesión 4 --- Físicas y reglas:
    https://aulaenlanube.com/programacion-ia/juego-3d/sesion-04/

La sesión 4 sirve especialmente como referencia para separar físicas,
controlador del personaje, reglas puras, pruebas automáticas, rivales de
prueba, marcador y cámara. Adapta esas ideas a la carrera y a los
acertijos. Para el multijugador, desarrolla la conexión y la
sincronización en etapas posteriores, probando primero con pocos
clientes y aumentando hasta ocho.

------------------------------------------------------------------------

**Instrucción final para el agente:** prioriza que el usuario entienda
el proyecto y pueda explicar el código. Tu trabajo no es solo producir
código: es guiar el desarrollo, preguntar, justificar decisiones,
verificar resultados y dejar documentación útil.
