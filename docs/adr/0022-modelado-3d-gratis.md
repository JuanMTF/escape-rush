# ADR-0022 · Modelado 3D gratis con el agente, sin API de pago

- **Fecha:** 2026-12-26
- **Estado:** Aprobada (D032)

## Contexto

El usuario pidió un proceso para que el agente **diseñe elementos 3D**
(mesas, carros, puertas, personajes...) "de forma pro" **sin pagar**, y
explícitamente **sin registro ni aplicaciones con API key** "porque luego
cobran". Enlazó el manual de Hyper3D (<https://docs.hyper3d.ai/en>).

Investigación comprobada (fechas y precios mirados en la web, no supuestos):

- **Hyper3D Rodin**: es una API en la nube que exige cuenta + API key. Su
  plan Free solo da "vistas previas de algunos modelos" y 10 assets
  privados; el **API access está solo en el plan Business (96-120 $/mes)**.
  No cumple el requisito del usuario. (En el addon, `hyper3d` está
  activado, pero cada `generate_3d` cuesta créditos.)
- **IA local open source** (TRELLIS MIT de Microsoft, Hunyuan3D-2 de
  Tencent, TripoSR MIT, SF3D de Stability): gratis y sin registro, pero
  todos necesitan **GPU NVIDIA con CUDA de 6-16 GB VRAM**. El equipo tiene
  una **AMD Radeon Vega 8 (iGPU, sin CUDA)** → descartados por hardware.
  Además SF3D está tras login de Hugging Face (registro).
- **Demos web en Hugging Face Spaces** (TRELLIS, Hunyuan3D-2, TripoSF):
  se usan **sin registro**, gratis, pero van por cola.
- **Blender MCP ya está montado** (D031/ADR-0021) y el pipeline de Tavi ya
  es "modelado por guion" (D030): el proyecto ya tiene el camino gratis.

## Decisión

Flujo de modelado 3D **sin pago ni API key**, con tres niveles:

1. **Método principal: el agente + Blender MCP.** El agente modela con
   `execute_blender_code` (geometría + biseles + sombreado suave), aplica
   **materiales PBR** con Principled BSDF, verifica con
   `look(shading="rendered")` **mirando la imagen de verdad** e itera, y
   exporta **GLB** a `public/modelos/` centrando el elemento a origen solo
   durante la exportación (con `export_apply=True` para llevar los biseles
   aplicados).
2. **Complemento, bibliotecas CC0**: encender las bibliotecas del addon
   (Poly Haven, Poly Pizza, Sketchfab; hoy *off*) y descargar de Kenney y
   Quaternius (CC0) para assets ya hechos.
3. **Complemento, demos Hugging Face sin registro** para formas orgánicas:
   los 4 enlaces de `docs/modelado-3d.md`; si una demo pide cuenta, se
   descarta y se usa la siguiente.

**Herramientas que cuestan dinero: no se usan sin preguntar** —
`generate_3d`, `generate_image`, `generate_video`, `generate_gaussian_world`
y `render_cloud` (Hyper3D/Tripo/Meshy/RenderBoy).

La guía completa (pasos, trucos aprendidos y enlaces) vive en
**`docs/modelado-3d.md`**. Prueba piloto: `public/modelos/carro-prueba.glb`
(carro de carreras, 29 piezas, materiales PBR, ~150 KB).

## Consecuencias

- **Sin costes, sin registro y sin dependencias nuevas**: solo lo ya
  instalado (Blender 5.1.2 + addon MCP, D031).
- **Requisito:** Blender 5.1 abierto; si está cerrado, avisar de abrirlo
  (mismo criterio que ADR-0021).
- **Bibliotecas CC0 apagadas**: alguien debe activarlas en Preferencias →
  Complementos → Blender MCP (una vez) antes de poder `search_assets`.
- Las **demos HF** dependen de terceros: pueden cambiar, poner cola o pedir
  login; si pasa, se usa el siguiente enlace o el método principal.
- La **IA local queda descartada por hardware** (AMD sin CUDA); si algún día
  hay GPU NVIDIA, se reevalúa TRELLIS/Hunyuan3D.
- **Consistencia de estilo**: al modelar todo por código seguimos el mismo
  camino que Tavi (D030) — reproducible y con posibilidad de iterar.
- El `hyper3d` activado en el addon **no debe usarse** en este flujo por su
  coste; si el usuario lo pide explícitamente, se avisa del precio antes.
