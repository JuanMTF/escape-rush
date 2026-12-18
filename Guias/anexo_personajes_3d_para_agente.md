# Anexo para el agente --- Creación de personajes 3D

> **Nota de estado (2026-12-16): material de soporte, no normativo.**
> Este anexo es la **checklist de modelos** que hay que seguir (pipeline A-F,
> criterios de aceptación, preguntas antes de modelar). Las decisiones y el
> estado real del proyecto viven en `../AGENTS.md` (sección 9); si algo choca,
> manda `../AGENTS.md` y se anota la decisión en `docs/decisiones.md`.
> Ninguna ficha de personaje está aprobada todavía: todas esperan al usuario.

## Decisión aprobada

-   Estilo: **3D cartoon estilizado**.
-   Método: **un personaje base y siete variantes**.
-   Tipología: **mezcla de humanos y personajes fantásticos**.
-   Motor gráfico: Three.js.
-   Modelado y preparación: Blender.
-   Formato de intercambio: GLB/glTF.

El objetivo es reutilizar el cuerpo, el rig y las animaciones siempre
que sea posible. Los ocho personajes deben tener las mismas capacidades
y la misma colisión: las diferencias serán estéticas, no ventajas
competitivas.

## Instrucciones para el agente

1.  Inspecciona primero el proyecto y comprueba qué modelos, escenas,
    herramientas y dependencias existen.
2.  No generes ni modeles los ocho personajes de golpe.
3.  Diseña y valida primero un personaje base.
4.  Presenta referencias y una ficha visual al usuario antes de dar por
    aprobado el diseño.
5.  Pregunta las decisiones de diseño que falten y espera respuesta.
6.  Crea un modelo sencillo de prueba antes de invertir tiempo en
    detalles.
7.  Comprueba el rig y las animaciones con el modelo base.
8.  Solo después crea las variantes visuales.
9.  Comprueba los GLB en Three.js y en un dispositivo móvil real o
    representativo.
10. Documenta el proceso, los archivos y los problemas encontrados.

## Pipeline de creación

### Fase A --- Diseño visual

-   Definir silueta, proporciones, paleta de color y accesorios.
-   Preparar vistas frontal, lateral y trasera.
-   Mantener una silueta legible a distancia y en una pantalla pequeña.
-   Evitar detalles pequeños que no se distingan durante la carrera.

**Entregable:** ficha de personaje aprobada.

### Fase B --- Modelo base en Blender

-   Crear un humanoide cartoon neutral en pose A.
-   Mantener proporciones compactas y una cabeza ligeramente grande.
-   Modelar una geometría limpia, con topología adecuada para
    deformación.
-   Separar las piezas que se vayan a intercambiar en las variantes.
-   Mantener escala, orientación y punto de origen consistentes.

**Entregable:** modelo base sin rig, aprobado visualmente.

### Fase C --- Rig y pruebas

-   Crear un esqueleto humanoide común.
-   Nombrar huesos de forma consistente.
-   Ponderar la malla y probar articulaciones.
-   Añadir huesos adicionales solo si una variante los necesita (por
    ejemplo, cola o alas).
-   Evitar que los accesorios atraviesen el cuerpo durante las
    animaciones.

**Entregable:** personaje base riggeado y probado.

### Fase D --- Animaciones

Conjunto inicial: - Idle - Walk - Run - Jump - Fall - Land - Interact -
Victory

No es obligatorio crear todas desde cero si el curso o el proyecto
dispone de animaciones compatibles. Comprueba licencias, compatibilidad
del rig y calidad antes de reutilizarlas.

**Entregable:** animaciones probadas en Blender y reproducidas en
Three.js.

### Fase E --- Variantes

-   Reutilizar el rig y, cuando sea viable, la malla base.
-   Cambiar cabeza, pelo, ropa, colores y accesorios.
-   Para criaturas con colas, alas u otras partes móviles, decidir si
    necesitan huesos adicionales.
-   Mantener la misma escala de juego y cápsula de colisión.
-   Comprobar que todas las variantes pueden ejecutar las animaciones
    comunes.

**Entregable:** ocho identidades visuales coherentes.

### Fase F --- Exportación e integración

-   Exportar GLB con malla, materiales, esqueleto y animaciones.
-   Usar nombres de archivo claros.
-   Cargar los modelos con `GLTFLoader`.
-   Usar `AnimationMixer` para reproducir animaciones.
-   Comprobar escala, orientación, materiales, animaciones y
    rendimiento.
-   Si se clonan modelos con esqueletos compartidos, utilizar una
    estrategia de clonación compatible con skinned meshes, como
    `SkeletonUtils.clone()`.

**Entregable:** personajes seleccionables y visibles en el juego.

------------------------------------------------------------------------

## Ficha 01 --- Tavi, guardián de las ruinas

**Estado:** propuesta inicial pendiente de aprobación del usuario.

### Identidad

  Campo          Diseño
  -------------- ----------------------------------------------
  Nombre         Tavi
  Número         01
  Tipo           Híbrido humano y criatura vegetal
  Personalidad   Curioso, tranquilo y aventurero
  Temática       Naturaleza y ruinas antiguas
  Silueta        Humanoide con dos pequeños cuernos de madera
  Estilo         3D cartoon estilizado

### Aspecto

-   Rostro humanoide expresivo.
-   Ojos grandes y legibles.
-   Cabello formado por mechones con aspecto de hojas.
-   Dos pequeñas ramas curvas a modo de cuernos.
-   Ropa sencilla de explorador.
-   Brazaletes de enredaderas.
-   Botas de aventurero.
-   Mochila pequeña con un adorno de hoja.

### Paleta orientativa

  Color                     Uso
  ------------------------- ----------------------
  Verde bosque `#477A45`    Ropa principal
  Verde hoja `#91B85B`      Cabello y detalles
  Marrón madera `#B47A45`   Cuernos y accesorios
  Beige `#D8B77A`           Ropa secundaria
  Dorado `#E7C77B`          Pequeños detalles

### Animaciones

-   Idle: respiración y pequeño movimiento de cabeza.
-   Walk: pasos cortos.
-   Run: carrera con ligera inclinación del cuerpo.
-   Jump: impulso hacia arriba.
-   Fall: caída.
-   Land: recuperación del equilibrio.
-   Interact: extiende una mano hacia un mecanismo.
-   Victory: levanta los brazos y celebra.

### Requisitos técnicos

-   Modelo en pose A.
-   Rig humanoide compatible con la plantilla común.
-   Cuernos y accesorios unidos al esqueleto cuando corresponda.
-   Hojas y adornos separados si facilita crear variantes.
-   Materiales sencillos y texturas contenidas.
-   GLB con animaciones.
-   Misma cápsula de colisión que el resto de personajes.

------------------------------------------------------------------------

## Propuesta provisional para las otras siete identidades

No tratarlas como decisiones aprobadas. Presentarlas al usuario y pedir
confirmación antes de modelarlas.

  Número   Tipo                  Rasgo diferenciador
  -------- --------------------- ----------------------------------------
  02       Humano                Explorador con gafas y mochila
  03       Criatura fantástica   Orejas largas y cola
  04       Robot                 Cabeza mecánica y luces
  05       Humano                Científica con accesorios tecnológicos
  06       Criatura fantástica   Pequeñas alas y antenas
  07       Humano-fantástico     Rasgos de criatura marina
  08       Criatura fantástica   Apariencia de pequeño ser de piedra

------------------------------------------------------------------------

## Plan de sesiones de personajes (unas 2 horas cada una)

Estas sesiones se integran en el plan general del videojuego. No deben
ejecutarse todas antes de tener movimiento y cámara funcionales; el
orden exacto depende de la planificación del equipo.

### Personajes A --- Ficha y referencias

-   Acordar diseño de Tavi.
-   Elegir proporciones, colores y accesorios.
-   Definir vistas frontal, lateral y trasera.
-   Preparar lista de piezas reutilizables.

**Fin:** ficha aprobada.

### Personajes B --- Bloqueo del modelo base

-   Crear formas principales.
-   Revisar silueta desde varios ángulos.
-   Probar escala junto al escenario y al personaje controlable.

**Fin:** modelo base sencillo aprobado.

### Personajes C --- Topología y rig

-   Preparar malla para deformación.
-   Crear esqueleto común.
-   Probar brazos, piernas, torso y cabeza.
-   Corregir deformaciones evidentes.

**Fin:** rig funcional.

### Personajes D --- Animaciones

-   Preparar o adaptar idle, walk, run y jump.
-   Añadir fall, land, interact y victory si el tiempo lo permite.
-   Probar transiciones y velocidad de reproducción.

**Fin:** animaciones principales reproducibles.

### Personajes E --- Exportación e integración

-   Exportar GLB.
-   Cargar con Three.js.
-   Probar `AnimationMixer`.
-   Verificar materiales, escala y rendimiento.

**Fin:** Tavi aparece y se anima correctamente en el juego.

### Personajes F --- Variantes

-   Acordar las otras siete fichas.
-   Crear variantes reutilizando el rig y los recursos.
-   Probar animaciones y colisiones en todas.

**Fin:** ocho personajes seleccionables, si el calendario lo permite.

------------------------------------------------------------------------

## Preguntas que el agente debe hacer antes de modelar Tavi

No dar el diseño por aprobado sin preguntar:

1.  ¿Te gusta Tavi como primer personaje o prefieres empezar por un
    humano?
2.  ¿Quieres que tenga aspecto más adorable, aventurero o misterioso?
3.  ¿Mantenemos los cuernos de madera y el cabello de hojas?
4.  ¿El modelo debe tener un nivel de detalle bajo para priorizar
    rendimiento móvil o medio para un acabado más elaborado?

Hacer estas preguntas de forma clara, explicar brevemente las
consecuencias y esperar la respuesta antes de modelar.

## Criterios de aceptación

Tavi estará terminado cuando:

-   Se vea correctamente en Blender y en Three.js.
-   Su escala y orientación sean correctas.
-   El rig permita las animaciones previstas sin deformaciones
    importantes.
-   Las animaciones principales se reproduzcan.
-   El GLB no dependa de rutas locales rotas para texturas.
-   El personaje funcione con la misma cápsula de colisión que los
    demás.
-   El rendimiento sea razonable en el dispositivo objetivo.
-   El usuario haya aprobado el resultado.

**Prioridad:** primero un personaje base funcional y bien integrado;
después las variantes. No invertir tiempo en ocho modelos detallados
antes de validar el pipeline completo.
