# Guion de Blender 4.5 para la FUENTE ESTILO MAYA (P2 del reparto D034).
#
# Uso (CLI, sin interfaz, sin addon):
#   blender.exe --background --python herramientas/fuente-maya.py
#
# Forma (petición de Juan, 2026-12-27: "como la harían los mayas" y
# 2026-12-29: "que se pueda subir y no sea una caja"):
#   1. Base escalonada tipo pirámide maya: **6 escalones de 0,275 m**
#      (antes eran 3 plataformas de 0,55: demasiado altas para subirlas —
#      el autostep del jugador es `CONFIG.saltoAutomatico` = 0,3 m).
#      Sin grecas: en la primera versión los filetes quedaban coplanos
#      con las plataformas y salían manchas negras (z-fighting).
#   2. Círculo superior (losa redonda) = el borde del tazón.
#   3. Tazón circular con agua turquesa (cenote): borde de 0,30 m y
#      agua a 0,27 m — así el jugador TREPA al agua (paso de 0,27 ≤ 0,3)
#      sin quedar flotando sobre un suelo invisible ni clavarse en el
#      borde (solo 3 cm de rebaje).
#   4. Columna central con tazón pequeño arriba (el manantial) y agua.
# Todo se exporta como UN GLB a public/modelos/fuente.glb.
#
# OJO: la altura total tiene que seguir siendo 3,79 m: es la que usa
# `nivel-1.ts` (`tamaño.y`) y el cargador escala el modelo hasta ella.
#
# Materiales: piedra caliza (beige) y agua turquesa, sin texturas (el
# estilo del juego es colores planos, ver ADR de blockout).

import bpy
import os

# ── Limpieza: escena nueva y vacía ──────────────────────────────────────
bpy.ops.wm.read_factory_settings(use_empty=True)

RUTA_SALIDA = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public",
    "modelos",
    "fuente.glb",
)

# ── Medidas (en metros; los mismos números los usa `nivel-1.ts`) ───────
ESCALON_ALTO = 0.275  # 6 × 0,275 = 1,65 m de pirámide
# Ensanchados el 2026-12-30 (petición de Juan #165: «amplía los
# escalones y que quede genial»): la diferencia entre escalones es la
# huella y ahora mide (8,1−7,4)/2 = 0,35 m, holgada para pisarla.
ANCHOS = [8.1, 7.4, 6.7, 6.0, 5.3, 4.6]
NIVEL = ESCALON_ALTO * len(ANCHOS)  # 1,65: altura de la pirámide
ALTO_LOSA = 0.25  # 1,65 → 1,90
ALTO_TAZON = 0.30  # 1,90 → 2,20 (borde)
ALTO_AGUA = 0.27  # 1,90 → 2,17 (superficie donde se pisa)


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


def caja(
    nombre: str,
    ancho: float,
    fondo: float,
    alto: float,
    x: float,
    y: float,
    z: float,
    mat,
):
    """Caja centrada en (x, y) con la BASE en z (más fácil de apilar)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + alto / 2))
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = (ancho, fondo, alto)
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(mat)
    piezas.append(obj)
    return obj


def cilindro(
    nombre: str,
    radio: float,
    alto: float,
    x: float,
    y: float,
    z: float,
    mat,
    vertices: int = 48,
):
    """Cilindro con la BASE en z."""
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices, radius=radio, depth=alto, location=(x, y, z + alto / 2)
    )
    obj = bpy.context.active_object
    obj.name = nombre
    obj.data.materials.append(mat)
    piezas.append(obj)
    return obj


def aro(
    nombre: str,
    radioFuerza: float,
    radioHueco: float,
    alto: float,
    z: float,
    mat,
):
    """Cilindro con un hueco cylindrical dentro (un aro, no un pilón).

    Sin el hueco el agua quedaría enterrada dentro de un cilindro
    sólido y no se vería (así salió en el primer intento).
    """
    pieza = cilindro(nombre, radioFuerza, alto, 0, 0, z, mat, vertices=64)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=64, radius=radioHueco, depth=alto + 0.2, location=(0, 0, z + alto / 2)
    )
    cortador = bpy.context.active_object
    mod = pieza.modifiers.new("hueco", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cortador
    bpy.context.view_layer.objects.active = pieza
    bpy.ops.object.modifier_apply(modifier="hueco")
    bpy.data.objects.remove(cortador, do_unlink=True)
    return pieza


# ── 1. Pirámide escalonada (6 escalones subibles) ──────────────────────
for i, ancho in enumerate(ANCHOS):
    caja(
        f"escalón-{i + 1}",
        ancho,
        ancho,
        ESCALON_ALTO,
        0,
        0,
        i * ESCALON_ALTO,
        caliza if i % 2 == 0 else calizaOscura,
    )

# ── 2. Losa redonda superior (borde del tazón) ─────────────────────────
# Radio 1,95 (Ø 3,9): el tazón (Ø 3,2) deja un anillo de 0,35 m para
# apoyar los pies, igual que la huella de un escalón.
cilindro("losa-circular", 1.95, ALTO_LOSA, 0, 0, NIVEL, caliza, vertices=64)

# ── 3. Tazón del cenote (aro) + agua pisable ───────────────────────────
Z_TAZON = NIVEL + ALTO_LOSA  # 1,90: base del tazón
aro("tazón-borde", 1.60, 1.25, ALTO_TAZON, Z_TAZON, caliza)
cilindro("tazón-agua", 1.25, ALTO_AGUA, 0, 0, Z_TAZON, agua, vertices=64)

# ── 4. Columna central del manantial ───────────────────────────────────
Z_AGUA = Z_TAZON + ALTO_AGUA  # 2,17: la columna nace del agua
cilindro("columna", 0.35, 1.10, 0, 0, Z_AGUA, calizaOscura, vertices=32)
Z_BASE_MANA = Z_AGUA + 1.10  # 3,27
caja("manantial-base", 1.0, 1.0, 0.22, 0, 0, Z_BASE_MANA, caliza)
Z_TAZON_MANA = Z_BASE_MANA + 0.22  # 3,49
aro("manantial-tazón", 0.55, 0.42, 0.30, Z_TAZON_MANA, caliza)
cilindro("manantial-agua", 0.42, 0.12, 0, 0, Z_TAZON_MANA, agua, vertices=48)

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
print(f"Altura total: {Z_TAZON_MANA + 0.30:.2f} m (debe ser 3,79)")
