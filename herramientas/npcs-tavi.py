"""Genera los 4 NPCs del mercado a partir de Tavi (P4, reparto D034).

Petición de Juan (2026-12-30, #181): «los NPCs no tienen cara; usa a
Tavi de molde, ponles cara, que se muevan de forma aleatoria... y mira si
puedes poner un sombrero o pelo». Aquí se resuelve lo visual: cada NPC es
una copia de `tavi.glb` (misma cara, mismo rig, mismas 8 animaciones)
con la ropa y el pelo recoloreados, y dos de ellos llevan además un
sombrero malla propia enganchado al hueso `cabeza`.

El movimiento aleatorio es cosa del juego (`src/mapa/paseo.ts`), no de
este guion: aquí solo sale el GLB con sus clips para que el cargador los
reproduzca.

Por qué recolorear materiales y no pintar una textura: los materiales de
Tavi NO llevan imagen (medido 2026-12-30: baseColor enlazado a nada), así
que cambiar el color del nodo se ve a la primera. El pelo se recolorea
con un material COPIA en la cabeza y la trenza (no el original): el pelo
original también se usa en las botas y no queremos botas pelirrojas.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/npcs-tavi.py

Salida (sobrescribe los que ya hay, misma ruta que usa `modelos.ts`):

    public/modelos/npc-1.glb ... npc-4.glb  (rig + 8 animaciones cada uno)
"""

import os

import bpy
from mathutils import Vector

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RUTA_TAVI = os.path.join(RAIZ, "public", "modelos", "tavi.glb")
CARPETA_SALIDA = os.path.join(RAIZ, "public", "modelos")

# Las ocho acciones que el juego busca por nombre (mismo contrato que
# tavi.glb, ver personaje_glb.py).
ESPERADAS = (
    "reposo", "caminar", "correr", "saltar",
    "caer", "aterrizar", "interactuar", "victoria",
)

# Un NPC por variante: ropa, pelo y sombrero. `sombrero` es el color de
# la malla del sombrero o None para llevar solo el pelo recoloreado.
VARIANTES = (
    {
        "archivo": "npc-1.glb",
        "ropa": (0.45, 0.08, 0.06, 1.0),   # camiseta roja
        "pelo": (0.05, 0.04, 0.04, 1.0),   # pelo negro
        "sombrero": (0.85, 0.70, 0.35, 1.0),  # ala ancha de paja
    },
    {
        "archivo": "npc-2.glb",
        "ropa": (0.10, 0.20, 0.55, 1.0),   # camiseta azul
        "pelo": (0.45, 0.15, 0.05, 1.0),   # pelirrojo
        "sombrero": None,
    },
    {
        "archivo": "npc-3.glb",
        "ropa": (0.70, 0.35, 0.08, 1.0),   # camiseta naranja
        "pelo": (0.75, 0.60, 0.30, 1.0),   # rubio
        "sombrero": (0.15, 0.25, 0.45, 1.0),  # boina azul
    },
    {
        "archivo": "npc-4.glb",
        "ropa": (0.35, 0.12, 0.50, 1.0),   # camiseta morada
        "pelo": (0.75, 0.75, 0.72, 1.0),   # canoso
        "sombrero": None,
    },
)

MALLA_CABEZA = "Tavi_Cabeza"
MALLA_TRENZA = "Tavi_Trenza"
ARMADURA = "tavi_rig"
HUESO_CABEZA = "cabeza"

# El importador glTF de Blender inventa una icosfera de radio 1 (la
# "forma" con la que dibuja los huesos en la vista 3D) y la guarda en
# esta colección oculta al importar cualquier modelo con armadura. No
# está en el archivo GLB (three.js nunca la ve), pero aquí contamina la
# medición de la comprobación: sin quitarla, el NPC mide 2,82 m con los
# pies en z=-1,000 y el guion aborta.
COLECCION_FORMA_HUESOS = "glTF_not_exported"


def limpiar_escena() -> None:
    """Vacía la escena a mano (read_factory_settings deja el Cube)."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.armatures,
        bpy.data.actions,
        bpy.data.images,
        bpy.data.cameras,
        bpy.data.lights,
    ):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)


def quitar_forma_huesos() -> None:
    """Borra la icosfera que el importador glTF crea para dibujar huesos.

    Ver COLECCION_FORMA_HUESOS: vive en una colección oculta, pero en
    `bpy.data.objects` está, y `comprobar()` calcula la altura con TODOS
    los objetos de la escena.
    """
    coleccion = bpy.data.collections.get(COLECCION_FORMA_HUESOS)
    if coleccion is None:
        return
    for objeto in list(coleccion.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    bpy.data.collections.remove(coleccion)


def material_con_prefijo(prefijo: str) -> bpy.types.Material:
    for material in bpy.data.materials:
        if material.name.startswith(prefijo):
            return material
    raise RuntimeError(f"No se encontró el material {prefijo}")


def colorear(material: bpy.types.Material, rgba) -> None:
    """Pinta el baseColor (nodos) y el diffuse_color (por si acaso)."""
    material.diffuse_color = rgba
    if material.use_nodes and material.node_tree:
        for nodo in material.node_tree.nodes:
            if nodo.type == "BSDF_PRINCIPLED":
                nodo.inputs["Base Color"].default_value = rgba


def recolorear_ropa(rgba) -> None:
    colorear(material_con_prefijo("Isabela_Verde"), rgba)


def recolorear_pelo(rgba, indice: int) -> None:
    """Cambia el pelo SOLO en cabeza y trenza.

    El material `Isabela_Pelo` original también lo usan las botas: si se
    recolorea el material entero, las botas cambian de color también.
    Por eso se hace una copia por NPC y se cambia el slot de esas dos
    mallas.
    """
    base = material_con_prefijo("Isabela_Pelo")
    copia = base.copy()
    copia.name = f"pelo-npc-{indice}"
    colorear(copia, rgba)
    for nombre in (MALLA_CABEZA, MALLA_TRENZA):
        malla = bpy.data.objects.get(nombre)
        if malla is None:
            continue
        for hueco in malla.material_slots:
            if hueco.material is not None and hueco.material.name.startswith(
                "Isabela_Pelo"
            ):
                hueco.material = copia


def centro_de_cabeza() -> tuple:
    """Centro en planta (X, Y) y techo (Z) de la cabeza en el reposo.

    La cabeza NO está en el eje del mundo: mide (0, −0,319, 1,394), así
    que colocar el sombrero en (0, 0, …) lo dejaba en la NUCA (error de
    Juan, 2026-12-31). Por eso se usan las 3 coordenadas del bbox.
    """
    cabeza = bpy.data.objects[MALLA_CABEZA]
    cabeza.update_tag()
    puntos = [
        cabeza.matrix_world @ Vector(rincón)
        for rincón in cabeza.bound_box
    ]
    xs = [punto.x for punto in puntos]
    ys = [punto.y for punto in puntos]
    zs = [punto.z for punto in puntos]
    return (
        (min(xs) + max(xs)) / 2,
        (min(ys) + max(ys)) / 2,
        max(zs),
    )


def ancho_de_cabeza() -> float:
    """Radio aproximado de la cabeza (mitad del ancho en X)."""
    cabeza = bpy.data.objects[MALLA_CABEZA]
    puntos = [
        cabeza.matrix_world @ Vector(rincón)
        for rincón in cabeza.bound_box
    ]
    xs = [punto.x for punto in puntos]
    return (max(xs) - min(xs)) / 2


def poner_sombrero(color, indice: int) -> None:
    """Añade ala + copa sobre la cabeza y la engancha al hueso `cabeza`.

    Se monta como objeto hijo del HUESO (no de la malla): así el
    exportador de glTF lo mete como nodo del esqueleto y el sombrero
    sigue a la cabeza en las 8 animaciones sin necesidad de pesarlo a
    mano.
    """
    cx, cy, tope = centro_de_cabeza()
    radio = ancho_de_cabeza()

    bpy.ops.mesh.primitive_cylinder_add(
        radius=radio * 1.35,
        depth=0.02,
        location=(cx, cy, tope - 0.015),
    )
    ala = bpy.context.object
    ala.name = f"sombrero-ala-{indice}"

    bpy.ops.mesh.primitive_cylinder_add(
        radius=radio * 0.8,
        depth=0.13,
        location=(cx, cy, tope + 0.05),
    )
    copa = bpy.context.object
    copa.name = f"sombrero-copa-{indice}"

    bpy.ops.object.select_all(action="DESELECT")
    ala.select_set(True)
    copa.select_set(True)
    bpy.context.view_layer.objects.active = ala
    bpy.ops.object.join()
    sombrero = bpy.context.object
    sombrero.name = f"sombrero-{indice}"

    material = bpy.data.materials.new(f"sombrero-{indice}")
    material.diffuse_color = color
    sombrero.data.materials.append(material)

    # Al hueso `cabeza` conservando la posición en el mundo: Blender
    # recalcula la matriz local a partir de la que le dejamos.
    rig = bpy.data.objects[ARMADURA]
    matriz = sombrero.matrix_world.copy()
    sombrero.parent = rig
    sombrero.parent_type = "BONE"
    sombrero.parent_bone = HUESO_CABEZA
    bpy.context.view_layer.update()
    sombrero.matrix_world = matriz


def exportar(ruta: str) -> None:
    """Guarda mallas + esqueleto (y el sombrero) como GLB con clips."""
    bpy.ops.object.select_all(action="DESELECT")
    for objeto in bpy.data.objects:
        if objeto.type in ("MESH", "ARMATURE"):
            objeto.select_set(True)
    rig = bpy.data.objects[ARMADURA]
    bpy.context.view_layer.objects.active = rig
    bpy.ops.export_scene.gltf(
        filepath=ruta,
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_cameras=False,
        export_lights=False,
    )
    print(f"[npcs-tavi] Exportado {ruta}")


def comprobar(ruta: str, con_sombrero: bool) -> None:
    """Reimporta el GLB y exige clips y altura de personaje.

    El número de animaciones depende de cómo el exportador agrupe las
    acciones: si algo cambia, este guion avisa en la consola en vez de
    dejar un NPC mudo o gigante en el juego.
    """
    limpiar_escena()
    bpy.ops.import_scene.gltf(filepath=ruta)
    quitar_forma_huesos()

    animaciones = sorted({accion.name for accion in bpy.data.actions})
    faltan = [nombre for nombre in ESPERADAS if nombre not in animaciones]
    if faltan:
        raise RuntimeError(
            f"{os.path.basename(ruta)} no trae las animaciones {faltan}; "
            f"solo {animaciones}"
        )

    mallas = [o for o in bpy.data.objects if o.type == "MESH"]
    puntos = [
        malla.matrix_world @ vertice.co
        for malla in mallas
        for vertice in malla.data.vertices
    ]
    zs = [punto.z for punto in puntos]
    altura, base = max(zs) - min(zs), min(zs)
    if abs(base) > 0.05:
        print(f"[npcs-tavi] AVISO {ruta}: pies en z={base:.3f} m")
    if not 1.5 <= altura <= 1.9:
        raise RuntimeError(
            f"{os.path.basename(ruta)} mide {altura:.2f} m, no 1,5-1,9 m"
        )

    tiene_sombrero = any("sombrero" in malla.name for malla in mallas)
    if tiene_sombrero != con_sombrero:
        raise RuntimeError(
            f"{os.path.basename(ruta)}: sombrero={tiene_sombrero}, "
            f"se esperaba {con_sombrero}"
        )

    print(
        f"[npcs-tavi] OK {os.path.basename(ruta)}: "
        f"{len(animaciones)} animaciones, {altura:.2f} m, "
        f"sombrero={tiene_sombrero}"
    )


def main() -> None:
    if not os.path.exists(RUTA_TAVI):
        raise RuntimeError(f"Falta {RUTA_TAVI}; ejecuta personaje_glb.py")

    for indice, variante in enumerate(VARIANTES, start=1):
        limpiar_escena()
        bpy.ops.import_scene.gltf(filepath=RUTA_TAVI)
        quitar_forma_huesos()

        recolorear_ropa(variante["ropa"])
        recolorear_pelo(variante["pelo"], indice)
        sombrero = variante["sombrero"]
        if sombrero is not None:
            poner_sombrero(sombrero, indice)

        ruta = os.path.join(CARPETA_SALIDA, variante["archivo"])
        exportar(ruta)
        comprobar(ruta, con_sombrero=sombrero is not None)

    print("[npcs-tavi] Hecho: 4 NPCs con cara, pelo y sombrero.")


if __name__ == "__main__":
    main()
