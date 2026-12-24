"""Genera la hoja de referencia del personaje blockout y sus posas.

Modela por código el personaje base cartoon (~5 cabezas, 1,70 m, las
medidas de CONFIG.alturaJugador) con manos con dedos y pies con zapatos.
Lo renderiza en tres vistas (frente, lateral y tres cuartos) y monta un
esqueleto de vacíos con cuatro acciones en la línea de tiempo: respirar,
andar, correr y saltar.

Es el paso 1 del pipeline de la S03 (Opción 1, ADR pendiente): bloque →
forma → retopo → UVs → textura → rig → GLB.

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/personaje_bloque.py -- --boceto
    blender --background --factory-startup --python herramientas/personaje_bloque.py -- --posas
    blender --background --factory-startup --python herramientas/personaje_bloque.py

Sin banderas hace el render final con Cycles. Con `--boceto` dibuja el
turnaround y con `--posas` las cuatro posas, ambos con Workbench
(sólido, en segundos). Siempre guarda el `.blend` para poderlo modificar
a mano en Blender (barra espaciadora = reproducir la animación).

Salida:

    capturas/boceto-personaje.png                     (con --boceto)
    capturas/posas/respirar.png (y andar, correr, saltar)  (con --posas)
    capturas/referencia-personaje-estilo.png          (render final)
    herramientas/personaje-bloque.blend
"""

import math
import os
import sys

import bpy

# Medidas del personaje: las mismas que el juego (src/config.ts).
ALTO_JUGADOR = 1.70
RUTA_SALIDA = os.path.join(os.getcwd(), "capturas", "referencia-personaje-estilo.png")
RUTA_BOCETO = os.path.join(os.getcwd(), "capturas", "boceto-personaje.png")
RUTA_POSAS = os.path.join(os.getcwd(), "capturas", "posas")
RUTA_BLEND = os.path.join(os.getcwd(), "herramientas", "personaje-bloque.blend")

# Paleta: 3-5 colores por atuendo + un acento (criterio de la §1 de
# docs/referencias-s03-personaje.md). El pantalón se oscurece para que no
# se confunda con la faja (nota 3 del boceto anterior).
CORAL = (0.85, 0.35, 0.20)  # túnica y capucha
TEAL = (0.10, 0.55, 0.55)  # faja
OSCURO = (0.03, 0.13, 0.17)  # pantalón
PIEL = (0.95, 0.76, 0.60)  # cara, manos y brazos
MARRON = (0.35, 0.22, 0.12)  # zapatos
ORO = (0.95, 0.75, 0.20)  # amuleto
NEGRO = (0.02, 0.02, 0.02)  # ojos
CIELO = (0.82, 0.82, 0.84)  # fondo neutro de hoja de referencia
SUELO = (0.88, 0.88, 0.90)

# Articulaciones del esqueleto (posición de cada vacío en el mundo).
ARTICULACIONES = {
    "cuerpo": (0.0, 0.0, 0.0),
    "tronco": (0.0, 0.0, 0.85),
    "cuello": (0.0, 0.0, 1.31),
    "hombro_izq": (-0.235, 0.0, 1.16),
    "hombro_der": (0.235, 0.0, 1.16),
    "cadera_izq": (-0.10, 0.0, 0.75),
    "cadera_der": (0.10, 0.0, 0.75),
}


def borrar_escena() -> None:
    """Vacía el fichero de escena (modo background no tiene panel de outliner)."""
    for objeto in list(bpy.data.objects):
        bpy.data.objects.remove(objeto, do_unlink=True)
    for coleccion in (bpy.data.meshes, bpy.data.materials, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
        for elemento in list(coleccion):
            if elemento.users == 0:
                coleccion.remove(elemento)
    for coleccion in list(bpy.data.collections):
        bpy.data.collections.remove(coleccion)


def material(nombre: str, rgb: tuple[float, float, float], rugosidad: float = 0.9) -> bpy.types.Material:
    """Material PBR sencillo y mate: la base del look pintado a mano."""
    mat = bpy.data.materials.get(nombre) or bpy.data.materials.new(nombre)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf is None:
        raise RuntimeError("El material no tiene nodo Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Roughness"].default_value = rugosidad
    # Color de vista: lo que pinta el boceto de Workbench.
    mat.diffuse_color = (*rgb, 1.0)
    return mat


def colocar(objeto: bpy.types.Object, mat: bpy.types.Material, nombre: str) -> bpy.types.Object:
    """Asigna material y nombre a una malla recién creada."""
    objeto.name = nombre
    objeto.data.materials.clear()
    objeto.data.materials.append(mat)
    return objeto


def esfera(
    nombre: str,
    xyz: tuple[float, float, float],
    radio: float,
    mat: bpy.types.Material,
    escala: tuple[float, float, float] | None = None,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(radius=radio, segments=24, ring_count=16, location=xyz)
    objeto = colocar(bpy.context.active_object, mat, nombre)
    if escala is not None:
        objeto.scale = escala
    return objeto


def caja(nombre: str, xyz: tuple[float, float, float], escala: tuple[float, float, float], mat: bpy.types.Material) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=xyz)
    objeto = bpy.context.active_object
    objeto.scale = escala
    return colocar(objeto, mat, nombre)


def cilindro(
    nombre: str,
    xyz: tuple[float, float, float],
    radio: float,
    altura: float,
    mat: bpy.types.Material,
    rotacion: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(radius=radio, depth=altura, vertices=20, location=xyz, rotation=rotacion)
    return colocar(bpy.context.active_object, mat, nombre)


def construir_personaje(prefijo: str) -> dict[str, list[bpy.types.Object]]:
    """Bloque del personaje: ~5 cabezas, 1,70 m de alto.

    Orientación: mira hacia -Y (hacia la cámara). Las piezas se apilan
    desde los pies (z=0) hasta la coronilla (z=1,70) y se agrupan por la
    articulación que las moverá en la animación.
    """
    grupos: dict[str, list[bpy.types.Object]] = {nombre: [] for nombre in ARTICULACIONES}

    def add(grupo: str, objeto: bpy.types.Object) -> None:
        objeto.name = f"{prefijo}_{objeto.name}"
        grupos[grupo].append(objeto)

    mat_tunica = material("tunica", CORAL)
    mat_faja = material("faja", TEAL)
    mat_pantalon = material("pantalon", OSCURO)
    mat_piel = material("piel", PIEL)
    mat_zapatos = material("zapatos", MARRON)
    mat_ojos = material("ojos", NEGRO, rugosidad=0.4)
    mat_oro = material("oro", ORO, rugosidad=0.3)

    # Zapatos y piernas (0 → 0,60). El zapato va por piezas: suela y
    # puntera redondeada, para que se lea como calzado y no como caja.
    for lado, x in (("izq", -0.10), ("der", 0.10)):
        add(f"cadera_{lado}", caja(f"suela_{lado}", (x, 0.03, 0.02), (0.14, 0.26, 0.04), mat_zapatos))
        add(f"cadera_{lado}", caja(f"zapato_{lado}", (x, 0.02, 0.055), (0.13, 0.22, 0.06), mat_zapatos))
        add(f"cadera_{lado}", esfera(f"puntera_{lado}", (x, -0.09, 0.055), 0.065, mat_zapatos, escala=(0.95, 1.0, 0.75)))
        add(f"cadera_{lado}", cilindro(f"pierna_{lado}", (x, 0.0, 0.34), 0.075, 0.52, mat_pantalon))

    # Falda de la túnica (0,61 → 0,79): va con las caderas.
    bpy.ops.mesh.primitive_cone_add(radius1=0.24, radius2=0.19, depth=0.18, vertices=20, location=(0.0, 0.0, 0.70))
    add("cuerpo", colocar(bpy.context.active_object, mat_tunica, "falda"))

    # Torso, faja, amuleto y cuello (0,79 → 1,31): van con el tronco.
    add("tronco", caja("torso", (0.0, 0.0, 1.00), (0.40, 0.26, 0.42), mat_tunica))
    add("tronco", caja("faja", (0.0, 0.0, 0.87), (0.42, 0.28, 0.07), mat_faja))
    add("tronco", esfera("amuleto", (0.0, -0.135, 1.10), 0.038, mat_oro))
    add("tronco", cilindro("cuello", (0.0, 0.0, 1.26), 0.055, 0.10, mat_piel))

    # Hombros, brazos y manos con dedos (1,16 → 0,66). Los brazos se
    # sacan del torso (x=±0,275 con torso de ±0,20) para que se vean de
    # lado, que era la nota 2 del boceto anterior.
    for lado, x_hombro, giro in (("izq", -0.235, 10), ("der", 0.235, -10)):
        grupo = f"hombro_{lado}"
        sentido = -1.0 if lado == "izq" else 1.0
        x_brazo = x_hombro + 0.04 * sentido
        add(grupo, esfera(f"hombro_{lado}", (x_hombro, 0.0, 1.16), 0.085, mat_tunica))
        add(grupo, cilindro(f"brazo_{lado}", (x_brazo, 0.0, 0.98), 0.05, 0.36, mat_piel, (0.0, math.radians(giro), 0.0)))
        x_mano = x_brazo + 0.025 * sentido
        add(grupo, caja(f"mano_{lado}", (x_mano, 0.0, 0.775), (0.09, 0.05, 0.09), mat_piel))
        for i, dx in enumerate((-0.030, -0.010, 0.010, 0.030)):
            add(grupo, caja(f"dedo_{lado}_{i}", (x_mano + dx, 0.0, 0.695), (0.018, 0.022, 0.07), mat_piel))
        # El pulgar apunta hacia dentro (hacia el cuerpo).
        x_pulgar = x_mano - 0.048 * sentido
        add(grupo, caja(f"pulgar_{lado}", (x_pulgar, -0.015, 0.76), (0.02, 0.02, 0.055), mat_piel))

    # Cabeza y capucha (1,34 → 1,70). La capucha va hacia atrás (y=+0,08)
    # para que la cara sobresalga de perfil (nota 1 del boceto anterior).
    add("cuello", esfera("cabeza", (0.0, -0.03, 1.50), 0.165, mat_piel))
    add("cuello", esfera("capucha", (0.0, 0.08, 1.525), 0.175, mat_tunica))
    add("cuello", esfera("ojo_izq", (-0.06, -0.175, 1.52), 0.026, mat_ojos))
    add("cuello", esfera("ojo_der", (0.06, -0.175, 1.52), 0.026, mat_ojos))

    return grupos


def anadir_rotulo(texto: str, xyz: tuple[float, float, float], nombre: str, giro_z: float = 0.0) -> bpy.types.Object:
    """Rótulo de una vista (Frente / Lateral / 3/4) o de una posa."""
    bpy.ops.object.text_add(location=xyz, rotation=(math.radians(90), 0.0, giro_z))
    objeto = bpy.context.active_object
    objeto.name = nombre
    objeto.data.body = texto
    objeto.data.align_x = "CENTER"
    objeto.data.size = 0.22
    objeto.data.materials.append(material("rotulos", (0.15, 0.15, 0.18), rugosidad=1.0))
    return objeto


def mover_a_coleccion(objeto: bpy.types.Object, nombre: str) -> None:
    """Mueve un objeto a la colección indicada (cámara, luces, piezas...)."""
    coleccion = bpy.data.collections[nombre]
    coleccion.objects.link(objeto)
    for otra in list(objeto.users_collection):
        if otra is not coleccion:
            otra.objects.unlink(objeto)


def preparar_escena() -> None:
    """Cámara ortográfica, luz suave, fondo neutro y las 3 colecciones.

    Las colecciones separan lo que se dibuja en cada render: el
    turnaround (3 vistas estáticas), el personaje animado y el resto
    (cámara, luz y suelo, que se ven en los dos).
    """
    escena = bpy.context.scene
    for nombre in ("escena", "turnaround", "animacion"):
        if nombre not in bpy.data.collections:
            escena.collection.children.link(bpy.data.collections.new(nombre))

    bpy.ops.object.camera_add(location=(0.0, -7.0, 1.0), rotation=(math.radians(90), 0.0, 0.0))
    camara = bpy.context.active_object
    camara.name = "camara"
    camara.data.type = "ORTHO"
    camara.data.ortho_scale = 5.6
    escena.camera = camara
    mover_a_coleccion(camara, "escena")

    bpy.ops.object.light_add(type="SUN", location=(3.0, -4.0, 6.0), rotation=(math.radians(45), math.radians(15), math.radians(25)))
    sol = bpy.context.active_object
    sol.name = "sol"
    sol.data.energy = 3.0
    sol.data.angle = math.radians(15)  # sombras suaves
    mover_a_coleccion(sol, "escena")

    mundo = bpy.data.worlds.new("hoja") if escena.world is None else escena.world
    escena.world = mundo
    mundo.color = CIELO  # Workbench usa este color plano (el de nodos es para Cycles)
    mundo.use_nodes = True
    fondo = mundo.node_tree.nodes.get("Background")
    if fondo is not None:
        fondo.inputs["Color"].default_value = (*CIELO, 1.0)
        fondo.inputs["Strength"].default_value = 0.9

    # Suelo infinito del mismo tono que el fondo (sin costura).
    bpy.ops.mesh.primitive_plane_add(size=40.0, location=(0.0, 0.0, 0.0))
    suelo = colocar(bpy.context.active_object, material("suelo", SUELO, rugosidad=1.0), "suelo")
    mover_a_coleccion(suelo, "escena")


def vacio(nombre: str, xyz: tuple[float, float, float]) -> bpy.types.Object:
    """Articulación del esqueleto: un vacío que gira sobre su propia posición."""
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=xyz)
    objeto = bpy.context.active_object
    objeto.name = nombre
    objeto.empty_display_size = 0.12
    return objeto


def montar_esqueleto(grupos: dict[str, list[bpy.types.Object]]) -> dict[str, bpy.types.Object]:
    """Crea las articulaciones y cuelga cada grupo de piezas de la suya.

    No hay pesos ni deformación: el bloque es rígido, así que basta con
    colgar las piezas del vacío (padre-hijo) para que roten con él.
    """
    huesos = {nombre: vacio(nombre, xyz) for nombre, xyz in ARTICULACIONES.items()}
    bpy.context.view_layer.update()

    # Jerarquía: el tronco cuelga del cuerpo; cuello y hombros, del
    # tronco; las caderas, del cuerpo.
    jerarquia = (
        ("tronco", "cuerpo"),
        ("cuello", "tronco"),
        ("hombro_izq", "tronco"),
        ("hombro_der", "tronco"),
        ("cadera_izq", "cuerpo"),
        ("cadera_der", "cuerpo"),
    )
    for hijo, padre in jerarquia:
        huesos[hijo].parent = huesos[padre]
        huesos[hijo].matrix_parent_inverse = huesos[padre].matrix_world.inverted()

    for grupo, piezas in grupos.items():
        articulacion = huesos[grupo]
        for pieza in piezas:
            pieza.parent = articulacion
            pieza.matrix_parent_inverse = articulacion.matrix_world.inverted()
            mover_a_coleccion(pieza, "animacion")

    for hueso in huesos.values():
        mover_a_coleccion(hueso, "animacion")
    return huesos


def guardar(articulacion: bpy.types.Object, fotograma: int, rot: tuple[float, float, float] | None = None, despl: tuple[float, float, float] | None = None) -> None:
    """Fija una rotación/desplazamiento de la articulación en un fotograma."""
    if rot is not None:
        articulacion.rotation_euler = rot
        articulacion.keyframe_insert("rotation_euler", frame=fotograma)
    if despl is not None:
        articulacion.location = despl
        articulacion.keyframe_insert("location", frame=fotograma)


def posa(
    huesos: dict[str, bpy.types.Object],
    fotograma: int,
    piernas: tuple[float, float] = (0.0, 0.0),
    brazos: tuple[float, float] = (0.0, 0.0),
    tronco: float = 0.0,
    cabeza: float = 0.0,
    z: float = 0.0,
    cuello_z: float = 0.0,
) -> None:
    """Posa completa del personaje en un fotograma (todas las articulaciones).

    Signos: giro positivo en X mueve la extremidad hacia atrás (+Y); el
    personaje mira a -Y, así que valor negativo = adelante.
    """
    guardar(huesos["cadera_izq"], fotograma, rot=(piernas[0], 0.0, 0.0))
    guardar(huesos["cadera_der"], fotograma, rot=(piernas[1], 0.0, 0.0))
    guardar(huesos["hombro_izq"], fotograma, rot=(brazos[0], 0.0, 0.0))
    guardar(huesos["hombro_der"], fotograma, rot=(brazos[1], 0.0, 0.0))
    guardar(huesos["tronco"], fotograma, rot=(tronco, 0.0, 0.0))
    guardar(huesos["cuello"], fotograma, rot=(cabeza, 0.0, 0.0), despl=(0.0, 0.0, 1.31 + cuello_z))
    guardar(huesos["cuerpo"], fotograma, despl=(0.0, 0.0, z))


def animar(huesos: dict[str, bpy.types.Object]) -> None:
    """Las 4 acciones de la S03 en una sola línea de tiempo (1-253).

    Fotograma de arranque de cada acción: 1 respirar · 61 andar ·
    133 correr · 200 saltar (marcadores en la línea de tiempo).
    """
    escena = bpy.context.scene
    escena.frame_start = 1
    escena.frame_end = 253

    # Respirar: pecho sube y baja en bucle de 30 fotogramas.
    posa(huesos, 1)
    posa(huesos, 30, tronco=-0.035, brazos=(0.06, 0.06), cuello_z=0.012)
    posa(huesos, 60)

    # Andar: dos pasos con brazos contrarios al de la pierna.
    posa(huesos, 61, piernas=(-0.42, 0.42), brazos=(0.35, -0.35), tronco=0.06, z=0.01)
    posa(huesos, 79, piernas=(-0.05, 0.05), brazos=(0.05, -0.05), tronco=0.06, z=0.045)
    posa(huesos, 97, piernas=(0.42, -0.42), brazos=(-0.35, 0.35), tronco=0.06, z=0.01)
    posa(huesos, 115, tronco=0.06, z=0.045)
    posa(huesos, 129)

    # Correr: zancada más larga, inclinación hacia delante y rebote más
    # alto (hay un momento sin apoyo en los fotogramas 148 y 178).
    posa(huesos, 133, piernas=(-0.70, 0.70), brazos=(0.90, -0.90), tronco=0.22, z=0.02)
    posa(huesos, 148, piernas=(-0.10, 0.10), brazos=(0.10, -0.10), tronco=0.22, z=0.10)
    posa(huesos, 163, piernas=(0.70, -0.70), brazos=(-0.90, 0.90), tronco=0.22, z=0.02)
    posa(huesos, 178, piernas=(-0.10, 0.10), brazos=(0.10, -0.10), tronco=0.22, z=0.10)
    posa(huesos, 193, piernas=(-0.70, 0.70), brazos=(0.90, -0.90), tronco=0.22, z=0.02)

    # Saltar: preparación (agachado), despegue, pico con piernas
    # recogidas, aterrizaje y vuelta a la posición de reposo.
    posa(huesos, 200, piernas=(0.50, 0.50), brazos=(-0.70, -0.70), tronco=0.30, z=-0.10)
    posa(huesos, 212, piernas=(-0.20, -0.20), brazos=(-2.40, -2.40), tronco=0.12, z=0.18)
    posa(huesos, 225, piernas=(-0.90, -0.90), brazos=(-2.60, -2.60), tronco=0.05, z=0.42)
    posa(huesos, 240, piernas=(0.50, 0.50), brazos=(-0.60, -0.60), tronco=0.30, z=-0.08)
    posa(huesos, 253)

    for etiqueta, fotograma in (("respirar", 1), ("andar", 61), ("correr", 133), ("saltar", 200)):
        escena.timeline_markers.new(etiqueta, frame=fotograma)

    escena.frame_set(1)


def configurar_render(boceto: bool, ancho: int, alto: int, salida: str) -> None:
    """Boceto con Workbench (rápido) o render final con Cycles en CPU."""
    escena = bpy.context.scene
    if boceto:
        escena.render.engine = "BLENDER_WORKBENCH"
        # Paleta plana: usa el color de vista de cada material, sin luces.
        escena.display.shading.light = "FLAT"
        escena.display.shading.color_type = "MATERIAL"
    else:
        escena.render.engine = "CYCLES"
        escena.cycles.device = "CPU"
        escena.cycles.samples = 48
        escena.cycles.use_denoising = True
        escena.render.film_transparent = False
    escena.render.resolution_x = ancho
    escena.render.resolution_y = alto
    escena.render.image_settings.file_format = "PNG"
    escena.render.filepath = salida


def visibles(oculta_turnaround: bool) -> None:
    """Alterna qué colección se dibuja: turnaround o personaje animado."""
    bpy.data.collections["turnaround"].hide_render = oculta_turnaround
    bpy.data.collections["animacion"].hide_render = not oculta_turnaround


def render_boceto() -> None:
    """Turnaround de 3 vistas con Workbench (segundos, no minutos)."""
    configurar_render(boceto=True, ancho=960, alto=400, salida=RUTA_BOCETO)
    visibles(oculta_turnaround=False)
    print(f"[personaje-bloque] Boceto en {RUTA_BOCETO} ...")
    bpy.ops.render.render(write_still=True)


def render_posas() -> None:
    """Una imagen por acción: respirar, andar, correr y saltar.

    Se mira de tres cuartos: de frente el paso y la zancada se mueven
    hacia la cámara y casi no se notan (se ven aplastados).
    """
    os.makedirs(RUTA_POSAS, exist_ok=True)
    configurar_render(boceto=True, ancho=480, alto=560, salida=os.path.join(RUTA_POSAS, "respirar.png"))
    visibles(oculta_turnaround=True)
    camara = bpy.context.scene.camera
    camara.location = (4.95, -4.95, 1.0)
    camara.rotation_euler = (math.radians(90), 0.0, math.radians(45))
    camara.data.ortho_scale = 2.6  # encuadre apretado: solo el personaje

    fotogramas = ((30, "respirar"), (90, "andar"), (160, "correr"), (225, "saltar"))
    rotulos = {obj.name: obj for obj in bpy.data.objects if obj.name.startswith("posa_")}
    for fotograma, nombre in fotogramas:
        bpy.context.scene.frame_set(fotograma)
        for rotulo in rotulos.values():
            rotulo.hide_render = rotulo.name != f"posa_{nombre}"
        bpy.context.scene.render.filepath = os.path.join(RUTA_POSAS, f"{nombre}.png")
        print(f"[personaje-bloque] Posa {nombre} (fotograma {fotograma}) ...")
        bpy.ops.render.render(write_still=True)

    bpy.context.scene.frame_set(1)
    camara.location = (0.0, -7.0, 1.0)
    camara.rotation_euler = (math.radians(90), 0.0, 0.0)
    camara.data.ortho_scale = 5.6
    visibles(oculta_turnaround=False)


def render_final() -> None:
    """Render de la hoja con Cycles: la que se enseña como referencia."""
    configurar_render(boceto=False, ancho=1600, alto=640, salida=RUTA_SALIDA)
    visibles(oculta_turnaround=False)
    print(f"[personaje-bloque] Render en {RUTA_SALIDA} ...")
    bpy.ops.render.render(write_still=True)


def banderas() -> set[str]:
    """Lee las banderas de tras `--` en la línea de comandos de Blender."""
    if "--" not in sys.argv:
        return set()
    return {argumento for argumento in sys.argv[sys.argv.index("--") + 1 :] if argumento.startswith("--")}


def main() -> None:
    opciones = banderas()
    borrar_escena()
    preparar_escena()

    # Las 3 vistas estáticas del turnaround: frente, lateral y 3/4.
    vistas = (("Frente", -1.7, 0.0), ("Lateral", 0.0, math.radians(90)), ("3/4", 1.7, math.radians(-40)))
    for texto, desplazamiento, giro in vistas:
        grupos = construir_personaje(texto)
        for pieza in (pieza for lista in grupos.values() for pieza in lista):
            pieza.location.x += desplazamiento
            # Giro alrededor del centro del personaje (x = desplazamiento).
            x_local = pieza.location.x - desplazamiento
            y_local = pieza.location.y
            pieza.location.x = desplazamiento + x_local * math.cos(giro) - y_local * math.sin(giro)
            pieza.location.y = x_local * math.sin(giro) + y_local * math.cos(giro)
            pieza.rotation_euler.z += giro
            mover_a_coleccion(pieza, "turnaround")
        mover_a_coleccion(anadir_rotulo(texto, (desplazamiento, 0.0, 2.05), f"vista_{texto}"), "turnaround")

    # El personaje animado, con esqueleto y las 4 acciones.
    animado = construir_personaje("anim")
    huesos = montar_esqueleto(animado)
    animar(huesos)
    for texto, nombre in (("Respirar", "respirar"), ("Andar", "andar"), ("Correr", "correr"), ("Saltar", "saltar")):
        rotulo = anadir_rotulo(texto, (0.0, 0.0, 1.98), f"posa_{nombre}", giro_z=math.radians(45))
        rotulo.data.size = 0.16
        mover_a_coleccion(rotulo, "animacion")

    visibles(oculta_turnaround=False)
    os.makedirs(os.path.dirname(RUTA_BLEND), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=RUTA_BLEND)
    print(f"[personaje-bloque] Fichero guardado para editar en Blender: {RUTA_BLEND}")

    if "--posas" in opciones:
        render_posas()
    elif "--boceto" in opciones:
        render_boceto()
    else:
        render_final()
    print("[personaje-bloque] Hecho.")


if __name__ == "__main__":
    main()


