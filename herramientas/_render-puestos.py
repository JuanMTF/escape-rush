# Renderiza puestos.glb desde delante (-Y), atrás (+Y) y de lado para ver
# qué cara es la plana (la que va contra el muro). Cycles: sin GPU, EEVEE
# sale en blanco (lección de opencode-trabajo, 27-12).
import bpy
import math
import mathutils

RAIZ = r"C:\Manuales\Programar\Grado Superior\Semipresencial DAM\Programacion\Opencode pruebas\3D Juego"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=RAIZ + r"\public\modelos\puestos.glb")

bpy.ops.object.light_add(type='SUN', location=(4, -6, 8))
bpy.context.object.data.energy = 3
bpy.context.object.rotation_euler = (math.radians(50), 0, math.radians(30))

escena = bpy.context.scene
escena.render.engine = 'CYCLES'
escena.cycles.samples = 32
escena.render.resolution_x = 640
escena.render.resolution_y = 480

def camara(nombre, pos, dest):
    bpy.ops.object.camera_add(location=pos)
    cam = bpy.context.object
    cam.name = nombre
    direccion = mathutils.Vector(
        (dest[0] - pos[0], dest[1] - pos[1], dest[2] - pos[2])
    )
    cam.rotation_euler = direccion.to_track_quat('-Z', 'Y').to_euler()
    escena.camera = cam
    escena.render.filepath = RAIZ + r"\capturas\_puestos-" + nombre + ".png"
    bpy.ops.render.render(write_still=True)
    print("RENDER OK: " + nombre)

camara("delante", (0, -5, 2.5), (0, 0, 1.1))
camara("detras", (0, 5, 2.5), (0, 0, 1.1))
camara("lado", (5, 0, 2.5), (0, 0, 1.1))
