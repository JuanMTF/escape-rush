# Vuelca nombres y posiciones de las piezas de puestos.glb para saber
# qué cara es la trasera (la plana, la que va contra el muro).
import bpy

RAIZ = r"C:\Manuales\Programar\Grado Superior\Semipresencial DAM\Programacion\Opencode pruebas\3D Juego\public\modelos"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=RAIZ + "\\puestos.glb")

print("=== PIEZAS ===")
for obj in sorted(bpy.context.scene.objects, key=lambda o: o.name):
    if obj.type != "MESH":
        continue
    loc = obj.matrix_world.translation
    # caja envolvente de la pieza en coordenadas de mundo
    mins = [1e9, 1e9, 1e9]
    maxs = [-1e9, -1e9, -1e9]
    for corner in obj.bound_box:
        w = obj.matrix_world @ __import__("mathutils").Vector(corner)
        for i in range(3):
            mins[i] = min(mins[i], w[i])
            maxs[i] = max(maxs[i], w[i])
    print(
        "PIEZA %-22s loc=(%6.2f,%6.2f,%6.2f)  X[%6.2f,%6.2f] Y(fondo)[%6.2f,%6.2f] Z(alto)[%6.2f,%6.2f]"
        % (obj.name, loc.x, loc.y, loc.z, mins[0], maxs[0], mins[1], maxs[1], mins[2], maxs[2])
    )
