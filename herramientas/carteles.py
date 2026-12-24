"""Genera las texturas de las fachadas del nivel 1: carteles con texto,
ventanas, puertas, escaparates y toldos a rayas.

A diferencia de `texturas.py` (patrones que se REPITEN por metros), aquí la
imagen ES la pieza: un cartel con su texto, una puerta con sus paneles. Por
eso en `texturas.ts` van marcadas como `estirada`: el cargador estira la
imagen a la cara entera en vez de repetirla.

Se renderiza con Cycles en CPU (la máquina no tiene tarjeta gráfica,
AGENTS.md §12), igual que `texturas.py`. El texto lo pone un objeto de
texto de Blender con la fuente Bfont, que viene incluida: no hace falta
instalar nada.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/carteles.py

Salida (public/texturas/):

    cartel-bar.png        768x256  (3:1, como los carteles del juego)
    cartel-farmacia.png   768x256
    cartel-panaderia.png  768x256
    cartel-jugueteria.png 768x256
    cartel-mercado.png    768x256
    cartel-cafe.png       768x256
    cartel-frutas.png     768x256
    cartel-libreria.png   768x256
    ventana.png           280x300
    puerta.png            260x460
    escaparate.png        768x408
    toldo-rayas.png       256x256

Para cambiar un cartel se toca su texto o sus colores AQUÍ (el porqué
está en el juego, no en la imagen).
"""

import math
import os

import bpy

RUTA_SALIDA = os.path.join(os.getcwd(), "public", "texturas")

# Unidad de ancho de todas las imágenes: la cámara ortográfica encuadra
# estos metros y la altura sale de la proporción de píxeles. Da igual la
# escala real, porque en el juego la imagen se estira a la pieza.
ANCHO_M = 3.0


def limpiar_escena() -> None:
    """Vacía la escena para que cada textura salga en su propio PNG."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (
        bpy.data.meshes,
        bpy.data.curves,
        bpy.data.materials,
        bpy.data.cameras,
        bpy.data.worlds,
    ):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)


def emision(color: tuple) -> bpy.types.Material:
    """Material que emite su color: sin luz ni sombras, el color sale plano.

    Es lo que hace que un cartel se lea igual de lejos que de cerca: si
    fuera un material con luz, el ángulo del sol lo apagaría.
    """
    mat = bpy.data.materials.new("emision")
    mat.use_nodes = True
    nodos = mat.node_tree.nodes
    for nodo in list(nodos):
        nodos.remove(nodo)
    salida = nodos.new("ShaderNodeOutputMaterial")
    luz = nodos.new("ShaderNodeEmission")
    luz.inputs["Color"].default_value = (*color, 1.0)
    luz.inputs["Strength"].default_value = 1.0
    mat.node_tree.links.new(luz.outputs["Emission"], salida.inputs["Surface"])
    return mat


def rect(
    x: float,
    y: float,
    ancho: float,
    alto: float,
    color: tuple,
    z: float = 0.0,
    giro: float = 0.0,
) -> None:
    """Rectángulo plano centrado en (x, y). `giro` en radianes."""
    bpy.ops.mesh.primitive_plane_add(
        size=1.0,
        location=(x, y, z),
        rotation=(0.0, 0.0, giro),
    )
    plano = bpy.context.active_object
    plano.scale = (ancho, alto, 1.0)
    plano.data.materials.append(emision(color))


def texto(cuerpo: str, x: float, y: float, tamano: float, color: tuple) -> None:
    """Letras planas con la fuente Bfont de Blender."""
    bpy.ops.object.text_add(location=(x, y, 0.03))
    letras = bpy.context.active_object
    letras.data.body = cuerpo
    letras.data.align_x = "CENTER"
    letras.data.align_y = "CENTER"
    letras.data.size = tamano
    letras.data.extrude = 0.0
    letras.data.materials.append(emision(color))


def marco(ancho: float, alto: float, color: tuple, grosor: float, z: float) -> None:
    """Marco de cuatro barras alrededor de la imagen."""
    rect(0, alto / 2 - grosor / 2, ancho, grosor, color, z)  # arriba
    rect(0, -alto / 2 + grosor / 2, ancho, grosor, color, z)  # abajo
    rect(-ancho / 2 + grosor / 2, 0, grosor, alto, color, z)  # izquierda
    rect(ancho / 2 - grosor / 2, 0, grosor, alto, color, z)  # derecha


# ────────────────────────── Piezas de fachada ──────────────────────────


def construir_ventana(ancho: float, alto: float) -> None:
    """Cristal azulado, marco de madera y cruz en el centro."""
    rect(0, 0, ancho, alto, (0.60, 0.71, 0.78), z=0.0)
    marco(ancho, alto, (0.26, 0.16, 0.09), 0.10 * ancho, z=0.01)
    rect(0, 0, 0.07 * ancho, alto, (0.26, 0.16, 0.09), z=0.02)
    rect(0, 0, ancho, 0.07 * alto, (0.26, 0.16, 0.09), z=0.02)
    # Brillo: dos diagonales finas, como el reflejo de la luz en el vidrio.
    rect(-0.2 * ancho, 0.15 * alto, 0.10 * ancho, 1.2 * alto, (0.85, 0.92, 0.96), 0.03, math.radians(28))
    rect(0.1 * ancho, 0.15 * alto, 0.05 * ancho, 1.2 * alto, (0.85, 0.92, 0.96), 0.03, math.radians(28))


def construir_puerta(ancho: float, alto: float) -> None:
    """Puerta de madera con dos paneles y pomo."""
    rect(0, 0, ancho, alto, (0.34, 0.21, 0.11), z=0.0)
    marco(ancho, alto, (0.19, 0.11, 0.06), 0.09 * ancho, z=0.01)
    # Los dos paneles encajados.
    rect(0, 0.24 * alto, 0.66 * ancho, 0.34 * alto, (0.43, 0.28, 0.16), z=0.02)
    rect(0, -0.24 * alto, 0.66 * ancho, 0.34 * alto, (0.43, 0.28, 0.16), z=0.02)
    # Pomo a la derecha, a la altura de la mano.
    rect(0.33 * ancho, -0.02 * alto, 0.08 * ancho, 0.08 * ancho, (0.85, 0.72, 0.30), z=0.03)


def construir_escaparate(ancho: float, alto: float) -> None:
    """Cristalera de tienda: escaparate oscuro con reflejos y repisa."""
    rect(0, 0, ancho, alto, (0.15, 0.21, 0.25), z=0.0)
    marco(ancho, alto, (0.30, 0.19, 0.10), 0.06 * ancho, z=0.01)
    # Reflejos diagonales del vidrio.
    rect(-0.25 * ancho, 0.1 * alto, 0.09 * ancho, 1.3 * alto, (0.45, 0.56, 0.62), 0.02, math.radians(32))
    rect(0.0 * ancho, 0.1 * alto, 0.04 * ancho, 1.3 * alto, (0.45, 0.56, 0.62), 0.02, math.radians(32))
    # Repisa de madera abajo, donde se apoyan los productos.
    rect(0, -alto / 2 + 0.10 * alto, ancho, 0.16 * alto, (0.40, 0.26, 0.14), z=0.02)


def construir_toldo(ancho: float, alto: float) -> None:
    """Rayas de toldo: franjas que bajan por la pendiente del toldo."""
    rayas = 6
    color_a = (0.72, 0.16, 0.13)
    color_b = (0.93, 0.89, 0.80)
    for i in range(rayas):
        y = -alto / 2 + (i + 0.5) * alto / rayas
        rect(0, y, ancho, alto / rayas + 0.002, color_a if i % 2 == 0 else color_b, z=0.0)


def cartel(texto_cartel: str, fondo: tuple, letras: tuple, borde: tuple):
    """Fábrica de carteles: devuelve la función que pinta uno."""

    def construir(ancho: float, alto: float) -> None:
        rect(0, 0, ancho, alto, fondo, z=0.0)
        marco(ancho, alto, borde, 0.07 * min(ancho, alto), z=0.01)
        # Tamaño del texto: que quepa de lado a lado sin tocar el marco.
        # El ancho medio de una letra en Bfont ronda 0,6 del cuerpo.
        ancho_letras = ancho * 0.84
        tamano = min(alto * 0.55, ancho_letras / max(1, len(texto_cartel)) / 0.62)
        texto(texto_cartel, 0, 0, tamano, letras)

    return construir


# ──────────────────────────── Catálogo ────────────────────────────────
# (archivo, píxeles de ancho, píxeles de alto, constructor)
FACHADAS = (
    # Carteles de tienda (D023: bar, farmacia, panadería, juguetería...).
    ("cartel-bar.png", 768, 256, cartel("BAR", (0.22, 0.10, 0.05), (0.95, 0.88, 0.70), (0.85, 0.68, 0.30))),
    ("cartel-farmacia.png", 768, 256, cartel("FARMACIA", (0.06, 0.30, 0.14), (0.94, 0.97, 0.94), (0.85, 0.90, 0.85))),
    ("cartel-panaderia.png", 768, 256, cartel("PANADERÍA", (0.88, 0.80, 0.63), (0.36, 0.21, 0.10), (0.55, 0.36, 0.18))),
    ("cartel-jugueteria.png", 768, 256, cartel("JUGUETERÍA", (0.96, 0.76, 0.12), (0.78, 0.14, 0.14), (0.30, 0.24, 0.60))),
    ("cartel-mercado.png", 768, 256, cartel("MERCADO", (0.14, 0.26, 0.42), (0.96, 0.92, 0.80), (0.85, 0.70, 0.30))),
    ("cartel-cafe.png", 768, 256, cartel("CAFÉ", (0.45, 0.24, 0.10), (0.96, 0.90, 0.78), (0.90, 0.78, 0.40))),
    ("cartel-frutas.png", 768, 256, cartel("FRUTAS", (0.13, 0.45, 0.20), (0.98, 0.92, 0.70), (0.95, 0.80, 0.30))),
    ("cartel-libreria.png", 768, 256, cartel("LIBRERÍA", (0.20, 0.22, 0.45), (0.95, 0.93, 0.85), (0.75, 0.78, 0.90))),
    # El resto de la fachada.
    ("ventana.png", 280, 300, construir_ventana),
    ("puerta.png", 260, 460, construir_puerta),
    ("escaparate.png", 768, 408, construir_escaparate),
    ("toldo-rayas.png", 256, 256, construir_toldo),
)


def renderizar(archivo: str, px_ancho: int, px_alto: int, construir) -> None:
    """Monta la pieza, la fotografía con la cámara ortográfica y la guarda."""
    limpiar_escena()
    escena = bpy.context.scene
    escena.render.engine = "CYCLES"
    escena.cycles.device = "CPU"
    escena.cycles.samples = 16
    escena.cycles.use_denoising = False
    escena.render.resolution_x = px_ancho
    escena.render.resolution_y = px_alto
    escena.render.resolution_percentage = 100
    escena.render.image_settings.file_format = "PNG"
    escena.render.image_settings.color_mode = "RGB"
    escena.render.film_transparent = False
    # Sin esto AgX aplasta los colores y el texto sale gris (Blender 4.x).
    escena.view_settings.view_transform = "Standard"

    mundo = bpy.data.worlds.new("mundo") if escena.world is None else escena.world
    escena.world = mundo
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes.get("Background")
    if fondo is not None:
        # Negro: lo que sobra de la imagen (fuera del rectángulo de fondo).
        fondo.inputs["Color"].default_value = (0.0, 0.0, 0.0, 1.0)
        fondo.inputs["Strength"].default_value = 1.0

    # Cámara cenital: se mira de frente a los planos, sin perspectiva.
    bpy.ops.object.camera_add(location=(0.0, 0.0, 5.0), rotation=(0.0, 0.0, 0.0))
    camara = bpy.context.active_object
    camara.data.type = "ORTHO"
    camara.data.sensor_fit = "HORIZONTAL"  # ortho_scale manda sobre el ANCHO
    camara.data.ortho_scale = ANCHO_M
    escena.camera = camara

    alto_m = ANCHO_M * px_alto / px_ancho
    construir(ANCHO_M, alto_m)

    escena.render.filepath = os.path.join(RUTA_SALIDA, archivo)
    bpy.ops.render.render(write_still=True)
    print(f"[carteles] Exportado {archivo} ({px_ancho}x{px_alto})")


def main() -> None:
    os.makedirs(RUTA_SALIDA, exist_ok=True)
    for archivo, px_ancho, px_alto, construir in FACHADAS:
        renderizar(archivo, px_ancho, px_alto, construir)
    print("[carteles] Hecho.")


if __name__ == "__main__":
    main()
