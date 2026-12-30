# Modelado 3D gratis con el agente (sin registro ni API de pago)

> Investigación del 2026-12-26. Objetivo: **diseñar elementos (mesas, carros,
> puertas, personajes...) de calidad profesional sin pagar y sin registrar en
> servicios con API key.**

---

## 1. Qué se investigó y por qué se descarta cada opción

| Opción | Registro/API key | Coste | ¿Sirve aquí? |
|---|---|---|---|
| **Hyper3D Rodin** (el manual enlazado) | Sí, cuenta + API key | Free solo vistas previas; **API desde 96-120 $/mes** (plan Business) | ❌ Es justo lo que queremos evitar |
| **TRELLIS** (Microsoft, MIT) | No (local) | Gratis | ❌ Necesita NVIDIA de 16 GB y Linux |
| **Hunyuan3D-2** (Tencent, open source) | No (local) | Gratis | ❌ Necesita 6-16 GB VRAM con CUDA |
| **TripoSR** (MIT) | No (local) | Gratis | ❌ Necesita ~6 GB NVIDIA |
| **SF3D** (Stability AI) | **Sí**: modelo tras login de Hugging Face | Gratis | ❌ Registro + CPU muy lento |
| **Demos web en Hugging Face Spaces** | No para usarlas | Gratis (por cola) | ✅ Complemento puntual |
| **Agente + Blender MCP + librerías CC0** | No | Gratis, sin límites | ✅ **Método principal** |

**Equipo actual:** gráfica AMD Radeon Vega 8 (iGPU, sin CUDA) → la IA local
descartada por hardware, no por precio.

## 2. Método principal: el agente + Blender MCP

Blender 5.1.2 está conectado a OpenCode (D031). El agente modela con Python
(`execute_blender_code`), verifica con `look` y exporta GLB. Flujo:

1. **Pedir el elemento** con medidas reales ("puerta de 1×2,2 m").
2. **Modelar por código**: geometría + biseles (los bordes redondeados
   recogen la luz = aspecto pro) + sombreado suave por ángulo.
3. **Materiales PBR** con el Principled BSDF: color base, roughness,
   metallic, clearcoat (`Coat Weight`) para pintura, emisión para luces.
4. **Verificar con `look(shading="rendered")`** y mirar la imagen de verdad;
   iterar hasta que quede bien.
5. **Exportar GLB** a `public/modelos/`:
   - centrar el objeto a origen **solo durante** la exportación y restaurar
     la posición después (así el archivo sale limpio y la escena no se mueve);
   - `export_apply=True` para que los biseles viajen ya aplicados;
   - exportar **solo** las piezas del elemento (no luces ni suelos de
     previsualización).

### Reglas aprendidas en la prueba piloto (carro)

- Crear las piezas **en la colección del elemento** y comprobar que todas
  quedan en la misma posición (error típico: piezas creadas en el origen
  pisando a otro objeto).
- Las franjas sobre superficies inclinadas necesitan **geometría con el
  mismo pendiente**, no cajas rectas.
- Pintura: **poco metallic** (0,2) — con metallic alto el color se lava con
  la luz gris del entorno; el clearcoat da el brillo de coche.
- Cristal: **sin transmisión** en EEVEE (produce ruido) → vidrio tintado
  opaco y brillante.

### Reglas aprendidas en el reparto de decoración (P1 puesto + P4 NPCs)

- **Guardar el `.blend` tras cada bloque** (p. ej. en temp): Blender se
  colgó una vez sin aviso y se perdió el trabajo no guardado; reconstruir
  costó 3 llamadas. Con guardado automático, el reinicio fue indoloro.
- `look()` **captura el viewport**, no la cámara de escena: para encuadrar
  hay que mover `space.region_3d` (view_location / view_distance /
  view_rotation con `to_track_quat('-Z','Y')`), no el objeto `Camera`.
- En `execute_blender_code`, el **retorno útil va en `print()`** — la
  variable `result` salió vacía en esta versión del addon.
- **Comprobar huecos con coordenadas**, no a ojo: las cabezas de los NPCs
  flotaban 7 cm sobre el torso y solo se veía al medir los `bound_box`
  en mundo. Regla: unión solapada (cuello que atraviesa torso y cabeza).
- Los comandos se ejecutan **uno a uno en el hilo principal** de Blender:
  si uno se cuelga, todos los siguientes dan timeout (180 s). Ante un
  `Responding=False`, reiniciar y reconstruir desde el último guardado.
- Exportar **piezas por colección** con `use_selection=True` +
  `export_apply=True`, restando el centro solo durante la exportación
  (mismo criterio que el carro).

### Bibliotecas gratuitas CC0 (modelos ya hechos)

Se encienden en **Preferencias de Blender → Complementos → Blender MCP →
bibliotecas** (hoy están *off*). Después el agente usa `search_assets` +
`import_asset`:

- **Poly Haven** — texturas PBR, HDRIs y modelos CC0, API sin clave:
  <https://polyhaven.com>
- **Poly Pizza** — modelos de juegos (estilo Kenney/Quaternius), CC0:
  <https://poly.pizza>
- **Sketchfab** — millones de modelos con licencia libre (los filtros
  "downloadable" son seguros).
- Descarga directa sin cuenta: **Kenney** <https://kenney.nl> ·
  **Quaternius** <https://quaternius.com> (ambos CC0).

## 3. Complemento: demos web gratis sin registro

Para formas orgánicas que cuestan modelar a mano (personajes, criaturas),
Hugging Face Spaces las ofrece gratis sin cuenta (van por cola):

- **TRELLIS** (Microsoft): <https://huggingface.co/spaces/Microsoft/TRELLIS>
- **Hunyuan3D-2** (Tencent): <https://huggingface.co/spaces/tencent/Hunyuan3D-2>
- **TripoSR**: <https://huggingface.co/spaces/stabilityai/TripoSR>
- **SF3D**: <https://huggingface.co/spaces/stabilityai/stable-fast-3d>
  (⚠️ su modelo puede pedir login: si pide cuenta, se salta).

Proceso: subir imagen de referencia → descargar GLB → importar en Blender →
retocar materiales/topología → exportar. Si una demo pide registro, se
descarta y se usa el siguiente enlace.

## 4. Lo que SÍ cuesta dinero (no usar sin preguntar)

En el addon de Blender MCP: `generate_3d`, `generate_image`,
`generate_video`, `generate_gaussian_world` y `render_cloud` (Hyper3D,
Tripo, Meshy...) **cuentan créditos o dinero**. Todo el flujo de arriba los
evita.

## 5. Prueba piloto realizada

- **`public/modelos/carro-prueba.glb`** — carro de carreras cartoon,
  29 piezas, ~150 KB, escala real (4,27 m): carrocería con biseles, cabina
  de cristal, techo, 4 ruedas con llantas y hubs, alerón, faros con
  emisión, splitter, faldones, toma de aire y franjas blancas.
- **Materiales:** pintura roja con clearcoat, goma, cromo, cristal tintado,
  emisiones blanca/roja — todos PBR con Principled BSDF.
- **En la escena:** colección `Carro_Prueba` a la derecha de Tavi (x = 6),
  con `SueloPrueba`, `SolPrueba` y `RellenoPrueba` (previsualización, **no**
  se exportan).
