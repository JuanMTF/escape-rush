"""Rig de Tavi: esqueleto, pesos automáticos y ocho animaciones.

Por qué está así:

· Los huesos se colocan con las medidas reales de las piezas (cajas de
  personaje_tavi), no a ojo: la cadera cae en el borde de la falda, la
  rodilla en la mitad de la pierna, el codo en la mitad del brazo.
· Las poses se describen con GIROS EN EJES DEL MUNDO ("muslo 25° hacia
  delante") en vez de ejes locales: el roll de cada hueso deja de ser
  un problema y el guion se lee sin dibujar nada.
· Las animaciones son procedurales (fórmulas y fotogramas clave): no
  hay trabajo manual y cualquier cambio se regenera ejecutando esto.

Uso:
    blender --background --factory-startup --python herramientas/personaje_rig.py
"""

import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.join(os.getcwd(), "herramientas"))
import personaje_bloque as bloque
import personaje_textura as texto
import personaje_tavi as tavi

CARPETA_CAPTURAS = os.path.join(os.getcwd(), "capturas")

# Nombre, cabeza, cola, padre y si queda pegado a la cola del padre.
# El personaje mira a −Y: "adelante" es −Y y "arriba" es +Z.
HUESOS = [
    ("raiz", (0, 0, 0), (0, 0, 0.20), None, False),
    ("cadera", (0, 0, 0.62), (0, 0, 0.80), "raiz", False),
    ("espinazo", (0, 0, 0.80), (0, 0, 1.00), "cadera", True),
    ("pecho", (0, 0, 1.00), (0, 0, 1.21), "espinazo", True),
    ("cuello", (0, 0, 1.21), (0, 0, 1.33), "pecho", True),
    ("cabeza", (0, 0, 1.33), (0, 0, 1.62), "cuello", True),
    # El hombro va aparte para poder encoger el brazo sin mover el pecho.
    ("hombro_izq", (-0.13, 0, 1.17), (-0.22, 0, 1.15), "pecho", False),
    ("brazo_izq", (-0.22, 0, 1.15), (-0.28, 0, 0.98), "hombro_izq", True),
    ("antebrazo_izq", (-0.28, 0, 0.98), (-0.31, 0, 0.82), "brazo_izq", True),
    ("mano_izq", (-0.31, 0, 0.82), (-0.34, 0, 0.71), "antebrazo_izq", True),
    ("hombro_der", (0.13, 0, 1.17), (0.22, 0, 1.15), "pecho", False),
    ("brazo_der", (0.22, 0, 1.15), (0.28, 0, 0.98), "hombro_der", True),
    ("antebrazo_der", (0.28, 0, 0.98), (0.31, 0, 0.82), "brazo_der", True),
    ("mano_der", (0.31, 0, 0.82), (0.34, 0, 0.71), "antebrazo_der", True),
    ("muslo_izq", (-0.10, 0, 0.60), (-0.10, 0, 0.34), "cadera", False),
    ("pantorrilla_izq", (-0.10, 0, 0.34), (-0.10, 0, 0.10), "muslo_izq", True),
    ("pie_izq", (-0.10, 0, 0.10), (-0.10, -0.09, 0.03), "pantorrilla_izq", True),
    ("muslo_der", (0.10, 0, 0.60), (0.10, 0, 0.34), "cadera", False),
    ("pantorrilla_der", (0.10, 0, 0.34), (0.10, 0, 0.10), "muslo_der", True),
    ("pie_der", (0.10, 0, 0.10), (0.10, -0.09, 0.03), "pantorrilla_der", True),
]

# --- Pesos de la malla ------------------------------------------------
# El peso automático (por calor) no sabe qué hacer con piezas sueltas:
# la nariz acabó un 90 % pegada al cuello y la falda movía las manos.
# Así que el reparto es aquí, a mano y con criterio: cada pieza va con
# el hueso que le toca. Si aparece una pieza nueva sin asignar, el
# guion se para en vez de dejarla sin hueso.
PESOS: dict[str, str] = {
    # Cabeza: todo lo que asoma por encima del cuello.
    "tavi_cabeza": "cabeza", "tavi_capucha": "cabeza",
    "nariz": "cabeza", "boca": "cabeza",
    "mejilla_izq": "cabeza", "mejilla_der": "cabeza",
    "ceja_izq": "cabeza", "ceja_der": "cabeza",
    "ojo_blanco_izq": "cabeza", "ojo_blanco_der": "cabeza",
    "ojo_iris_izq": "cabeza", "ojo_iris_der": "cabeza",
    "ojo_brillo_izq": "cabeza", "ojo_brillo_der": "cabeza",
    "cuerno_izq_0": "cabeza", "cuerno_izq_1": "cabeza", "cuerno_izq_2": "cabeza",
    "cuerno_der_0": "cabeza", "cuerno_der_1": "cabeza", "cuerno_der_2": "cabeza",
    "hoja_0": "cabeza", "hoja_1": "cabeza", "hoja_2": "cabeza",
    "hoja_3": "cabeza", "hoja_4": "cabeza", "hoja_5": "cabeza",
    "hoja_6": "cabeza", "hoja_7": "cabeza", "hoja_8": "cabeza",
    "hoja_9": "cabeza",
    # Cuello.
    "tavi_cuello": "cuello", "cuello_tunica": "cuello",
    # Pecho: amuleto, correas y mochila.
    "tavi_amuleto": "pecho", "correa_izq": "pecho", "correa_der": "pecho",
    "mochila": "pecho", "mochila_hoja": "pecho", "hebilla_correa": "pecho",
    # Tronco (reparto «tronco»: cadera → espinazo → pecho por altura).
    "tavi_torso": "tronco", "tavi_falda": "tronco", "dobladillo": "tronco",
    "tavi_faja": "tronco", "hebilla": "tronco",
    # Brazos (el brazo largo usa el reparto «brazo_…»).
    "tavi_hombro_izq": "hombro_izq", "tavi_hombro_der": "hombro_der",
    "tavi_brazo_izq": "brazo_izq", "tavi_brazo_der": "brazo_der",
    "brazalete_izq": "antebrazo_izq", "brazalete_der": "antebrazo_der",
    "tavi_mano_izq": "mano_izq", "tavi_mano_der": "mano_der",
    "tavi_pulgar_izq": "mano_izq", "tavi_pulgar_der": "mano_der",
    "tavi_dedo_izq_0": "mano_izq", "tavi_dedo_izq_1": "mano_izq",
    "tavi_dedo_izq_2": "mano_izq", "tavi_dedo_izq_3": "mano_izq",
    "tavi_dedo_der_0": "mano_der", "tavi_dedo_der_1": "mano_der",
    "tavi_dedo_der_2": "mano_der", "tavi_dedo_der_3": "mano_der",
    # Piernas (las largas usan el reparto «pierna_…»).
    "tavi_pierna_izq": "pierna_izq", "tavi_pierna_der": "pierna_der",
    "vuelta_izq": "pierna_izq", "vuelta_der": "pierna_der",
    "tavi_zapato_izq": "pie_izq", "tavi_zapato_der": "pie_der",
    "tavi_suela_izq": "pie_izq", "tavi_suela_der": "pie_der",
    "tavi_puntera_izq": "pie_izq", "tavi_puntera_der": "pie_der",
}

# Repartos por ALTURA: (hueso de abajo, cadena de huesos hacia arriba).
# El corte de cada transición es la UNIÓN real entre dos huesos
# contiguos (los extremos que comparten): si se recoloca un hueso, el
# reparto se recoloca con él.
REPARTOS_ALTURA: dict[str, tuple[str, tuple[str, ...]]] = {
    "tronco": ("cadera", ("espinazo", "pecho")),
    "pierna_izq": ("pie_izq", ("pantorrilla_izq", "muslo_izq")),
    "pierna_der": ("pie_der", ("pantorrilla_der", "muslo_der")),
}

# Reparto del BRAZO largo: se proyecta cada coyuntura sobre el eje
# hombro→muñeca, así el corte sale en la posición real del codo.
REPARTO_BRAZO: dict[str, tuple[str, tuple[str, ...]]] = {
    "brazo_izq": ("brazo_izq", ("antebrazo_izq", "mano_izq")),
    "brazo_der": ("brazo_der", ("antebrazo_der", "mano_der")),
}

# Ancho de la ventana de mezcla entre dos huesos (en metros, o en la
# proyección del brazo, que también está en metros).
TRANSICION = 0.10


def cabeza_de(nombre: str) -> Vector:
    """Posición de la cabeza (el inicio) de un hueso de HUESOS."""
    for nombre_hueso, cabeza, _cola, _padre, _conectado in HUESOS:
        if nombre_hueso == nombre:
            return Vector(cabeza)
    raise KeyError(f"No existe el hueso {nombre}")


def cola_de(nombre: str) -> Vector:
    """Posición de la cola (el final) de un hueso de HUESOS."""
    for nombre_hueso, _cabeza, cola, _padre, _conectado in HUESOS:
        if nombre_hueso == nombre:
            return Vector(cola)
    raise KeyError(f"No existe el hueso {nombre}")


def eje_del_brazo(nombre: str) -> tuple[Vector, Vector]:
    """Origen y dirección del eje de un brazo (hombro → muñeca)."""
    origen = cabeza_de(nombre)
    return origen, cabeza_de(f"mano_{nombre.split('_')[1]}") - origen


def corte_entre(anterior: str, siguiente: str) -> Vector:
    """El punto que comparten dos huesos contiguos (su unión).

    Hace falta porque las cadenas no siempre van en el mismo sentido:
    el tronco avanza por HIJOS (la unión es la cabeza del nuevo hueso)
    y la pierna sube por PADRES (la unión es la cola del nuevo hueso).
    Con «el extremo que se tocan» vale para los dos casos.
    """
    extremos = (cabeza_de(siguiente), cola_de(siguiente))
    objetivos = (cabeza_de(anterior), cola_de(anterior))
    return min(
        extremos,
        key=lambda punto: min((punto - otro).length for otro in objetivos),
    )


def suavizar(paso: float) -> float:
    """Curva suave de 0 a 1 (3t²−2t³): la transición no hace quiebros."""
    t = max(0.0, min(1.0, paso))
    return t * t * (3.0 - 2.0 * t)


def interpolar(valor: float, base: str, cortes: tuple[tuple[str, float], ...]) -> dict[str, float]:
    """Reparte el peso entre `base` y los huesos de `cortes`.

    `cortes` es [(hueso, corte), ...] ordenado de menor a mayor: el
    primer corte marca dónde `base` empieza a ceder paso al siguiente
    hueso. La suma de los pesos es siempre 1.
    """
    pesos = {base: 1.0}
    for hueso, corte in cortes:
        paso = suavizar((valor - (corte - TRANSICION / 2)) / TRANSICION)
        for nombre in list(pesos):
            mover = pesos[nombre] * paso
            if mover <= 0.0:
                continue
            pesos[nombre] -= mover
            pesos[hueso] = pesos.get(hueso, 0.0) + mover
    return {nombre: peso for nombre, peso in pesos.items() if peso > 0.001}


def asignar_pesos(piezas: list[bpy.types.Object]) -> None:
    """Crea y rellena los grupos de vértices de cada pieza.

    Se hace ANTES de unirlas, cuando todavía se sabe qué pieza es qué
    (después de unir solo queda una malla y habría que adivinar).
    """
    for pieza in piezas:
        destino = PESOS.get(pieza.name)
        if destino is None:
            raise RuntimeError(f"La pieza «{pieza.name}» no tiene hueso asignado en PESOS")

        if destino in REPARTOS_ALTURA:
            base, cadena = REPARTOS_ALTURA[destino]
            cortes = [(hueso, corte_entre(anterior, hueso).z)
                      for anterior, hueso in zip((base, *cadena), cadena)]
            eje = None
        elif destino in REPARTO_BRAZO:
            base, cadena = REPARTO_BRAZO[destino]
            origen, direccion = eje_del_brazo(base)
            cortes = [
                (hueso, (corte_entre(anterior, hueso) - origen).dot(direccion)
                 / direccion.length_squared)
                for anterior, hueso in zip((base, *cadena), cadena)
            ]
            eje = (origen, direccion)
        else:
            base, cortes, eje = destino, (), None

        nombres = [base] + [hueso for hueso, _corte in cortes]
        grupos = {nombre: pieza.vertex_groups.new(name=nombre) for nombre in nombres}
        if not cortes:
            grupos[base].add([v.index for v in pieza.data.vertices], 1.0, "REPLACE")
            continue

        for vertice in pieza.data.vertices:
            mundo = pieza.matrix_world @ vertice.co
            if eje is None:
                valor = mundo.z
            else:
                origen, direccion = eje
                valor = (mundo - origen).dot(direccion) / direccion.length_squared
            for nombre, peso in interpolar(valor, base, cortes).items():
                grupos[nombre].add([vertice.index], peso, "REPLACE")


def completar_pesos_contorno(malla: bpy.types.Object) -> None:
    """Si el casco del contorno sale sin pesos, se los copia al vecino.

    El Solidify fabrica el casco a partir de los vértices de la
    superficie; si no les hereda los grupos, el casco se quedaría quieto
    en el espacio del brazo y dejaría de seguir al cuerpo (manchas
    negras por encima de la malla).
    """
    sin_pesos = [vertice for vertice in malla.data.vertices if not vertice.groups]
    if not sin_pesos:
        print("[personaje-rig] El contorno heredó sus grupos de vértices.")
        return
    con_pesos = [vertice for vertice in malla.data.vertices if vertice.groups]
    arbol = KDTree(len(con_pesos))
    for posicion, vertice in enumerate(con_pesos):
        arbol.insert(vertice.co, posicion)
    arbol.balance()
    for vertice in sin_pesos:
        _distancia, posicion, _punto = arbol.find(vertice.co)
        origen = con_pesos[posicion]
        for asignacion in origen.groups:
            nombre = malla.vertex_groups[asignacion.group].name
            malla.vertex_groups[nombre].add([vertice.index], asignacion.weight, "REPLACE")
    print(f"[personaje-rig] Pesos copiados al contorno: {len(sin_pesos)} vértices.")


# Acción → fotograma que se fotografía (el más expresivo de la pose).
FOTOGRAMAS = [
    ("reposo", 13),
    ("caminar", 1),
    ("correr", 1),
    ("correr", 7),  # segundo plano: comprueba que la interpolación no gira
    ("saltar", 7),
    ("caer", 13),
    ("aterrizar", 7),
    ("interactuar", 1),
    ("victoria", 7),
]


def construir_esqueleto() -> bpy.types.Object:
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
    # La raíz está en el suelo: solo sirve para mover al personaje entero,
    # así que no deforma (si no, arrastraría las suelas al girarla).
    armadura.edit_bones["raiz"].use_deform = False
    bpy.ops.object.mode_set(mode="OBJECT")
    return objeto


def construir_malla() -> bpy.types.Object:
    """La malla de personaje_textura: geometría, UVs, textura y contorno."""
    grupos = tavi.construir_tavi()
    piezas = [pieza for lista in grupos.values() for pieza in lista]
    texto.preparar_geometria(piezas)
    asignar_pesos(piezas)  # antes de unir, cuando cada pieza aún tiene nombre
    malla = texto.unir(piezas)
    texto.proyectar_uv(malla)
    imagen = texto.crear_textura()
    texto.hornear(malla, imagen)
    texto.material_unificado(malla, imagen)
    texto.aplicar_contorno(malla)
    texto.guardar_textura(imagen)
    return malla


def pesar(malla: bpy.types.Object, armadura: bpy.types.Object) -> None:
    """Pega la malla al esqueleto con los pesos hechos a mano en `asignar_pesos`.

    No se usa el peso automático (calor): con piezas sueltas se equivoca
    (la nariz acabó pegada al cuello). Solo se añade el modificador de
    armadura y se completan los vértices del casco de contorno.
    """
    malla.parent = armadura
    modificador = malla.modifiers.new(name="esqueleto", type="ARMATURE")
    modificador.object = armadura
    completar_pesos_contorno(malla)
    print("[personaje-rig] Malla pegada al esqueleto (pesos por pieza).")


def reposar(armadura: bpy.types.Object) -> None:
    """Deja todos los huesos en su posición de descanso.

    Sin esto, los huesos que una animación no toca se quedarían con el
    valor de la anterior (el pose es un estado compartido, no por
    acción).
    """
    for hueso in armadura.pose.bones:
        hueso.rotation_mode = "XYZ"
        hueso.rotation_euler = (0.0, 0.0, 0.0)
        hueso.location = (0.0, 0.0, 0.0)
        hueso.scale = (1.0, 1.0, 1.0)


def colocar(
    hueso: bpy.types.PoseBone,
    giras: tuple[tuple[str, float], ...] = (),
    desplazamiento: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> None:
    """Aplica giros en ejes DEL MUNDO al hueso (y un desplazamiento).

    Ejemplo: ("X", -25) en el muslo es "la pierna hacia delante" sin
    importar hacia dónde mire la X local de ese hueso. La fórmula es el
    cambio de base R_local = L⁻¹ · R_mundo · L, donde L es la matriz
    de descanso del hueso.
    """
    descanso = hueso.bone.matrix_local
    lineal = descanso.to_3x3()
    rotacion = Matrix.Identity(3)
    for eje, angulo in giras:
        # Se aplica el primer giro de la lista el primero.
        rotacion = Matrix.Rotation(math.radians(angulo), 3, eje) @ rotacion
    hueso.rotation_mode = "XYZ"
    hueso.rotation_euler = (lineal.inverted() @ rotacion @ lineal).to_euler("XYZ")
    hueso.location = lineal.inverted() @ Vector(desplazamiento)


def pose(
    hueso: bpy.types.PoseBone,
    fotograma: int,
    giras: tuple[tuple[str, float], ...] = (),
    desplazamiento: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> None:
    """Coloca el hueso y guarda su fotograma (rotación y ubicación)."""
    colocar(hueso, giras, desplazamiento)
    hueso.keyframe_insert(data_path="rotation_euler", frame=fotograma)
    hueso.keyframe_insert(data_path="location", frame=fotograma)


def usar_accion(armadura: bpy.types.Object, accion: bpy.types.Action) -> None:
    """Enlaza una acción al brazo (Blender 4.4+ usa 'slots')."""
    datos = armadura.animation_data
    datos.action = accion
    if datos.action_slot is None and len(accion.slots) > 0:
        datos.action_slot = accion.slots[0]


# --- Las ocho animaciones ---------------------------------------------
# En todas vale lo mismo: el primer y el último fotograma coinciden para
# que el bucle en el juego no dé un salto. "X negativo" = hacia delante
# en los huesos que cuelgan (piernas y brazos), porque adelante es −Y.


def animar_reposo(armadura: bpy.types.Object) -> None:
    """Respiración y mirada alrededor. 48 fotogramas (2 s)."""
    p = armadura.pose.bones
    claves = (
        # (fotograma, alzada de la cadera, giro de la cabeza, brazos)
        (1, 0.000, 0.0, -2.0),
        (13, 0.012, 7.0, -7.0),
        (25, 0.000, 0.0, -2.0),
        (37, 0.012, -7.0, -7.0),
        (49, 0.000, 0.0, -2.0),
    )
    for fotograma, alzada, giro_cabeza, brazos in claves:
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
        pose(p["cabeza"], fotograma, giras=(("Z", giro_cabeza),))
        pose(p["brazo_izq"], fotograma, giras=(("X", brazos),))
        pose(p["brazo_der"], fotograma, giras=(("X", brazos),))
    # Codos siempre un poco doblados: los brazos rectos se ven de muñeco.
    pose(p["antebrazo_izq"], 1, giras=(("X", -14.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -14.0),))


def animar_caminar(armadura: bpy.types.Object) -> None:
    """Paso normal. 24 fotogramas (1 s), bucle exacto (f1 == f25)."""
    p = armadura.pose.bones
    for fotograma, izq, der in ((1, -25, 25), (7, 0, 0), (13, 25, -25), (19, 0, 0), (25, -25, 25)):
        pose(p["muslo_izq"], fotograma, giras=(("X", izq),))
        pose(p["muslo_der"], fotograma, giras=(("X", der),))
    # Rodillas: casi rectas en el apoyo, dobladas en el balanceo.
    for fotograma, izq, der in ((1, 5, 15), (7, 20, 45), (13, 15, 5), (19, 45, 20), (25, 5, 15)):
        pose(p["pantorrilla_izq"], fotograma, giras=(("X", izq),))
        pose(p["pantorrilla_der"], fotograma, giras=(("X", der),))
    # Pies: talón al caer, punta al despegar.
    for fotograma, izq, der in ((1, -8, 15), (7, 0, 5), (13, 15, -8), (19, 5, 0), (25, -8, 15)):
        pose(p["pie_izq"], fotograma, giras=(("X", izq),))
        pose(p["pie_der"], fotograma, giras=(("X", der),))
    # Brazos en contra de la pierna del mismo lado.
    for fotograma, izq, der in ((1, 22, -22), (7, 0, 0), (13, -22, 22), (19, 0, 0), (25, 22, -22)):
        pose(p["brazo_izq"], fotograma, giras=(("X", izq),))
        pose(p["brazo_der"], fotograma, giras=(("X", der),))
    pose(p["antebrazo_izq"], 1, giras=(("X", -18.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -18.0),))
    # Balanceo: el cuerpo sube en el apoyo central.
    for fotograma, alzada in ((1, 0.0), (7, 0.02), (13, 0.0), (19, 0.02), (25, 0.0)):
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
    # Contrarrotación del torso: un hombro avanza con la pierna contraria.
    for fotograma, giro in ((1, 7.0), (13, -7.0), (25, 7.0)):
        pose(p["espinazo"], fotograma, giras=(("Z", giro),))


def animar_correr(armadura: bpy.types.Object) -> None:
    """Esprint inclinado. 16 fotogramas (0,67 s), bucle exacto (f1 == f17)."""
    p = armadura.pose.bones
    for fotograma, izq, der in ((1, -45, 45), (5, -5, 5), (9, 45, -45), (13, 5, -5), (17, -45, 45)):
        pose(p["muslo_izq"], fotograma, giras=(("X", izq),))
        pose(p["muslo_der"], fotograma, giras=(("X", der),))
    # Las rodillas se llevan mucho más atrás que al caminar.
    for fotograma, izq, der in ((1, 25, 95), (5, 85, 45), (9, 95, 25), (13, 45, 85), (17, 25, 95)):
        pose(p["pantorrilla_izq"], fotograma, giras=(("X", izq),))
        pose(p["pantorrilla_der"], fotograma, giras=(("X", der),))
    for fotograma, izq, der in ((1, 20, -20), (5, 0, 0), (9, -20, 20), (13, 0, 0), (17, 20, -20)):
        pose(p["brazo_izq"], fotograma, giras=(("X", izq),))
        pose(p["brazo_der"], fotograma, giras=(("X", der),))
    # Codos a media asta: es lo que distingue correr de caminar.
    pose(p["antebrazo_izq"], 1, giras=(("X", -75.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -75.0),))
    for fotograma, alzada in ((1, 0.0), (5, 0.04), (9, 0.0), (13, 0.04), (17, 0.0)):
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
    # Inclinación hacia delante y cabeza recta para mirar la pista.
    pose(p["espinazo"], 1, giras=(("X", 18.0),))
    pose(p["cabeza"], 1, giras=(("X", -10.0),))


def animar_saltar(armadura: bpy.types.Object) -> None:
    """En el aire con las piernas recogidas. 12 fotogramas (0,5 s)."""
    p = armadura.pose.bones
    claves = (
        # (fotograma, muslo, pantorrilla, alzada, brazo Y)
        (1, -45, 80, 0.03, 110),
        (7, -55, 95, 0.06, 125),
        (13, -45, 80, 0.03, 110),
    )
    for fotograma, muslo, rodilla, alzada, brazo in claves:
        pose(p["muslo_izq"], fotograma, giras=(("X", muslo),))
        pose(p["muslo_der"], fotograma, giras=(("X", muslo + 8),))
        pose(p["pantorrilla_izq"], fotograma, giras=(("X", rodilla),))
        pose(p["pantorrilla_der"], fotograma, giras=(("X", rodilla - 10),))
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
        pose(p["brazo_izq"], fotograma, giras=(("Y", brazo), ("X", -15.0)))
        pose(p["brazo_der"], fotograma, giras=(("Y", -brazo), ("X", -15.0)))
    # Puntas de los pies hacia abajo y brazos un poco por delante.
    pose(p["pie_izq"], 1, giras=(("X", 25.0),))
    pose(p["pie_der"], 1, giras=(("X", 25.0),))
    pose(p["antebrazo_izq"], 1, giras=(("X", -30.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -30.0),))


def animar_cae(armadura: bpy.types.Object) -> None:
    """Cayendo: brazos en aspa y piernas por detrás. 24 fotogramas (1 s)."""
    p = armadura.pose.bones
    for fotograma, brazo in ((1, 75.0), (13, 95.0), (25, 75.0)):
        pose(p["brazo_izq"], fotograma, giras=(("Y", brazo), ("X", -25.0)))
        pose(p["brazo_der"], fotograma, giras=(("Y", -brazo), ("X", -25.0)))
    pose(p["antebrazo_izq"], 1, giras=(("X", -35.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -35.0),))
    pose(p["muslo_izq"], 1, giras=(("X", 12.0),))
    pose(p["muslo_der"], 1, giras=(("X", 8.0),))
    pose(p["pantorrilla_izq"], 1, giras=(("X", 35.0),))
    pose(p["pantorrilla_der"], 1, giras=(("X", 28.0),))
    pose(p["espinazo"], 1, giras=(("X", -6.0),))
    pose(p["cabeza"], 1, giras=(("X", -8.0),))


def animar_aterrizar(armadura: bpy.types.Object) -> None:
    """En cuclillas al tocar el suelo. 12 fotogramas (0,5 s)."""
    p = armadura.pose.bones
    claves = (
        # (fotograma, alzada, muslo, rodilla, espinazo)
        (1, -0.14, -55, 95, 25),
        (7, -0.17, -62, 105, 30),
        (13, -0.14, -55, 95, 25),
    )
    for fotograma, alzada, muslo, rodilla, tronco in claves:
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
        pose(p["muslo_izq"], fotograma, giras=(("X", muslo),))
        pose(p["muslo_der"], fotograma, giras=(("X", muslo + 6),))
        pose(p["pantorrilla_izq"], fotograma, giras=(("X", rodilla),))
        pose(p["pantorrilla_der"], fotograma, giras=(("X", rodilla - 8),))
        pose(p["espinazo"], fotograma, giras=(("X", tronco),))
    # Brazos hacia delante para no caer de cara y punta de pie apoyada.
    pose(p["brazo_izq"], 1, giras=(("X", -45.0), ("Y", 25.0)))
    pose(p["brazo_der"], 1, giras=(("X", -45.0), ("Y", -25.0)))
    pose(p["antebrazo_izq"], 1, giras=(("X", -50.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -50.0),))
    pose(p["cabeza"], 1, giras=(("X", -18.0),))
    pose(p["pie_izq"], 1, giras=(("X", 20.0),))
    pose(p["pie_der"], 1, giras=(("X", 20.0),))


def animar_interactuar(armadura: bpy.types.Object) -> None:
    """Alarga la mano derecha hacia algo delante. 24 fotogramas (1 s)."""
    p = armadura.pose.bones
    for fotograma, brazo, tronco in ((1, -75.0, -8.0), (13, -58.0, -5.0), (25, -75.0, -8.0)):
        pose(p["brazo_der"], fotograma, giras=(("X", brazo), ("Y", -12.0)))
        pose(p["espinazo"], fotograma, giras=(("Z", tronco),))
    pose(p["antebrazo_der"], 1, giras=(("X", -25.0),))
    pose(p["mano_der"], 1, giras=(("X", -10.0),))
    # El brazo libre se queda quieto y la cabeza sigue la mano.
    pose(p["brazo_izq"], 1, giras=(("X", -5.0),))
    pose(p["antebrazo_izq"], 1, giras=(("X", -20.0),))
    pose(p["cabeza"], 1, giras=(("Z", 6.0),))


def animar_victoria(armadura: bpy.types.Object) -> None:
    """Brazos en v y rebote. 24 fotogramas (1 s), bucle exacto (f1 == f25)."""
    p = armadura.pose.bones
    claves = (
        # (fotograma, brazo izquierdo, brazo derecho, alzada)
        (1, 130, -130, 0.06),
        (7, 145, -120, 0.02),
        (13, 130, -130, 0.06),
        (19, 120, -145, 0.02),
        (25, 130, -130, 0.06),
    )
    for fotograma, izq, der, alzada in claves:
        pose(p["brazo_izq"], fotograma, giras=(("Y", izq), ("X", -10.0)))
        pose(p["brazo_der"], fotograma, giras=(("Y", der), ("X", -10.0)))
        pose(p["cadera"], fotograma, desplazamiento=(0.0, 0.0, alzada))
    # Piernas separadas, cabeza hacia arriba y codos algo doblados.
    pose(p["muslo_izq"], 1, giras=(("Y", 7.0),))
    pose(p["muslo_der"], 1, giras=(("Y", -7.0),))
    pose(p["pantorrilla_izq"], 1, giras=(("X", 12.0),))
    pose(p["pantorrilla_der"], 1, giras=(("X", 12.0),))
    pose(p["cabeza"], 1, giras=(("X", -14.0),))
    pose(p["antebrazo_izq"], 1, giras=(("X", -25.0),))
    pose(p["antebrazo_der"], 1, giras=(("X", -25.0),))


ACCIONES = (
    ("reposo", animar_reposo),
    ("caminar", animar_caminar),
    ("correr", animar_correr),
    ("saltar", animar_saltar),
    ("caer", animar_cae),
    ("aterrizar", animar_aterrizar),
    ("interactuar", animar_interactuar),
    ("victoria", animar_victoria),
)


def animar(armadura: bpy.types.Object) -> None:
    """Crea las ocho acciones con sus fotogramas clave."""
    armadura.animation_data_create()
    for nombre, funcion in ACCIONES:
        reposar(armadura)
        accion = bpy.data.actions.new(nombre)
        usar_accion(armadura, accion)
        funcion(armadura)
        inicio, fin = accion.frame_range
        print(f"[personaje-rig] Acción «{nombre}»: {inicio:.0f}→{fin:.0f} ({(fin - inicio) / 24:.2f} s)")
    reposar(armadura)


def construir_rig() -> tuple[bpy.types.Object, bpy.types.Object]:
    """Malla de Tavi (con textura y contorno) + esqueleto pesado y animado.

    Lo reutiliza el guion de exportación del GLB para no repetir el
    montaje entero.
    """
    malla = construir_malla()
    armadura = construir_esqueleto()
    pesar(malla, armadura)
    animar(armadura)
    return malla, armadura


def renders_posas(armadura: bpy.types.Object) -> None:
    """Una foto por animación, en su fotograma más expresivo."""
    bloque.configurar_render(
        boceto=True, ancho=700, alto=700,
        salida=os.path.join(CARPETA_CAPTURAS, "tavi-posa-reposo.png"),
    )
    escena = bpy.context.scene
    # Vista en modo textura con recorte de traseras, igual que three.js.
    escena.display.shading.color_type = "TEXTURE"
    escena.display.shading.show_backface_culling = True
    for nombre, fotograma in FOTOGRAMAS:
        reposar(armadura)
        usar_accion(armadura, bpy.data.actions[nombre])
        escena.frame_set(fotograma)
        sufijo = "" if nombre != "correr" or fotograma == 1 else f"-{fotograma}"
        ruta = os.path.join(CARPETA_CAPTURAS, f"tavi-posa-{nombre}{sufijo}.png")
        tavi.render(ruta, (0.0, -7.0, 1.0), 0.0, 2.4, 700)


def main() -> None:
    malla, armadura = construir_rig()
    tris = texto.contar_triangulos(malla)
    print(f"[personaje-rig] {tris} triángulos, {len(HUESOS)} huesos, {len(ACCIONES)} acciones.")
    print(f"[personaje-rig] Grupos de vértices: {len(malla.vertex_groups)}")
    renders_posas(armadura)
    print("[personaje-rig] Hecho.")


if __name__ == "__main__":
    main()
