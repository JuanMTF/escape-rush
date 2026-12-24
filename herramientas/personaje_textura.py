"""Textura, atlas de UVs y contorno de Tavi (S03b, pasos 1-3 del pipeline).

Convierte el Tavi de `personaje_tavi.py` (importado, no copiado: D014)
en una malla única lista para el juego:

  1. Presupuesto de triángulos: el subdivisión se aplica solo a las
     cajas (ahí es donde redondea); en esferas, cilindros y conos ya es
     redondo y solo gasta. Además cada esfera se simplifica en
     proporción a su tamaño (la de 9 mm no necesita 700 triángulos).
     Objetivo: 8.000-15.000 triángulos **con** el contorno.
  2. Una sola malla con un solo material: UVs en atlas (smart project)
     y colores "horneados" a una textura 1024² con Cycles (paso de
     color y sin luz: los colores planos salen exactos). Un material =
     un draw call por personaje.
  3. Contorno cartoon por casco invertido: Solidify con material negro
     y normales hacia dentro; solo se ve en el borde. Las normales se
     comprueban por código antes de fijarlas: si fallaran, en three.js
     saldría todo negro.

Las fotos se renderizan con Workbench en modo textura y con **recorte
de caras traseras** activado: es lo que hará three.js, así que la foto
comprueba de verdad el contorno y las normales.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/personaje_textura.py

Salidas:

    capturas/tavi-textura.png        (frente)
    capturas/tavi-textura-34.png     (tres cuartos)
    capturas/tavi-textura-cara.png   (primer plano de la cara)
    public/modelos/tavi-textura.png  (la textura horneada)
"""

import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import personaje_bloque as bloque
import personaje_tavi as tavi

RUTA_FRENTE = os.path.join(os.getcwd(), "capturas", "tavi-textura.png")
RUTA_TRES_CUARTOS = os.path.join(os.getcwd(), "capturas", "tavi-textura-34.png")
RUTA_CARA = os.path.join(os.getcwd(), "capturas", "tavi-textura-cara.png")
RUTA_TEXTURA = os.path.join(os.getcwd(), "public", "modelos", "tavi-textura.png")

LADO_TEXTURA = 1024  # lo que pidió el usuario: se mira con lupa
ESPESOR_CONTORNO = 0.015  # 1,5 cm: borde negro de estilo cartoon
PRESUPUESTO = (8_000, 15_000)
NEGRO_CONTORNO = (0.02, 0.02, 0.02)

# Reglas de simplificación de las esferas: triángulos ≈ 22.000 · r²,
# entre 160 (nariz, mejillas y amuleto: se miran de cerca) y 700
# (la cabeza y la capucha).
ESFERA_MIN, ESFERA_MAX, ESFERA_K = 160, 700, 22_000


def contar_triangulos(objeto: bpy.types.Object) -> int:
    """Triángulos de la malla (los polígonos de n lados valen n−2)."""
    return sum(len(poligono.vertices) - 2 for poligono in objeto.data.polygons)


def preparar_geometria(piezas: list[bpy.types.Object]) -> None:
    """Ajusta cada pieza al presupuesto antes de unirlas.

    · Las cajas conservan su subdivisión: sin él son cajas duras y el
      redondeo cartoon vive ahí. La falda (cono de 20 caras, con
      facetas visibles), el dobladillo (si no, sobresale como una
      tabla) y los brazos y piernas (cilindros de puntas duras)
      también: son las piezas grandes que se miran de cerca.
    · El resto de esferas, cilindros y conos ya son redondos; el
      subdivisión solo los multiplicaría. Las esferas, además, se
      simplifican según su tamaño: la silueta no nota la diferencia y
      el contorno duplica después la cuenta.
    """
    for pieza in piezas:
        bpy.ops.object.select_all(action="DESELECT")
        pieza.select_set(True)
        bpy.context.view_layer.objects.active = pieza
        es_caja = len(pieza.data.vertices) == 8  # solo un cubo tiene 8
        es_blanda = any(nombre in pieza.name for nombre in ("_falda", "_pierna_", "_brazo_", "_dobladillo"))
        necesita_redondeo = es_caja or es_blanda

        for modificador in list(pieza.modifiers):
            if necesita_redondeo:
                bpy.ops.object.modifier_apply(modifier=modificador.name)
            else:
                pieza.modifiers.remove(modificador)

        # Más de 100 vértices solo llegan las esferas (362). Las piezas
        # blandas acaban de recibir su subdivisión: no se tocan.
        if not necesita_redondeo and len(pieza.data.vertices) > 100:
            radio = max(pieza.dimensions) / 2.0
            objetivo = max(ESFERA_MIN, min(ESFERA_MAX, int(ESFERA_K * radio * radio)))
            actuales = contar_triangulos(pieza)
            if objetivo < actuales:
                simplificar = pieza.modifiers.new("simplificar", "DECIMATE")
                simplificar.ratio = objetivo / actuales
                bpy.ops.object.modifier_apply(modifier="simplificar")


def unir(piezas: list[bpy.types.Object]) -> bpy.types.Object:
    """Une todas las piezas en una sola malla con el origen en el suelo.

    Transformaciones a cero: si la escala no es 1, el contorno
    (Solidify) mediría en coordenadas locales y el grosor saldría
    desigual por los lados.
    """
    bpy.ops.object.select_all(action="DESELECT")
    for pieza in piezas:
        pieza.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0]
    bpy.ops.object.join()
    objeto = bpy.context.active_object
    objeto.name = "tavi"
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.context.scene.cursor.location = (0.0, 0.0, 0.0)
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    for poligono in objeto.data.polygons:
        poligono.use_smooth = True
    return objeto


def proyectar_uv(objeto: bpy.types.Object) -> None:
    """Atlas de UVs: proyecta y separa las islas para que no se toquen.

    Si las islas se tocan, el horneado mezcla colores en los bordes.
    `island_margin` no existe en todas las versiones: se prueba y, si
    falla, se empaqueta aparte con margen.
    """
    bpy.ops.object.select_all(action="DESELECT")
    objeto.select_set(True)
    bpy.context.view_layer.objects.active = objeto
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")

    margen_propio = False
    for intento in ({"angle_limit": math.radians(66), "island_margin": 0.02}, {"angle_limit": math.radians(66)}, {}):
        try:
            bpy.ops.uv.smart_project(**intento)
            margen_propio = "island_margin" in intento
            break
        except TypeError:
            continue

    if not margen_propio:
        for intento in ({"margin": 0.006}, {}):
            try:
                bpy.ops.uv.pack_islands(**intento)
                break
            except TypeError:
                continue

    bpy.ops.object.mode_set(mode="OBJECT")


def crear_textura() -> bpy.types.Image:
    """Imagen 1024² a la que se hornean todos los colores."""
    os.makedirs(os.path.dirname(RUTA_TEXTURA), exist_ok=True)
    return bpy.data.images.new("tavi_textura", LADO_TEXTURA, LADO_TEXTURA, alpha=False)


def hornear(objeto: bpy.types.Object, imagen: bpy.types.Image) -> None:
    """Hornea el paso de color de cada material en la textura.

    Solo el paso de color (sin luz): los colores son planos, así que
    salen exactos y no depende de las luces de la escena.
    """
    for material in {ranura.material for ranura in objeto.material_slots}:
        material.use_nodes = True
        nodos = material.node_tree.nodes
        textura = nodos.new("ShaderNodeTexImage")
        textura.image = imagen
        nodos.active = textura

    escena = bpy.context.scene
    escena.render.engine = "CYCLES"
    escena.cycles.device = "CPU"
    escena.cycles.samples = 4
    escena.cycles.use_denoising = False
    escena.render.bake.margin = 16  # px de sobra: evita costuras blancas
    escena.render.bake.margin_type = "ADJACENT_FACES"
    escena.render.bake.use_clear = True

    bpy.ops.object.select_all(action="DESELECT")
    objeto.select_set(True)
    bpy.context.view_layer.objects.active = objeto
    print("[personaje-textura] Horneando la textura 1024² ...")
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"COLOR"})


def material_unificado(objeto: bpy.types.Object, imagen: bpy.types.Image) -> None:
    """Un solo material para todo el personaje: la textura horneada."""
    mat = bloque.material("tavi_textura", (0.45, 0.65, 0.35), rugosidad=0.85)
    nodos = mat.node_tree.nodes
    bsdf = nodos.get("Principled BSDF")
    textura = nodos.new("ShaderNodeTexImage")
    textura.image = imagen
    nodos.active = textura
    mat.node_tree.links.new(textura.outputs["Color"], bsdf.inputs["Base Color"])

    for poligono in objeto.data.polygons:
        poligono.material_index = 0
    objeto.data.materials.clear()
    objeto.data.materials.append(mat)

    # Los materiales planos ya no tienen usuarios: fuera, para que el
    # GLB no se lleve veinte materiales de más.
    for otro in list(bpy.data.materials):
        if otro.users == 0:
            bpy.data.materials.remove(otro)


def comprobar_normales(objeto: bpy.types.Object) -> bool:
    """¿El casco invertido está bien puesto?

    · La cara de la piel más al frente (la nariz) mira a −Y: hacia la
      cámara, es decir, hacia fuera.
    · Las caras de contorno justo delante de la nariz miran a +Y:
      hacia dentro, para que queden ocultas de frente y solo asomen en
      el borde.

    Si no, three.js recortaría lo que toca y el personaje saldría
    negro o transparente.
    """
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluado = objeto.evaluated_get(depsgraph)
    malla = evaluado.to_mesh()
    try:
        piel = [p for p in malla.polygons if p.material_index == 0]
        nariz = min(piel, key=lambda p: p.center.y)
        if nariz.normal.y >= 0.0:
            return False
        delante = [p for p in malla.polygons if p.material_index == 1 and p.center.y < nariz.center.y]
        if not delante:
            return False
        return all(p.normal.y > 0.0 for p in delante)
    finally:
        evaluado.to_mesh_clear()


def aplicar_contorno(objeto: bpy.types.Object) -> None:
    """Casco invertido (Solidify) con las normales verificadas por código."""
    mat = bloque.material("contorno", NEGRO_CONTORNO, rugosidad=1.0)
    # Imagen negra de 1×1: en Workbench (modo textura) un material sin
    # textura se pintaría de blanco y el borde saldría claro.
    imagen = bpy.data.images.new("contorno_negro", 1, 1, alpha=False)
    imagen.pixels = [*NEGRO_CONTORNO, 1.0]
    nodos = mat.node_tree.nodes
    bsdf = nodos.get("Principled BSDF")
    textura = nodos.new("ShaderNodeTexImage")
    textura.image = imagen
    nodos.active = textura
    mat.node_tree.links.new(textura.outputs["Color"], bsdf.inputs["Base Color"])
    mat.use_backface_culling = True  # three.js también recorta traseras
    objeto.data.materials.append(mat)

    for voltear in (True, False):
        for espesor in (ESPESOR_CONTORNO, -ESPESOR_CONTORNO):
            modificador = objeto.modifiers.new("contorno", "SOLIDIFY")
            modificador.thickness = espesor
            modificador.offset = 1
            modificador.use_flip_normals = voltear
            modificador.material_offset = 1
            if comprobar_normales(objeto):
                bpy.ops.object.modifier_apply(modifier="contorno")
                print(f"[personaje-textura] Contorno OK (espesor {espesor:+.3f}, voltear {voltear}).")
                return
            objeto.modifiers.remove(modificador)
    raise RuntimeError("Ninguna configuración del contorno deja las normales bien")


def guardar_textura(imagen: bpy.types.Image) -> None:
    """Guarda el PNG (para mirarlo y reutilizarlo) y lo embebe (GLB)."""
    imagen.filepath_raw = RUTA_TEXTURA
    imagen.file_format = "PNG"
    imagen.save()
    imagen.pack()  # embebida: el GLB no depende de rutas externas
    print(f"[personaje-textura] Textura guardada en {RUTA_TEXTURA}")


def renders() -> None:
    """Tres fotos en modo textura y con recorte de traseras (como three.js)."""
    bloque.configurar_render(boceto=True, ancho=900, alto=900, salida=RUTA_FRENTE)
    escena = bpy.context.scene
    escena.display.shading.color_type = "TEXTURE"
    escena.display.shading.show_backface_culling = True
    tavi.render(RUTA_FRENTE, (0.0, -7.0, 1.0), 0.0, 2.4, 900)
    tavi.render(RUTA_TRES_CUARTOS, (4.0, -4.0, 1.0), 45.0, 2.4, 900)
    tavi.render(RUTA_CARA, (0.0, -7.0, 1.55), 0.0, 0.9, 700)


def main() -> None:
    grupos = tavi.construir_tavi()
    piezas = [pieza for lista in grupos.values() for pieza in lista]

    preparar_geometria(piezas)
    objeto = unir(piezas)
    base = contar_triangulos(objeto)
    proyectar_uv(objeto)

    imagen = crear_textura()
    hornear(objeto, imagen)
    material_unificado(objeto, imagen)
    aplicar_contorno(objeto)

    total = contar_triangulos(objeto)
    print(f"[personaje-textura] {base} triángulos + contorno = {total} (presupuesto {PRESUPUESTO[0]:,}-{PRESUPUESTO[1]:,})".replace(",", "."))
    if not PRESUPUESTO[0] <= total <= PRESUPUESTO[1]:
        print("[personaje-textura] AVISO: fuera de presupuesto")

    guardar_textura(imagen)
    renders()
    print("[personaje-textura] Hecho.")


if __name__ == "__main__":
    main()
