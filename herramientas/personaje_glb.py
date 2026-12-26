"""Exporta Tavi a public/modelos/tavi.glb: malla, esqueleto y animaciones.

Reutiliza `personaje_rig.construir_rig()` (la misma malla con textura y
contorno, los mismos 20 huesos y las mismas ocho animaciones que salieron
aprobadas en las fotos de posas): aquí no se modela nada nuevo, solo se
empaqueta en un GLB para el juego.

Al terminar REIMPORTA el GLB y comprueba lo que al juego le va a importar:
que traiga las ocho animaciones y que la medida de los pies a la cabeza
sea la esperada. El juego además escala hasta CONFIG.alturaJugador (1,70 m)
por si el modelo crece o encoge al modelar.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/personaje_glb.py

Salida:

    public/modelos/tavi.glb   (textura embebida, 8 animaciones)
"""

import os
import sys

import bpy

sys.path.insert(0, os.path.join(os.getcwd(), "herramientas"))
import personaje_rig as rig

RUTA_SALIDA = os.path.join(os.getcwd(), "public", "modelos", "tavi.glb")

# Las ocho acciones que el juego va a buscar por nombre en gltf.animations.
ESPERADAS = (
    "reposo", "caminar", "correr", "saltar",
    "caer", "aterrizar", "interactuar", "victoria",
)


def limpiar_escena() -> None:
    """Vacía la escena para que el GLB solo lleve a Tavi."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (
        bpy.data.meshes,
        bpy.data.materials,
        bpy.data.armatures,
        bpy.data.actions,
        bpy.data.images,
    ):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)


def exportar() -> None:
    """Guarda la selección (malla + esqueleto) como GLB con animaciones."""
    bpy.ops.export_scene.gltf(
        filepath=RUTA_SALIDA,
        export_format="GLB",
        use_selection=True,
        export_animations=True,
        export_cameras=False,
        export_lights=False,
    )
    print(f"[personaje-glb] Exportado {RUTA_SALIDA}")


def comprobar() -> None:
    """Reimporta el GLB recién escrito y cuenta lo que trae dentro.

    Se hace aquí mismo (y no a ojo) porque el número de animaciones
    depende de cómo el exportador agrupe las acciones de Blender: si un
    Blender cambia el comportamiento, este guion avisa en la consola en
    vez de dejar un GLB mudo en el juego.

    La escena se vacía A MANO (y no con read_factory_settings): en
    Blender 5.1 ese operador volvió a dejar el Cube de arranque y la
    medición salió de una caja de 2 m (comprobado el 25-12).
    """
    limpiar_escena()
    bpy.ops.import_scene.gltf(filepath=RUTA_SALIDA)

    animaciones = sorted({accion.name for accion in bpy.data.actions})
    faltan = [nombre for nombre in ESPERADAS if nombre not in animaciones]
    if faltan:
        raise RuntimeError(
            f"El GLB no trae las animaciones {faltan}; solo {animaciones}"
        )

    # La malla de Tavi es la que cuelga del esqueleto (en un GLB con
    # más piezas habría que elegir a mano; aquí solo hay una).
    mallas = [
        objeto
        for objeto in bpy.data.objects
        if objeto.type == "MESH" and objeto.parent is not None
    ]
    if not mallas:
        raise RuntimeError("El GLB reimportado no contiene ninguna malla")
    malla = mallas[0]

    # Vértices en pose de descanso (los que exporta glTF): el bounding
    # box evaluado del skin puede venir desactualizado y medir distinto.
    puntos = [malla.matrix_world @ v.co for v in malla.data.vertices]
    zs = [punto.z for punto in puntos]
    altura, base = max(zs) - min(zs), min(zs)

    print(f"[personaje-glb] Animaciones ({len(animaciones)}): {', '.join(animaciones)}")
    print(f"[personaje-glb] Altura {altura:.3f} m, pies en z={base:.3f} m")
    if abs(base) > 0.05:
        print("[personaje-glb] AVISO: los pies se alejan de z=0 (el juego lo compensa)")
    if not 1.5 <= altura <= 1.9:
        print("[personaje-glb] AVISO: la altura se sale de 1,5-1,9 m (¿escala olvidada?)")


def main() -> None:
    os.makedirs(os.path.dirname(RUTA_SALIDA), exist_ok=True)
    limpiar_escena()
    malla, armadura = rig.construir_rig()
    triangulos = rig.texto.contar_triangulos(malla)
    print(f"[personaje-glb] {triangulos} triángulos, {len(rig.HUESOS)} huesos")

    bpy.ops.object.select_all(action="DESELECT")
    malla.select_set(True)
    armadura.select_set(True)
    bpy.context.view_layer.objects.active = armadura

    exportar()
    comprobar()
    print("[personaje-glb] Hecho.")


if __name__ == "__main__":
    main()
