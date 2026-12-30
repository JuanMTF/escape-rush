# Mide la caja envolvente (world) de los GLB de decoración, en Blender
# por consola. Uso: blender --background --factory-startup --python
# herramientas\_medir-glb.py
import bpy
import mathutils

RAIZ = r"C:\Manuales\Programar\Grado Superior\Semipresencial DAM\Programacion\Opencode pruebas\3D Juego\public\modelos"
FICHEROS = ["puestos.glb", "npc-1.glb", "npc-2.glb", "npc-3.glb", "npc-4.glb"]

for nombre in FICHEROS:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=RAIZ + "\\" + nombre)
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for obj in bpy.context.scene.objects:
        if obj.type != "MESH":
            continue
        for corner in obj.bound_box:
            w = obj.matrix_world @ mathutils.Vector(corner)
            for i in range(3):
                mins[i] = min(mins[i], w[i])
                maxs[i] = max(maxs[i], w[i])
    size = [maxs[i] - mins[i] for i in range(3)]
    print(
        "MEDIDA %s: min=(%.3f, %.3f, %.3f) max=(%.3f, %.3f, %.3f) "
        "tam=(%.3f, %.3f, %.3f) centro=(%.3f, %.3f, %.3f)"
        % (
            nombre,
            mins[0], mins[1], mins[2],
            maxs[0], maxs[1], maxs[2],
            size[0], size[1], size[2],
            (mins[0] + maxs[0]) / 2, (mins[1] + maxs[1]) / 2, (mins[2] + maxs[2]) / 2,
        )
    )
