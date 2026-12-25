"""Rig de Tavi (versión escena MCP): esqueleto, pesos y las 8 animaciones.

Trabaja sobre la escena ABIERTA en Blender: el Tavi reconstruido a mano con
Blender MCP (ADR-0021), NO sobre el modelo por guion viejo de
`personaje_rig.py` (ese sigue intacto por si se necesita).

Qué hace, en orden (todo idempotente: se puede ejecutar dos veces):

  1. `acabado()`        - sombreado suave y colores en el NODO de los
                          materiales (antes el color solo estaba en la vista
                          de Blender y en el juego salía todo blanco).
  2. `reposar_modelo()` - baja los brazos a ~15° del cuerpo (la guía de
                          Isabela los lleva abiertos solo para que se vean
                          los detalles) y gira el personaje 180° para que
                          mire a −Y: el juego espera que en glTF mire a +Z
                          (vista.ts) y Blender +Y se exporta como −Z.
                          Después aplica las transformaciones a la malla
                          para que los nodos del GLB salgan con matriz
                          identidad (nada que interpretar al cargar).
  3. `construir_esqueleto()` - 20 huesos con las medidas de las piezas.
  4. `pesar()`          - cada pieza con su hueso; el torso se reparte por
                          altura (cadera → espinazo → pecho) como en el
                          pipeline aprobado.
  5. `animar()`         - reutiliza las 8 animaciones APROBADAS de
                          `personaje_rig.py` (importar, no copiar: D014).
                          El modelo actual es el ESPEJO del anterior (la
                          izquierda está a +X y no a −X), así que los giros
                          de Y y Z se invierten con `colocar_espejado`.
  6. `exportar()`       - GLB con animaciones a `public/modelos/tavi.glb`
                          (con copia de seguridad del anterior) y guarda la
                          escena en `herramientas/tavi.blend`.

Uso (raíz del proyecto, con la escena de Tavi abierta):

    blender --background herramientas/tavi.blend --python herramientas/personaje_rig_v2.py

o desde Blender MCP con `execute_blender_code` en la sesión viva.
"""

import math
import os
import shutil
import sys

import bpy
from mathutils import Matrix, Vector

CARPETA = os.path.dirname(os.path.abspath(__file__))
PROYECTO = os.path.dirname(CARPETA)
sys.path.insert(0, CARPETA)

# Las animaciones aprobadas viven en el rig viejo: se importan (no se
# copian) para que haya UNA sola fuente de verdad (D0014). Al importarse
# no se ejecuta su main(): todos los guiones tienen el guardia de arranque.
import personaje_rig as rig_aprobado

RUTA_GLB = os.path.join(PROYECTO, "public", "modelos", "tavi.glb")
RUTA_GLB_VIEJO = os.path.join(CARPETA, "tavi.glb.bak")
RUTA_BLEND = os.path.join(CARPETA, "tavi.blend")

# Brazos: grados desde la horizontal hasta colgando (la guía los lleva a
# unos 15° del cuerpo). El signo se decide con el lado de la pieza.
ANGULO_BRAZO = 75.0

# Piezas y su hueso (piezas sueltas: peso al 100 %, sin mezclas).
PIEZAS_HUESO = {
    "Tavi_Hombro_Izdo": "hombro_izq",
    "Tavi_Hombro_Dcho": "hombro_der",
    "Tavi_Brazo_Izdo": "brazo_izq",
    "Tavi_Brazo_Dcho": "brazo_der",
    "Tavi_Antebrazo_Izdo": "antebrazo_izq",
    "Tavi_Antebrazo_Dcho": "antebrazo_der",
    "Tavi_Mano_Izda": "mano_izq",
    "Tavi_Mano_Dcha": "mano_der",
    "Tavi_Cuello_Inf": "cuello",
    "Tavi_Cuello_Sup": "cuello",
    "Tavi_Cabeza": "cabeza",
    "Tavi_Capucha": "cabeza",
    "Tavi_Trenza": "cabeza",
    "Tavi_Muslo_Izdo": "muslo_izq",
    "Tavi_Rodilla_Izda": "muslo_izq",  # la rótula gira con el muslo
    "Tavi_Pantorrilla_Izda": "pantorrilla_izq",
    "Tavi_Bota_Izda": "pie_izq",
    "Tavi_Muslo_Dcho": "muslo_der",
    "Tavi_Rodilla_Dcha": "muslo_der",
    "Tavi_Pantorrilla_Dcha": "pantorrilla_der",
    "Tavi_Bota_Dcha": "pie_der",
    # Tavi_Torso va aparte: reparto por altura (ver pesar()).
}

# Reparto del torso por ALTURA: (hueso base, cortes [(hueso, altura)]).
# Las alturas son las uniones reales de los huesos: cadera/espinazo en
# 0,80 (borde de la falda) y espinazo/pecho en 1,05 (mitad del torso).
REPARTO_TORSO = ("cadera", (("espinazo", 0.80), ("pecho", 1.05)))

# Nombre, cabeza, cola, padre y si queda pegado a la cola del padre.
# Medidas sacadas de las cajas de las piezas (post-reposo): el personaje
# mira a −Y, la izquierda está en +X y la derecha en −X.
HUESOS = [
    ("raiz", (0, 0, 0), (0, 0, 0.20), None, False),
    ("cadera", (0, 0, 0.62), (0, 0, 0.80), "raiz", False),
    ("espinazo", (0, 0, 0.80), (0, 0, 1.05), "cadera", True),
    ("pecho", (0, 0, 1.05), (0, 0, 1.35), "espinazo", True),
    ("cuello", (0, 0, 1.35), (0, 0, 1.50), "pecho", True),
    ("cabeza", (0, 0, 1.50), (0, 0, 1.80), "cuello", True),
    # Brazos colgados a ~18°: el hombro va aparte para encoger sin mover
    # el pecho. Las uniones codo/muñeca están medidas sobre la malla ya
    # reposada: codo en 1,00 (solape brazo/antebrazo) y muñeca en 0,81
    # (solape antebrazo/mano), para que al girar no se abran rendijas.
    ("hombro_izq", (0.13, 0, 1.30), (0.23, 0, 1.24), "pecho", False),
    ("brazo_izq", (0.23, 0, 1.24), (0.29, 0, 1.00), "hombro_izq", True),
    ("antebrazo_izq", (0.29, 0, 1.00), (0.35, 0, 0.81), "brazo_izq", True),
    ("mano_izq", (0.35, 0, 0.81), (0.38, 0, 0.70), "antebrazo_izq", True),
    ("hombro_der", (-0.13, 0, 1.30), (-0.23, 0, 1.24), "pecho", False),
    ("brazo_der", (-0.23, 0, 1.24), (-0.29, 0, 1.00), "hombro_der", True),
    ("antebrazo_der", (-0.29, 0, 1.00), (-0.35, 0, 0.81), "brazo_der", True),
    ("mano_der", (-0.35, 0, 0.81), (-0.38, 0, 0.70), "antebrazo_der", True),
    # Piernas: cadera en el borde de la falda, tobillo en el suelo.
    ("muslo_izq", (0.12, 0, 0.80), (0.12, 0, 0.45), "cadera", False),
    ("pantorrilla_izq", (0.12, 0, 0.45), (0.12, 0, 0.10), "muslo_izq", True),
    ("pie_izq", (0.12, 0, 0.10), (0.12, -0.09, 0.03), "pantorrilla_izq", True),
    ("muslo_der", (-0.12, 0, 0.80), (-0.12, 0, 0.45), "cadera", False),
    ("pantorrilla_der", (-0.12, 0, 0.45), (-0.12, 0, 0.10), "muslo_der", True),
    ("pie_der", (-0.12, 0, 0.10), (-0.12, -0.09, 0.03), "pantorrilla_der", True),
]


# --- Utilidades ---------------------------------------------------------


def piezas() -> list:
    """Las piezas de Tavi (los planos Ref_* y la cámara no cuentan)."""
    lista = [o for o in bpy.data.objects if o.type == "MESH" and o.name.startswith("Tavi_")]
    if len(lista) != 22:
        raise RuntimeError(f"Se esperaban 22 piezas Tavi_* y hay {len(lista)}: revisa la escena")
    return lista


def centro_mundo(obj) -> Vector:
    puntos = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    return sum(puntos, Vector()) / 8.0


def extension_mundo(obj) -> Vector:
    puntos = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    xs = [p.x for p in puntos]
    ys = [p.y for p in puntos]
    zs = [p.z for p in puntos]
    return Vector((max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs)))


def asegurar_modo_objeto() -> None:
    if bpy.context.object is not None and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")


# --- 1. Acabado ---------------------------------------------------------


def acabado() -> None:
    """Sombreado suave y color real en el nodo (antes: gris en el juego)."""
    lista = piezas()
    bpy.ops.object.select_all(action="DESELECT")
    for obj in lista:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = lista[0]
    bpy.ops.object.shade_auto_smooth(angle=1.0472)  # 60°

    for obj in lista:
        for hueco in obj.material_slots:
            material = hueco.material
            if material is None or not material.use_nodes:
                continue
            bsdf = next((n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
            if bsdf is None or bsdf.inputs["Base Color"].is_linked:
                continue
            # El color de la vista (diffuse_color) es el bueno: el nodo
            # quedó gris al crearlo. Se copia una vez; después es idempotente.
            rojo, verde, azul, _alpha = material.diffuse_color
            bsdf.inputs["Base Color"].default_value = (rojo, verde, azul, 1.0)
    print("[rig-v2] Acabado: sombreado suave y colores en el nodo.")


# --- 2. Reposo del modelo ----------------------------------------------


def reposar_modelo() -> None:
    """Baja los brazos y gira el personaje para mirar a −Y (idempotente)."""
    # Brazos: si la pieza es más ancha que alta, sigue en T.
    brazos = {
        "Izdo": ("Tavi_Brazo_Izdo", "Tavi_Antebrazo_Izdo", "Tavi_Mano_Izda"),
        "Dcho": ("Tavi_Brazo_Dcho", "Tavi_Antebrazo_Dcho", "Tavi_Mano_Dcha"),
    }
    for nombres in brazos.values():
        brazo = bpy.data.objects[nombres[0]]
        ext = extension_mundo(brazo)
        if ext.x <= ext.z:
            continue  # ya está colgando
        lado_x = centro_mundo(brazo).x
        signo = 1.0 if lado_x > 0 else -1.0
        pivote = Matrix.Translation((0.25 * signo, 0.0, 1.2))
        giro = Matrix.Rotation(math.radians(ANGULO_BRAZO * signo), 4, "Y")
        transformada = pivote @ giro @ pivote.inverted()
        for nombre in nombres:
            obj = bpy.data.objects[nombre]
            obj.matrix_world = transformada @ obj.matrix_world
        print(f"[rig-v2] Brazos bajados ({nombres[0].rsplit('_', 1)[-1]}).")

    # Giro de 180°: la trenza (atrás) pasa de −Y a +Y = el personaje
    # queda mirando a −Y, que es lo que espera el juego.
    trenza = bpy.data.objects["Tavi_Trenza"]
    if centro_mundo(trenza).y < 0:
        giro = Matrix.Rotation(math.pi, 4, "Z")
        for obj in piezas():
            obj.matrix_world = giro @ obj.matrix_world
        print("[rig-v2] Personaje girado 180°: mira a −Y.")

    # Apliar transformaciones a la malla: los nodos del GLB quedan con
    # matriz identidad y no hay discusión al cargarlos en three.js.
    bpy.ops.object.select_all(action="DESELECT")
    lista = piezas()
    for obj in lista:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = lista[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)


# --- 3. Esqueleto -------------------------------------------------------


def construir_esqueleto():
    """Crea el brazo con las medidas de HUESOS y lo deja en modo objeto."""
    armadura = bpy.data.armatures.new("esqueleto_tavi")
    objeto = bpy.data.objects.new("tavi_rig", armadura)
    bpy.context.scene.collection.objects.link(objeto)
    bpy.context.view_layer.objects.active = objeto
    bpy.ops.object.mode_set(mode="EDIT")
    for nombre, cabeza, cola, padre, conectado in HUESOS:
        hueso = armadura.edit_bones.new(nombre)
        hueso.head = cabeza
        hueso.tail = cola
        if padre is not None:
            hueso.parent = armadura.edit_bones[padre]
            hueso.use_connect = conectado
    # La raíz está en el suelo y no deforma (si no, arrastraría las suelas).
    armadura.edit_bones["raiz"].use_deform = False
    bpy.ops.object.mode_set(mode="OBJECT")
    print(f"[rig-v2] Esqueleto: {len(armadura.bones)} huesos.")
    return objeto


# --- 4. Pesos -----------------------------------------------------------


def pesar_torso(obj, armadura) -> None:
    """Reparte el torso por altura entre cadera, espinazo y pecho."""
    base, cortes = REPARTO_TORSO
    grupos = {}
    for vertice in obj.data.vertices:
        altura = (obj.matrix_world @ vertice.co).z
        reparto = rig_aprobado.interpolar(altura, base, cortes)
        for nombre, peso in reparto.items():
            grupo = grupos.get(nombre)
            if grupo is None:
                grupo = obj.vertex_groups.new(name=nombre)
                grupos[nombre] = grupo
            grupo.add([vertice.index], peso, "REPLACE")
    obj.parent = armadura
    modificador = obj.modifiers.new(name="esqueleto", type="ARMATURE")
    modificador.object = armadura


def pesar(lista, armadura) -> None:
    """Pega cada pieza a su hueso (pesos por pieza, como el rig aprobado)."""
    for obj in lista:
        if obj.name == "Tavi_Torso":
            pesar_torso(obj, armadura)
            continue
        destino = PIEZAS_HUESO.get(obj.name)
        if destino is None:
            raise RuntimeError(f"La pieza «{obj.name}» no tiene hueso en PIEZAS_HUESO")
        grupo = obj.vertex_groups.new(name=destino)
        grupo.add([v.index for v in obj.data.vertices], 1.0, "REPLACE")
        obj.parent = armadura
        modificador = obj.modifiers.new(name="esqueleto", type="ARMATURE")
        modificador.object = armadura
    print(f"[rig-v2] {len(lista)} piezas pegadas al esqueleto.")


def limpiar_rig_previo() -> None:
    """Quita un rig anterior para poder re-ejecutar el guion sin duplicar."""
    viejo = bpy.data.objects.get("tavi_rig")
    if viejo is None:
        return
    for obj in piezas():
        for modificador in list(obj.modifiers):
            if modificador.type == "ARMATURE":
                obj.modifiers.remove(modificador)
        obj.parent = None
        for grupo in list(obj.vertex_groups):
            obj.vertex_groups.remove(grupo)
    armadura = viejo.data
    bpy.data.objects.remove(viejo, do_unlink=True)
    if armadura.users == 0:
        bpy.data.armatures.remove(armadura)
    for nombre, _funcion in rig_aprobado.ACCIONES:
        accion = bpy.data.actions.get(nombre)
        if accion is not None:
            bpy.data.actions.remove(accion)
    print("[rig-v2] Rig anterior retirado.")


# --- 5. Animaciones -----------------------------------------------------


def animar(armadura) -> None:
    """Las 8 acciones aprobadas, con los giros espejados (ver docstring).

    `colocar` convierte giros del mundo a ejes locales con la matriz de
    descanso del hueso. El espejo x→−x deja los giros de X igual e invierte
    Y y Z (y el desplazamiento en X), así que este envoltorio aplica esa
    regla y el resto del código aprobado no se toca.
    """
    colocar_original = rig_aprobado.colocar

    def colocar_espejado(hueso, giras=(), desplazamiento=(0.0, 0.0, 0.0)):
        giras_espejo = tuple(
            (eje, -angulo if eje in ("Y", "Z") else angulo) for eje, angulo in giras
        )
        dx, dy, dz = desplazamiento
        colocar_original(hueso, giras_espejo, (-dx, dy, dz))

    rig_aprobado.colocar = colocar_espejado
    try:
        rig_aprobado.animar(armadura)
    finally:
        rig_aprobado.colocar = colocar_original


# --- 6. Exportación -----------------------------------------------------


def exportar() -> None:
    """GLB con animaciones; antes se guarda copia del GLB actual."""
    if os.path.exists(RUTA_GLB):
        shutil.copy2(RUTA_GLB, RUTA_GLB_VIEJO)
        print(f"[rig-v2] Copia de seguridad del GLB: {RUTA_GLB_VIEJO}")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in piezas():
        obj.select_set(True)
    armadura = bpy.data.objects["tavi_rig"]
    armadura.select_set(True)
    bpy.context.view_layer.objects.active = armadura

    argumentos = {
        "filepath": RUTA_GLB,
        "export_format": "GLB",
        "use_selection": True,
    }
    # Estos nombres cambian entre versiones de Blender: solo se pasan
    # los que existen en esta.
    disponibles = set(bpy.ops.export_scene.gltf.get_rna_type().properties.keys())
    if "export_animations" in disponibles:
        argumentos["export_animations"] = True
    if "export_animation_mode" in disponibles:
        argumentos["export_animation_mode"] = "ACTIONS"  # una acción = un clip
    if "export_skins" in disponibles:
        argumentos["export_skins"] = True
    if "export_apply" in disponibles:
        argumentos["export_apply"] = False  # no quemar el esqueleto
    bpy.ops.export_scene.gltf(**argumentos)
    tamano = os.path.getsize(RUTA_GLB) // 1024
    print(f"[rig-v2] GLB exportado: {RUTA_GLB} ({tamano} KB)")


# --- main ---------------------------------------------------------------


def main() -> None:
    asegurar_modo_objeto()
    acabado()
    reposar_modelo()
    limpiar_rig_previo()
    armadura = construir_esqueleto()
    lista = piezas()
    pesar(lista, armadura)
    animar(armadura)

    for nombre, _funcion in rig_aprobado.ACCIONES:
        accion = bpy.data.actions.get(nombre)
        if accion is None:
            raise RuntimeError(f"No se creó la acción «{nombre}»")
        inicio, fin = accion.frame_range
        print(f"[rig-v2] Acción «{nombre}»: {inicio:.0f}→{fin:.0f}")

    exportar()
    bpy.ops.wm.save_as_mainfile(filepath=RUTA_BLEND)
    print(f"[rig-v2] Escena guardada: {RUTA_BLEND}")
    print("[rig-v2] Hecho.")


if __name__ == "__main__":
    main()
