"""Genera las texturas del nivel 1 en public/texturas/.

Son PNG cuadrados y TILEABLES (se pueden repetir sin costuras), hechos con
los nodos procedurales de Blender (Brick Texture = sillares + mortero,
Noise = suciedad). Cada textura cubre `METROS` metros en el juego: el
cargador repite la imagen según el tamaño de cada caja, de modo que las
piedras miden lo mismo en el suelo de 34 m que en el de 14 m.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/texturas.py

Salida:

    public/texturas/empedrado.png    (suelos: sillares uniformes, caliza)
    public/texturas/piedra-roja.png  (pirámide: bloques rojos mayas)
    public/texturas/muro-caliza.png  (muros: grandes sillares claros)

Para cambiar el tamaño de las piedras se toca el script (es el sitio donde
está el porqué: aquí, no en el juego).
"""

import os

import bpy

ANCHO_IMAGEN = 512
RUTA_SALIDA = os.path.join(os.getcwd(), "public", "texturas")

# (nombre del fichero, metros que cubre la imagen, parámetros del ladrillo)
# brick_width / row_height tienen que dividir METROS para que el patrón dé
# la vuelta sin costura al repetir la textura.
TEXTURAS = (
    {
        "archivo": "empedrado.png",
        "metros": 4.0,
        "ancho": 0.5,
        "alto": 0.25,
        "desfase": 0.0,  # rejilla pareja: "piedras uniformes"
        "mortero": 0.02,
        "color1": (0.72, 0.69, 0.62),
        "color2": (0.63, 0.60, 0.53),
        "color_mortero": (0.45, 0.44, 0.41),
    },
    {
        "archivo": "piedra-roja.png",
        "metros": 4.0,
        # Bloques grandes y juntas marcadas: la pirámide mide 48 m y se ve
        # desde lejos; con juntas finas el mipmapping las promedia a un
        # color plano y la textura "no se nota".
        "ancho": 2.0,
        "alto": 2.0,
        "desfase": 0.5,  # aparejo corrido, como los bloques mayas
        "mortero": 0.18,
        "color1": (0.66, 0.28, 0.20),
        "color2": (0.47, 0.18, 0.13),
        "color_mortero": (0.30, 0.17, 0.14),
    },
    {
        "archivo": "muro-caliza.png",
        "metros": 4.0,
        "ancho": 2.0,
        "alto": 1.0,
        "desfase": 0.5,
        "mortero": 0.035,
        "color1": (0.77, 0.74, 0.66),
        "color2": (0.70, 0.67, 0.59),
        "color_mortero": (0.55, 0.53, 0.48),
    },
)


def limpiar_escena() -> None:
    """Vacía el fichero de escena y lo que sobra de generaciones previas."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (bpy.data.meshes, bpy.data.materials, bpy.data.cameras, bpy.data.worlds):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)


def material_ladrillo(nombre: str, datos: dict) -> bpy.types.Material:
    """Material con sillares (Brick Texture) y una capa de suciedad (Noise).

    El mapeo pasa de UV (0..1) a metros: así `ancho` y `alto` del ladrillo
    se escriben en metros y el juego solo tiene que repetir la imagen.
    """
    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    nodos = mat.node_tree.nodes
    enlaces = mat.node_tree.links
    for nodo in list(nodos):
        nodos.remove(nodo)

    salida = nodos.new("ShaderNodeOutputMaterial")
    salida.location = (700, 0)
    bsdf = nodos.new("ShaderNodeBsdfPrincipled")
    bsdf.location = (450, 0)
    bsdf.inputs["Roughness"].default_value = 0.95
    enlaces.new(bsdf.outputs["BSDF"], salida.inputs["Surface"])

    texcoord = nodos.new("ShaderNodeTexCoord")
    texcoord.location = (-700, 0)
    mapeo = nodos.new("ShaderNodeMapping")
    mapeo.location = (-500, 0)
    metros = datos["metros"]
    mapeo.inputs["Scale"].default_value = (metros, metros, metros)
    enlaces.new(texcoord.outputs["UV"], mapeo.inputs["Vector"])

    ladrillo = nodos.new("ShaderNodeTexBrick")
    ladrillo.location = (-250, 0)
    ladrillo.offset = datos["desfase"]
    ladrillo.inputs["Scale"].default_value = 1.0
    ladrillo.inputs["Mortar Size"].default_value = datos["mortero"]
    ladrillo.inputs["Mortar Smooth"].default_value = 0.1
    ladrillo.inputs["Brick Width"].default_value = datos["ancho"]
    ladrillo.inputs["Row Height"].default_value = datos["alto"]
    ladrillo.inputs["Color1"].default_value = (*datos["color1"], 1.0)
    ladrillo.inputs["Color2"].default_value = (*datos["color2"], 1.0)
    ladrillo.inputs["Mortar"].default_value = (*datos["color_mortero"], 1.0)
    enlaces.new(mapeo.outputs["Vector"], ladrillo.inputs["Vector"])

    # Suciedad a gran escala: rompe la repetición sin tapar los sillares.
    suciedad = nodos.new("ShaderNodeTexNoise")
    suciedad.location = (-250, -300)
    suciedad.inputs["Scale"].default_value = 1.5
    suciedad.inputs["Detail"].default_value = 4.0
    enlaces.new(mapeo.outputs["Vector"], suciedad.inputs["Vector"])

    # Mezcla en MULTIPLY: A*B con factor. Los índices (6, 7 y 2) son las
    # entradas/salidas RGBA del nodo Mix: los sockets "A"/"B" con nombre
    # devuelven primero los de tipo float, que están desactivados.
    mezcla = nodos.new("ShaderNodeMix")
    mezcla.data_type = "RGBA"
    mezcla.blend_type = "MULTIPLY"
    mezcla.location = (150, 0)
    mezcla.inputs[0].default_value = 0.25
    enlaces.new(ladrillo.outputs["Color"], mezcla.inputs[6])
    enlaces.new(suciedad.outputs["Color"], mezcla.inputs[7])
    enlaces.new(mezcla.outputs[2], bsdf.inputs["Base Color"])

    # Relieve: el mortero va hacia dentro (bump desde la máscara del ladrillo).
    relieve = nodos.new("ShaderNodeBump")
    relieve.location = (250, -250)
    relieve.inputs["Strength"].default_value = 0.35
    enlaces.new(ladrillo.outputs["Fac"], relieve.inputs["Height"])
    enlaces.new(relieve.outputs["Normal"], bsdf.inputs["Normal"])

    return mat


def renderizar() -> None:
    """Un plano cuadrado por textura, visto desde arriba con cámara ortográfica."""
    escena = bpy.context.scene
    escena.render.engine = "CYCLES"
    escena.cycles.device = "CPU"
    escena.cycles.samples = 32
    escena.cycles.use_denoising = True
    escena.render.resolution_x = ANCHO_IMAGEN
    escena.render.resolution_y = ANCHO_IMAGEN
    escena.render.image_settings.file_format = "PNG"
    escena.render.film_transparent = False

    mundo = bpy.data.worlds.new("neutro") if escena.world is None else escena.world
    escena.world = mundo
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes.get("Background")
    if fondo is not None:
        fondo.inputs["Strength"].default_value = 1.0

    bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 0.0, 0.0))
    plano = bpy.context.active_object
    plano.name = "plano-textura"

    bpy.ops.object.camera_add(location=(0.0, 0.0, 3.0), rotation=(0.0, 0.0, 0.0))
    camara = bpy.context.active_object
    camara.data.type = "ORTHO"
    escena.camera = camara

    for datos in TEXTURAS:
        metros = datos["metros"]
        plano.scale = (metros, metros, metros)
        camara.data.ortho_scale = metros
        escena.world.node_tree.nodes["Background"].inputs["Color"].default_value = (
            *datos["color1"],
            1.0,
        )
        material = material_ladrillo(f"mat-{datos['archivo']}", datos)
        plano.data.materials.clear()
        plano.data.materials.append(material)
        escena.render.filepath = os.path.join(RUTA_SALIDA, datos["archivo"])
        print(f"[texturas] Renderizando {datos['archivo']} ...")
        bpy.ops.render.render(write_still=True)


def main() -> None:
    limpiar_escena()
    os.makedirs(RUTA_SALIDA, exist_ok=True)
    renderizar()
    print("[texturas] Hecho.")


if __name__ == "__main__":
    main()
