"""Genera los modelos 3D del nivel 1 en public/modelos/.

Son mallas de TRIÁNGULOS con sombreado plano (estilo low-poly, como el que
usa la guía del curso para formas redondeadas): una icosfera a la que se
desplazan los vértices al azar da rocas y copas irregulares sin tener que
modelar a mano. La semilla fija hace que la salida sea SIEMPRE la misma.

Las rocas van a subdivisiones 3 (320 triángulos; en Blender 1 es el
icosaedro de 20 caras) para que la silueta sea redonda, y llevan el tono
por VÉRTICE (manchas de gris, marrón y negro que se mezclan dentro de
cada triángulo), no un tono entero por cara: peticiones del usuario del
2026-12-21.

Cada modelo se exporta como GLB y el juego lo escala a la medida que el
nivel indique en sus datos (`Caja.modelo` + `Caja.tamaño`).

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/modelos.py

Salida:

    public/modelos/roca.glb         roca mediana (≈1,4 m)
    public/modelos/roca-grande.glb  roca grande (≈2,6 m), piedras que caen
    public/modelos/arbol.glb        árbol de copa redonda (≈4 m)
    public/modelos/arbol-alto.glb   árbol alto y estrecho (≈5,5 m)
    public/modelos/arbusto.glb      arbusto bajito (≈1,2 m)
    public/modelos/barril.glb       barril de madera con aros (≈0,9 m)
    public/modelos/animal.glb       jabalí que cruza el corredor (≈1 m)

Para cambiar la forma se toca el número de la semilla o el radio: el porqué
está aquí, no en el juego.
"""

import math
import os
import random

import bpy

RUTA_SALIDA = os.path.join(os.getcwd(), "public", "modelos")

# Colores de los materiales (Principled BSDF, en lineal de Blender).
MATERIALES = {
    # Base de las rocas: BLANCO, porque el tono lo da el atributo de color
    # por vértice (`colorear_roca`). Si el material ya viniera gris, al
    # multiplicarlo por el tono del vértice saldría todo más oscuro.
    "piedra-blanca": (1.0, 1.0, 1.0, 1.0),
    "corteza": (0.33, 0.21, 0.12, 1.0),
    "copa": (0.22, 0.40, 0.16, 1.0),
    "madera": (0.42, 0.27, 0.14, 1.0),
    "metal": (0.28, 0.28, 0.30, 1.0),
    "pelaje": (0.36, 0.25, 0.16, 1.0),
    "hocico": (0.58, 0.44, 0.38, 1.0),
}

# Tonos de roca (RGBA en lineal de Blender): la PALETA de `colorear_roca`.
# No son materiales: cada tono entra en el atributo de color por vértice.
TONOS_ROCA = {
    "marron": (0.34, 0.26, 0.18, 1.0),
    "gris": (0.52, 0.50, 0.46, 1.0),
    "negro": (0.12, 0.12, 0.13, 1.0),
}

# Paradas del degradado: de marrón (t = 0) a negro (t = 1), con el gris
# (tono mayoritario) en el medio. Entre paradas los colores se MEZCLAN:
# así no hay caras enteras de un solo tono (queja del usuario 2026-12-21:
# "los colores deben ser irregulares, no por caras").
PARADAS_ROCA = (
    (0.0, TONOS_ROCA["marron"]),
    (0.45, TONOS_ROCA["gris"]),
    (0.8, TONOS_ROCA["gris"]),
    (1.0, TONOS_ROCA["negro"]),
)

# Cada entrada: qué forma construir y con qué números.
# - `semilla`: fija el azar; cambia la semilla y sale otra piedra distinta.
# - `radio`/`alto`: tamaño base en metros (luego el juego lo escala).
MODELOS = (
    {"archivo": "roca.glb", "forma": "roca", "semilla": 1, "radio": 0.7},
    {
        "archivo": "roca-grande.glb",
        "forma": "roca",
        "semilla": 7,
        "radio": 1.3,
    },
    {"archivo": "arbol.glb", "forma": "arbol", "semilla": 3, "alto": 4.0},
    {
        "archivo": "arbol-alto.glb",
        "forma": "arbol",
        "semilla": 11,
        "alto": 5.5,
        "copa_estrecha": True,
    },
    {"archivo": "arbusto.glb", "forma": "arbusto", "semilla": 5, "radio": 0.6},
    {"archivo": "barril.glb", "forma": "barril", "semilla": 13},
    {"archivo": "animal.glb", "forma": "animal", "semilla": 17},
)


def limpiar_escena() -> None:
    """Vacía la escena para que cada modelo salga en su propio GLB."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (bpy.data.meshes, bpy.data.materials):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)


def material(nombre: str) -> bpy.types.Material:
    """Material liso del color de `MATERIALES` (uno por nombre, compartido)."""
    existente = bpy.data.materials.get(nombre)
    if existente is not None:
        return existente

    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is not None:
        bsdf.inputs["Base Color"].default_value = MATERIALES[nombre]
        bsdf.inputs["Roughness"].default_value = 0.95
    return mat


def sombreado_plano(objeto: bpy.types.Object) -> None:
    """Caras planas: se ven los triángulos, que es el estilo buscado."""
    malla = objeto.data
    for cara in malla.polygons:
        cara.use_smooth = False


def asentar(objeto: bpy.types.Object) -> None:
    """Centra el modelo en x/y y lo apoya con la base en z = 0.

    Así en Blender se puede colocar encima del suelo sin adivinar, y en el
    juego el cargador vuelve a centrarlo por su caja (la convención del
    nivel es que `posicion` es el CENTRO de la pieza).
    """
    # Al unir piezas, el objeto activo conserva su desplazamiento: se pone a
    # cero para que las coordenadas locales coincidan con el mundo.
    objeto.location = (0.0, 0.0, 0.0)
    xs = [v.co.x for v in objeto.data.vertices]
    ys = [v.co.y for v in objeto.data.vertices]
    zs = [v.co.z for v in objeto.data.vertices]
    cx = (min(xs) + max(xs)) / 2
    cy = (min(ys) + max(ys)) / 2
    for vertice in objeto.data.vertices:
        vertice.co.x -= cx
        vertice.co.y -= cy
        vertice.co.z -= min(zs)
    objeto.data.update()


def desplazar(objeto: bpy.types.Object, semilla: int, minimo: float, maximo: float) -> None:
    """Mueve cada vértice al azar (siempre el mismo con la misma semilla).

    Es lo que convierte una esfera perfecta en una roca irregular: sin esto
    todo sería redondo y repetido. Ojo: a subdivisiones altas el azar por
    vértice deja la piedra como una esponja; para eso está `abombar`.
    """
    random.seed(semilla)
    for vertice in objeto.data.vertices:
        vertice.co *= random.uniform(minimo, maximo)
    objeto.data.update()


def abombar(objeto: bpy.types.Object, semilla: int, amplitud: float) -> None:
    """Deforma la esfera con ruido SUAVE: bultos grandes, silueta redonda.

    A diferencia de `desplazar` (azár por vértice, vecinos sin relación),
    aquí el mismo campo de senos mueve a los vecinos parecido: salen
    abultamientos del tamaño de medio puño en vez de granulosos. Es lo
    que pidió el usuario el 2026-12-21: "todas las rocas más redondas".
    """
    random.seed(semilla)
    fases = [random.uniform(0, math.tau) for _ in range(4)]
    for vertice in objeto.data.vertices:
        n = ruido_manchas(vertice.co, fases) * 2 - 1  # −1..1
        vertice.co *= 1 + amplitud * n
    objeto.data.update()


def material_con_color(nombre: str, atributo: str) -> bpy.types.Material:
    """Material cuyo color de base sale de un atributo de color por vértice.

    Hace falta porque el exportador glTF solo exporta el COLOR_0 si el
    material lo usa en su nodo (si no, avisa: "The active Vertex Color
    will not be exported"). El color final es atributo × blanco, así que
    el material no tinta nada por su parte.
    """
    existente = bpy.data.materials.get(nombre)
    if existente is not None:
        return existente

    mat = bpy.data.materials.new(nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is not None:
        bsdf.inputs["Roughness"].default_value = 0.95
        nodo = mat.node_tree.nodes.new("ShaderNodeAttribute")
        nodo.attribute_type = "GEOMETRY"
        nodo.attribute_name = atributo
        mat.node_tree.links.new(nodo.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


def color_roca(t: float) -> tuple:
    """Tono de roca para un valor de ruido `t` entre 0 y 1.

    Recorre `PARADAS_ROCA` mezclando cada tramo de forma continua: el gris
    se funde con el marrón y con el negro en vez de cambiar de golpe.
    """
    for (t0, c0), (t1, c1) in zip(PARADAS_ROCA, PARADAS_ROCA[1:]):
        if t <= t1:
            u = (t - t0) / (t1 - t0)
            return tuple(c0[i] + (c1[i] - c0[i]) * u for i in range(4))
    # Por si el ruido se sale un pelín de 0..1: queda en el último tono.
    return PARADAS_ROCA[-1][1]


def ruido_manchas(co, fases: list) -> float:
    """Ruido suave de manchas (suma de senos) entre 0 y 1.

    Cuatro senos con frecuencias distintas dan un campo que cambia despacio
    por la roca: manchas del tamaño de medio puño, ni grano de arena ni
    media piedra de un solo tono. Las `fases` (sacadas de la semilla)
    deciden DÓNDE cae cada mancha, así que cada semilla pinta una piedra
    distinta.
    """
    x, y, z = co
    v = (
        math.sin(x * 7.3 + fases[0])
        + math.sin(y * 8.9 + fases[1])
        + math.sin(z * 6.1 + fases[2])
        + math.sin((x + y + z) * 5.7 + fases[3])
    ) / 4
    return (v + 1) / 2


def colorear_roca(objeto: bpy.types.Object, semilla: int) -> None:
    """Pinta la roca con manchas irregulares por VÉRTICE (no por cara).

    Antes cada cara entera recibía un tono y la roca parecía camuflaje
    (queja del usuario 2026-12-21: "los colores deben ser irregulares, no
    por caras"). Aquí cada vértice lleva su tono y la gráfica los mezcla
    dentro de cada triángulo: salen manchas de gris, marrón y negro que se
    funden, como una piedra de verdad.

    El material es blanco (`piedra-blanca`): el color lo pinta el atributo
    `COLOR_0`, que glTF exporta y three.js multiplica solo. La semilla
    fija las fases del ruido, así que la piedra sale SIEMPRE igual.
    """
    objeto.data.materials.append(material_con_color("piedra-blanca", "COLOR_0"))
    atributo = objeto.data.color_attributes.new(
        name="COLOR_0", type="BYTE_COLOR", domain="POINT"
    )
    random.seed(semilla)
    fases = [random.uniform(0, math.tau) for _ in range(4)]
    for indice, vertice in enumerate(objeto.data.vertices):
        t = ruido_manchas(vertice.co, fases)
        # El ruido se apelma alrededor de 0,5 y casi toca los extremos: sin
        # estirarlo la roca sale gris parejo (así salió la primera
        # captura: 73 % de vértices en el gris). Se estira a 0..1 para que
        # aparezcan manchas marrones y trozos casi negros, como antes por
        # cara, pero mezclados.
        t = min(1.0, max(0.0, (t - 0.18) / 0.64))
        atributo.data[indice].color = color_roca(t)


def construir_roca(datos: dict) -> bpy.types.Object:
    # Subdivisión 3: 320 triángulos en vez de los 20 del icosaedro (en
    # Blender 1 = icosaedro, y cada nivel cuadruplica las caras). Con más
    # caras la silueta es redonda (petición del usuario 2026-12-21:
    # "todas las rocas más redondas, ponle más triángulos").
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=datos["radio"])
    roca = bpy.context.active_object
    roca.name = "roca"
    # Irregular pero redonda: bultos suaves de ±15 % (ruido que mueve a
    # los vecinos juntos), no el azar por vértice de antes, que a esta
    # subdivisión dejaría la piedra llena de granos.
    abombar(roca, datos["semilla"], 0.15)
    # Aplastada un poco: las rocas apoyan, no son pelotas.
    for vertice in roca.data.vertices:
        vertice.co.z *= 0.78
    roca.data.update()
    colorear_roca(roca, datos["semilla"] + 100)
    sombreado_plano(roca)
    return roca


def construir_animal(datos: dict) -> bpy.types.Object:
    """Jabalí de bajo polígono: cuerpo, cabeza, patas y hocico.

    Mira hacia +X, que es la dirección en la que cruza el corredor (los
    datos del nivel lo escalan hasta 1,4 m de alto: por debajo del
    jugador, se puede saltar).
    """
    semilla = datos["semilla"]
    random.seed(semilla)
    piezas = []

    # Cuerpo: icosfera alargada en X y aplastada, con desplazamiento leve
    # para que no parezca un huevo perfecto.
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.42, location=(0, 0, 0.62))
    cuerpo = bpy.context.active_object
    cuerpo.name = "animal"
    desplazar(cuerpo, semilla, 0.94, 1.06)
    for vertice in cuerpo.data.vertices:
        vertice.co.x *= 1.5
        vertice.co.y *= 0.85
    cuerpo.data.update()
    cuerpo.data.materials.append(material("pelaje"))
    sombreado_plano(cuerpo)
    piezas.append(cuerpo)

    # Cabeza en el extremo delantero, un poco más baja que el lomo.
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.24, location=(0.6, 0, 0.66))
    cabeza = bpy.context.active_object
    desplazar(cabeza, semilla + 1, 0.9, 1.1)
    for vertice in cabeza.data.vertices:
        vertice.co.x *= 1.15
    cabeza.data.update()
    cabeza.data.materials.append(material("pelaje"))
    sombreado_plano(cabeza)
    piezas.append(cabeza)

    # Hocico: cilindro corto hacia adelante, se reconoce a golpe de vista.
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=6,
        radius=0.11,
        depth=0.22,
        rotation=(0, math.pi / 2, 0),
        location=(0.85, 0, 0.6),
    )
    hocico = bpy.context.active_object
    hocico.data.materials.append(material("hocico"))
    sombreado_plano(hocico)
    piezas.append(hocico)

    # Cuatro patas: cilindros de 5 lados en las esquinas del cuerpo.
    for adelanto in (-0.34, 0.34):
        for lado in (-0.2, 0.2):
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=5,
                radius=0.07,
                depth=0.5,
                location=(adelanto, lado, 0.25),
            )
            pata = bpy.context.active_object
            pata.data.materials.append(material("pelaje"))
            sombreado_plano(pata)
            piezas.append(pata)

    # Orejas: dos conos pequeños que rompen la silueta redonda de la cabeza.
    for lado in (-0.13, 0.13):
        bpy.ops.mesh.primitive_cone_add(
            vertices=4,
            radius1=0.09,
            depth=0.2,
            location=(0.52, lado, 0.9),
        )
        oreja = bpy.context.active_object
        oreja.data.materials.append(material("pelaje"))
        sombreado_plano(oreja)
        piezas.append(oreja)

    return unir(piezas)


def construir_arbol(datos: dict) -> bpy.types.Object:
    alto = datos["alto"]
    random.seed(datos["semilla"])

    # Tronco: cilindro de 8 lados (triángulos, como todo lo demás).
    radio_tronco = alto * 0.05
    h_tronco = alto * 0.55
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=8, radius=radio_tronco, depth=h_tronco, location=(0, 0, h_tronco / 2)
    )
    tronco = bpy.context.active_object
    tronco.name = "arbol"
    tronco.data.materials.append(material("corteza"))
    sombreado_plano(tronco)

    # Copa: dos esferas desplazadas, la segunda más pequeña y desviada
    # para que la silueta no sea una bola simétrica.
    radio_copa = alto * (0.2 if datos.get("copa_estrecha") else 0.27)
    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=1, radius=radio_copa, location=(0, 0, alto * 0.68)
    )
    copa = bpy.context.active_object
    desplazar(copa, datos["semilla"], 0.8, 1.2)
    for vertice in copa.data.vertices:
        vertice.co.z *= 0.85
    copa.data.update()
    copa.data.materials.append(material("copa"))
    sombreado_plano(copa)

    bpy.ops.mesh.primitive_ico_sphere_add(
        subdivisions=1,
        radius=radio_copa * 0.6,
        location=(random.uniform(-0.3, 0.3) * radio_copa, random.uniform(-0.3, 0.3) * radio_copa, alto * 0.85),
    )
    copa2 = bpy.context.active_object
    desplazar(copa2, datos["semilla"] + 1, 0.8, 1.2)
    copa2.data.materials.append(material("copa"))
    sombreado_plano(copa2)

    return unir([tronco, copa, copa2])


def construir_arbusto(datos: dict) -> bpy.types.Object:
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=datos["radio"])
    arbusto = bpy.context.active_object
    arbusto.name = "arbusto"
    desplazar(arbusto, datos["semilla"], 0.75, 1.3)
    # Aplastado: el arbusto es ancho y bajito.
    for vertice in arbusto.data.vertices:
        vertice.co.z *= 0.62
    arbusto.data.update()
    arbusto.data.materials.append(material("copa"))
    sombreado_plano(arbusto)
    return arbusto


def construir_barril(datos: dict) -> bpy.types.Object:
    """Cuerpo cilíndrico + dos aros metálicos: se reconoce a simple vista."""
    random.seed(datos["semilla"])
    piezas = []

    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.34, depth=0.86, location=(0, 0, 0.43))
    cuerpo = bpy.context.active_object
    cuerpo.name = "barril"
    cuerpo.data.materials.append(material("madera"))
    sombreado_plano(cuerpo)
    piezas.append(cuerpo)

    for altura in (0.14, 0.72):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.365, depth=0.07, location=(0, 0, altura))
        aro = bpy.context.active_object
        aro.data.materials.append(material("metal"))
        sombreado_plano(aro)
        piezas.append(aro)

    return unir(piezas)


CONSTRUCTORES = {
    "roca": construir_roca,
    "arbol": construir_arbol,
    "arbusto": construir_arbusto,
    "barril": construir_barril,
    "animal": construir_animal,
}


def unir(piezas: list) -> bpy.types.Object:
    """Une varias piezas en un solo objeto (un GLB, un nodo, un modelo)."""
    bpy.ops.object.select_all(action="DESELECT")
    for pieza in piezas:
        pieza.select_set(True)
    bpy.context.view_layer.objects.active = piezas[0]
    bpy.ops.object.join()
    return piezas[0]


def exportar(objeto: bpy.types.Object, archivo: str) -> None:
    """Exporta la selección como GLB (malla + materiales, sin cámara)."""
    ruta = os.path.join(RUTA_SALIDA, archivo)
    bpy.ops.export_scene.gltf(
        filepath=ruta,
        export_format="GLB",
        use_selection=True,
        export_cameras=False,
        export_lights=False,
    )
    print(f"[modelos] Exportado {archivo}")


def main() -> None:
    os.makedirs(RUTA_SALIDA, exist_ok=True)
    for datos in MODELOS:
        limpiar_escena()
        constructor = CONSTRUCTORES[datos["forma"]]
        objeto = constructor(datos)
        asentar(objeto)
        exportar(objeto, datos["archivo"])
    print("[modelos] Hecho.")


if __name__ == "__main__":
    main()
