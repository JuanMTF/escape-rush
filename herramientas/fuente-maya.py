# Guion de Blender 4.5 para la FUENTE ESTILO MAYA (P2 del reparto D034).
#
# Uso (CLI, sin interfaz, sin addon):
#   blender.exe --background --python herramientas/fuente-maya.py
#
# Forma (petición de Juan, 2026-12-27: "como la harían los mayas"):
#   1. Base escalonada tipo pirámide maya: 3 plataformas cuadradas
#      decrecientes (estilo templo de Chichén Itzá, sin escalera central
#      para no estorbar al jugador).
#   2. Círculo superior (losa redonda) = el borde del tazón.
#   3. Tazón circular con agua turquesa (cenote maya).
#   4. Columna central con tazón pequeño arriba (el manantial) y agua.
# Todo se exporta como UN GLB a public/modelos/fuente.glb.
#
# Materiales: piedra caliza (beige) y agua turquesa, sin texturas (el
# estilo del juego es colores planos, ver ADR de blockout).

import bpy
import math
import os

# ── Limpieza: escena nueva y vacía ──────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene

RUTA_SALIDA = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "modelos",
    "fuente.glb",
)


def material(nombre: str, rgb: tuple[float, float, float], rugosidad: float):
    """Material simple sin textura (estilo cartón/plano del juego)."""
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = rugosidad
    return mat


caliza = material("caliza", (0.78, 0.72, 0.58), 0.9)  # piedra maya
calizaOscura = material("caliza-oscura", (0.62, 0.56, 0.42), 0.9)
agua = material("agua-cenote", (0.10, 0.55, 0.55), 0.15)  # turquesa
agua.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0.0

piezas = []


def caja(nombre: str, ancho: float, fondo: float, alto: float, x: float, y: float, z: float, mat):
    """Caja centrada en (x, y) con la BASE en z (más fácil de apilar)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + alto / 2))
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = (ancho, fondo, alto)
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    piezas.append(obj)
    return obj


def cilindro(nombre: str, radio: float, alto: float, x: float, y: float, z: float, mat, vertices: int = 48):
    """Cilindro con la BASE en z."""
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radio, depth=alto, location=(x, y, z + alto / 2)
    )
    obj = bpy.context.active_object
    obj.name = nombre
    obj.data.materials.append(mat)
    piezas.append(obj)
    return obj


# ── 1. Base escalonada (pirámide maya de 3 plataformas) ────────────────
# Lados: 6.0 → 4.8 → 3.6 m; alto de plataformas 0.55 m.
caja("plataforma-1", 6.0, 6.0, 0.55, 0, 0, 0.00, caliza)
caja("plataforma-2", 4.8, 4.8, 0.55, 0, 0, 0.55, caliza)
caja("plataforma-3", 3.6, 3.6, 0.55, 0, 0, 1.10, calizaOscura)

# Bordes resaltados (greca maya): filete fino en cada escalón. Ojo: el
# filete sobresale 0,02 m por ARRIBA de la plataforma — si quedara a la
# misma altura, las dos caras coplánas pelean (z-fighting) y salen
# manchas negras (lo vimos en el render de 2026-12-27).
for i, lado in enumerate((6.0, 4.8, 3.6)):
    base = i * 0.55
    caja(f"greca-{i}", lado + 0.12, lado + 0.12, 0.12, 0, 0, base + 0.45, calizaOscura)

# ── 2. Losa redonda superior (borde del tazón) ─────────────────────────
NIVEL = 1.65  # altura del inicio del círculo (3 × 0.55)
cilindro("losa-circular", 1.70, 0.25, 0, 0, NIVEL, caliza, vertices=64)

# ── 3. Tazón del cenote (anillo) + agua ────────────────────────────────
# El borde es un ARO con hueco (cilindro menos otro cilindro): si no,
# el agua quedaría enterrada dentro de un cilindro sólido y no se vería.
borde_in = 1.25
borde_out = 1.60
ALTURA_TAZON = 0.45
z_tazon = NIVEL + 0.25

aro = cilindro("tazón-borde", borde_out, ALTURA_TAZON, 0, 0, z_tazon, caliza, vertices=64)
# Cortador: cilindro que se resta (más alto que el aro para un corte limpio).
bpy.ops.mesh.primitive_cylinder_add(
    vertices=64, radius=borde_in, depth=ALTURA_TAZON + 0.2, location=(0, 0, z_tazon + ALTURA_TAZON / 2)
)
cortador = bpy.context.active_object
mod = aro.modifiers.new("hueco", "BOOLEAN")
mod.operation = "DIFFERENCE"
mod.object = cortador
bpy.context.view_layer.objects.active = aro
bpy.ops.object.modifier_apply(modifier="hueco")
bpy.data.objects.remove(cortador, do_unlink=True)

# Agua: disco turquesa DENTRO del aro, más bajo que el borde.
cilindro("tazón-agua", borde_in, ALTURA_TAZON - 0.18, 0, 0, z_tazon, agua, vertices=64)

# ── 4. Columna central del manantial ───────────────────────────────────
cilindro("columna", 0.35, 1.10, 0, 0, NIVEL + 0.25 + ALTURA_TAZON - 0.18, calizaOscura, vertices=32)
# Mini-plataforma maya sobre la columna (4 lados, como las de abajo).
caja("manantial-base", 1.0, 1.0, 0.22, 0, 0, NIVEL + 0.25 + ALTURA_TAZON - 0.18 + 1.10, caliza)
# Pequeño tazón superior con agua (mismo truco del aro con hueco).
z_mana = NIVEL + 0.25 + ALTURA_TAZON - 0.18 + 1.32
mana = cilindro("manantial-tazón", 0.55, 0.30, 0, 0, z_mana, caliza, vertices=48)
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.42, depth=0.5, location=(0, 0, z_mana + 0.15))
cortador2 = bpy.context.active_object
mod2 = mana.modifiers.new("hueco", "BOOLEAN")
mod2.operation = "DIFFERENCE"
mod2.object = cortador2
bpy.context.view_layer.objects.active = mana
bpy.ops.object.modifier_apply(modifier="hueco")
bpy.data.objects.remove(cortador2, do_unlink=True)
cilindro("manantial-agua", 0.42, 0.12, 0, 0, z_mana, agua, vertices=48)

# ── Unir todo en una sola malla y exportar ─────────────────────────────
bpy.ops.object.select_all(action="DESELECT")
for obj in piezas:
    obj.select_set(True)
bpy.context.view_layer.objects.active = piezas[0]
bpy.ops.object.join()
fuente = bpy.context.active_object
fuente.name = "fuente"

# Origen en la base para colocarla fácil en el nivel.
bpy.context.scene.cursor.location = (0, 0, 0)
bpy.ops.object.origin_set(type="ORIGIN_CURSOR")

os.makedirs(os.path.dirname(RUTA_SALIDA), exist_ok=True)
print("OBJETOS ANTES DE EXPORTAR:", [o.name for o in bpy.data.objects])
bpy.ops.export_scene.gltf(
    filepath=RUTA_SALIDA,
    export_format="GLB",
    use_selection=True,
)
print(f"GLB exportado: {RUTA_SALIDA}")
