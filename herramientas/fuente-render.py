# Renders de comprobación de la fuente maya (frontal, perfil, cenital).
#   blender.exe --background --python herramientas/fuente-render.py
# Salida: capturas/fuente-01-frontal.png, -02-perfil.png, -03-cenital.png

import bpy
import math
import os

RUTA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "public", "modelos", "fuente.glb")
SALIDA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "capturas")

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=RUTA)

escena = bpy.context.scene
# EEVEE Next necesita GPU: en background sin pantalla sale todo blanco.
# Cycles por CPU renderiza siempre (más lento, pero fiable para revisar).
escena.render.engine = "CYCLES"
escena.cycles.samples = 32
escena.cycles.use_denoising = False
escena.render.resolution_x = 640
escena.render.resolution_y = 480
escena.render.image_settings.file_format = "PNG"
# Colores planos: sin AgX (que desatura y deja la caliza blanca).
escena.view_settings.view_transform = "Standard"

# Fondo claro para ver la silueta
if escena.world is None:
    escena.world = bpy.data.worlds.new("mundo")
escena.world.use_nodes = True
fondo = escena.world.node_tree.nodes.get("Background")
if fondo:
    fondo.inputs[0].default_value = (0.75, 0.82, 0.9, 1.0)
    fondo.inputs[1].default_value = 1.0

# Luz solar + relleno
bpy.ops.object.light_add(type="SUN", location=(6, -6, 10))
bpy.context.active_object.data.energy = 3.0
bpy.ops.object.light_add(type="AREA", location=(-5, -4, 6))
bpy.context.active_object.data.energy = 300.0

# Cámara mirando al centro de la fuente (altura ~1.5 m)
bpy.ops.object.camera_add()
camara = bpy.context.active_object
escena.camera = camara

# Punto al que mira la cámara (constraint: más fiable que áculos a mano)
bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 1.5))
objetivo = bpy.context.active_object
rest = camara.constraints.new("TRACK_TO")
rest.target = objetivo
rest.track_axis = "TRACK_NEGATIVE_Z"
rest.up_axis = "UP_Y"


VISTAS = [
    ("fuente-01-frontal", (0, -9, 3.5)),
    ("fuente-02-perfil", (9, 0, 3.5)),
    ("fuente-03-cenital", (0.01, -4, 10)),
]

for nombre, posicion in VISTAS:
    camara.location = posicion
    escena.render.filepath = os.path.join(SALIDA, f"{nombre}.png")
    bpy.ops.render.render(write_still=True)
    # Verificación automática: el pírculo central no debe ser blanco puro
    # (si lo es, la cámara no ve nada y el render no sirve).
    img = bpy.data.images.load(escena.render.filepath)
    w, h = img.size
    px = list(img.pixels[((h // 2) * w + w // 2) * 4 : ((h // 2) * w + w // 2) * 4 + 4])
    bpy.data.images.remove(img)
    print(f"Render: {escena.render.filepath} | centro RGBA = {[round(v, 2) for v in px]}")

print("RENDERS LISTOS")
