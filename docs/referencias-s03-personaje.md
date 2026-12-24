# Referencias S03 · Personaje y estilos (2026-12-18)

> **Decisiones del usuario (2026-12-18) al terminar la investigación:**
>
> 1. **Pipeline: Opción 1** — cartoon completo desde Blender (bloque →
>    forma → retopo → UVs → textura pintada con baked lighting → outline →
>    rig → GLB). La "cara desde foto" queda descartada de momento.
> 2. **Orden de arranque de la S03: primero controlador y cámara** sobre
>    una cápsula (física Rapier + cámara 3ª con lerp, D003) y el modelo
>    visual entra después, sin tocar la lógica.
>
> Referencia visual generada: `capturas/referencia-personaje-estilo.png`.
>
> Investigación previa a la **S03 (personaje, controles y cámara dual)**.
> Dos encargos del usuario: (1) el estilo del personaje para este tipo de
> juego, (2) que la calidad quede bien con las **texturas**, incluida la
> idea del profe de **hacerse una imagen 3D de uno mismo** y meterse en el
> juego.
>
> Decisiones ya cerradas y que **no se tocan** (anexo
> [`../Guias/anexo_personajes_3d_para_agente.md`](../Guias/anexo_personajes_3d_para_agente.md),
> D003, `diseno.md`): estilo **3D cartoon estilizado**, **un personaje
> base + 7 variantes**, humanos y fantásticos, **Blender → GLB/glTF**,
> **3 personas jugables por sesión**, cámara **3ª persona con lerp**
> (primera opción en ajustes, D003).

---

## 1. Qué estilo pide este juego

Carrera a pie, 8 corredores, cámara 3ª persona cerca, resolución a 1600×900.
Las fuentes consultadas coinciden en 4 criterios:

| Criterio | Qué significa para nosotros | Referencia |
|---|---|---|
| **Silueta legible** (lectura primaria) | A 10-15 m de la cámara y con 7 rivales, se distingue "el mono" vs "el pirata" por la forma, no por el detalle | Game Developer, *Creating an Art Style* |
| **Proporciones 3-4 cabezas** | Cabeza grande y manos grandes: se lee la expresión y los gestos a distancia; los huesos son más robustos para animar | Rellward, *3D Character Art Styles* |
| **Paleta acotada** (3-5 colores + acento) | Encaja con la paleta del templo (D016/D017): piedra clara, agua, acentos coral/verde/azul | Mismo criterio de "secondary read" |
| **Contraste con el fondo** | El templo es pardo/crema: el personaje necesita un color que destaque (por eso la figura de escala magenta funciona en la captura) | — |

**Conclusión de estilo:** no cambiar nada del anexo. El estilo aprobado
(cartoon 3D estilizado, 3-4 cabezas, 1 base + 7 variantes) es exactamente
lo que pide el género. Lo que hay que decidir en la S03 es el **pipeline
de texturas**, que es donde se juega la calidad (§3).

### Referencia de juegos del mismo tono

- **Crash Bandicoot / CTR**: cuerpo corto, manos enormes, 4 colores por
  personaje; la cámara va pegada y aun así todo se lee.
- **Fall Guys**: silueta simple + un color dominante + un material
  (peluche, plástico); demuestra que con **poco detalle** se ve "caro"
  si la forma y la luz están bien.
- **A Hat in Time / Spyro remaster**: cartoon con **baked lighting** y
  texturas pintadas a mano: el brillo no viene del shader sino del color
  pintado.

---

## 2. "Hacerse una imagen 3D y meterse en el juego" (idea del profe)

Es posible en 2026 y hay 3 caminos, de más automático a más manual:

| Vía | Cómo va | Calidad | Precio | Encaja en nuestro pipeline |
|---|---|---|---|---|
| **A · Selfie → 3D con IA** (Sloyd, Generato, 3D AI Studio) | Subes 1 foto (o texto) → modelo + esqueleto + animaciones → GLB | Media; sirve como **base** o como avatar de la pantalla de selección | Freemium | ✅ Exporta GLB; el rig no será el nuestro |
| **B · Imagen → malla → retopo manual** (Tripo, Meshy, Rodin) | Generas la malla con IA, la limpias y la riggeas en Blender | Buena si hay retopo; mala si se usa tal cual (topología sucia, UVs raros) | De pago por créditos | ⚠️ Paso manual en Blender |
| **C · Fotogrametría de una sola foto** (Meshroom, Polycam) + retrabajo | Varias fotos del móvil → malla densa → decimación y pintado | La más fiel a tu cara, pero hay que **retrabajar** sí o sí | Gratis/cheap | ⚠️ Mucho tiempo |

**Recomendación:** usar **A o B solo para el avatar de la pantalla de
selección** (el "yo" del menú), y para el personaje que corre usar el
**personaje base cartoon + variante** (lo que ya está aprobado). Meter una
cara fotorrealista en un cuerpo cartoon de 3 cabezas **rompe el estilo**
y se ve peor, no mejor.

> Nota de licencia: revisar siempre que el servicio ceda **derechos de
> uso comercial** del modelo generado y que permita exportar GLB. Queda
> anotado como pregunta para el usuario antes de pagar nada.

---

## 3. Cómo queda bien la calidad de las texturas

Lo que separa un personaje "hecho en clase" de uno que se ve profesional
no es el polígono, es la **textura y la luz**:

1. **Texturas pintadas a mano con baked lighting** (recomendado para
   nuestro estilo): se pintan en Blender (o Substance Painter) las
   sombras y los brillos **dentro de la textura**, y en Three.js se usa
   un material simple (`MeshStandardMaterial` con `roughness` alto y sin
   brillos especulares duros). Es el método de A Hat in Time y de casi
   todo el cartoon de calidad.
2. **Baking desde EEVEE a Cycles** cuando se necesita un shader toon:
   los shaders de Blender (Toon, outlines) no pasan a Three.js; la
   alternativa probada en web es **hornear** el resultado a textura y
   exportar eso (Medium, *Baking Stylized Shaders from EEVEE to Cycles
   for Three.js Display*).
3. **Outline por inversión de normales**: un segundo mesh con
   `side: BackSide` y escala ~1,02-1,05 da el contorno negro de cartoon
   en Three.js sin post-procesado (MasterAllArts, *Stylized & NPR*).
   Barato y muy efectivo con 8 corredores.
4. **Resolución y UVs**: 1024² por personaje es suficiente a esta
   distancia; UVs sin solapes, islas con margen para el mipmapping
   (si no, los bordes "sudan" al alejarse).
5. **El personaje no puede ser plano**: un `MeshLambert`/`Standard` con
   la textura correcta y una luz direccional cálida + relleno frío
   (sol del templo) hace más que 2000 triángulos de más.

### Presupuesto orientativo (8 corredores a 1600×900)

| Concepto | Orientación |
|---|---|
| Triángulos por personaje | 5.000 – 15.000 (cartoon, 3-4 cabezas) |
| Textura | 1024² (albedo) + 512² (normal opcional) |
| Huesos | 30-60 (cuerpo + manos + cabeza); el mismo rig para los 8 |
| Draw calls | 1 personaje = 1-3 (malla + outline); 8 = 24 máximo |

---

## 4. Opciones para la S03 (proponer al usuario)

**Opción 1 · Cartoon completo desde Blender (recomendada)**
Modelar en Blender el personaje base (3-4 cabezas), pintar la textura a
mano con baked lighting, exportar GLB, importar con `GLTFLoader` y animar
con `AnimationMixer`. Rig único para las 7 variantes.
*Coste: más tiempo de modelado; resultado: el que pide el estilo aprobado.*

**Opción 2 · Cuerpo cartoon + cara propia (foto a IA)**
El cuerpo es el base; la **cara** se genera con Sloyd/Generato desde una
fotografía tuya y se monta como textura de la cabeza.
*Coste: medio; resultado: "yo" corriendo, sin romper el estilo.*

**Opción 3 · Avatar 3D entero desde foto (solo si prioriza lo del profe)**
Un modelo generado por IA (malla + rig + animaciones) tal cual.
*Coste: bajo; resultado: calidad irregular, rig ajeno, estilo discordante.
No recomendado como personaje jugable; sí para el menú.*

**Pendiente de preguntar antes de modelar** (el anexo lo exige):
nombre del personaje (D001), quién lo aprueba y con qué criterio, y si se
empieza por la variante "humano" o por la "fantástica".

---

## 5. Enlaces

- Rellward · 3D Character Art Styles → https://rellward.com/guides/3d-character-art-styles-for-games
- Game Developer · Creating an Art Style → https://gamedeveloper.com/design/creating-an-art-style
- Medium · Baking Stylized Shaders (EEVEE → Cycles → Three.js) → https://yunchen-lee.medium.com/stylized-3d-model-for-the-web-blender-eevee-to-three-js-via-texture-baking-93e7200cda00
- MasterAllArts · Stylized & NPR en Three.js → https://masterallarts.com/learn/threejs-from-zero/s4-09-stylized-npr
- Sloyd · Selfie to 3D Character → https://sloyd.ai/en/apps/selfie-to-3d-character
- Generato · Photo to avatar → https://generato.io/image-to-avatar
- 3D AI Studio · Personaje desde foto → https://3daistudio.com/templates/game-character-from-photo
- Meshy · Comparativa de herramientas IA 3D (2026) → https://meshy.ai/blog/best-ai-tools-for-3d-game-assets
- Tripo · Image to 3D → https://www.tripo3d.ai/features/image-to-3d-model
