"""Paso C de Tavi: cabeza, cara, manos y botas (petición 2026-12-25).

Arreglos que pidió el usuario viendo el modelo en el juego:

  1. **Cuello más bajo** → la cabeza baja 8 cm (antes el cuello era un
     tubo largo entre hombros y cabeza).
  2. **Capucha abierta** → se quitan las caras frontales y se asoma la
     cara (como en `isabela-frente`).
  3. **Cara** → ojos con blanco/iris/brillo, cejas, nariz, boca y
     mejillas, montados sobre la esfera de la cabeza y **unidos a la
     pieza `Tavi_Cabeza`** (así no cambia la tabla de piezas del rig).
  4. **Manos humanas** → se sustituyen las esferas por palma redondeada,
     cuatro dedos y pulgar (mismo nombre de pieza, mismos huesos).
  5. **Botas de verdad** → el cubo de 8 vértices pasa a caña + pie
     redondeado + suela + vuelta doblada + hebilla.
  6. **Trenza al lado izquierdo** → espejo en X (estaba a la derecha).

Todo es **idempotente**: cada paso comprueba si ya está hecho antes de
tocar nada, así que se puede re-ejecutar. NO exporta: después de este
guion se vuelve a lanzar `personaje_rig_v2.py` (los huesos `cuello` y
`cabeza` cambian de altura al bajar la cabeza).

Uso (raíz del proyecto, con la escena de Tavi abierta):

    blender --background herramientas/tavi.blend --python herramientas/personaje_pulido.py

o desde Blender MCP con `execute_blender_code` en la sesión viva.
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

CARPETA = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, CARPETA)

# Cuánto baja la cabeza para que el cuello deje de ser un tubo largo.
BAJADA = 0.08

# Materiales nuevos que no existían (color en el NODO, no solo en vista).
BLANCO_OJO = (0.93, 0.93, 0.90)
VERDE_IRIS = (0.18, 0.42, 0.30)
BOCA = (0.24, 0.13, 0.10)
MEJILLA = (0.94, 0.62, 0.58)


# --- Utilidades ---------------------------------------------------------


def pieza(nombre: str) -> bpy.types.Object:
    obj = bpy.data.objects[nombre]
    if obj.type != "MESH":
        raise RuntimeError(f"«{nombre}» no es una malla")
    return obj


def caja(obj) -> tuple[Vector, Vector]:
    """Caja envolvente en mundo (min, max)."""
    puntos = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
    return (
        Vector((min(p.x for p in puntos), min(p.y for p in puntos), min(p.z for p in puntos))),
        Vector((max(p.x for p in puntos), max(p.y for p in puntos), max(p.z for p in puntos))),
    )


def material_nuevo(nombre: str, color, rugosidad: float = 0.75) -> bpy.types.Material:
    """Material con el color en el nodo Base Color (no repetir el bug del gris)."""
    existente = bpy.data.materials.get(nombre)
    if existente is not None:
        return existente
    material = bpy.data.materials.new(nombre)
    material.use_nodes = True
    bsdf = next(n for n in material.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = rugosidad
    material.diffuse_color = (*color, 1.0)
    return material


def material_de(nombre_pieza: str) -> bpy.types.Material:
    """El material que ya usa una pieza (para no cambiar colores)."""
    hueco = pieza(nombre_pieza).material_slots[0]
    if hueco.material is None:
        raise RuntimeError(f"«{nombre_pieza}» no tiene material")
    return hueco.material


def asignar(obj, material) -> None:
    obj.data.materials.clear()
    obj.data.materials.append(material)


def suavizar(obj) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.shade_auto_smooth(angle=1.0472)  # 60°


def aplicar_transformaciones(obj) -> None:
    """Deja la pieza con matriz identidad (nodos del GLB sin sorpresas)."""
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)


def unir(objetos, nombre_final: str, activa) -> bpy.types.Object:
    """Une varias piezas en una conservando los materiales de cada una."""
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objetos:
        obj.select_set(True)
    activa.select_set(True)
    bpy.context.view_layer.objects.active = activa
    bpy.ops.object.join()
    activa.name = nombre_final
    return activa


# --- 1. Cuello más bajo ------------------------------------------------


def bajar_cabeza() -> None:
    """Baja cabeza + capucha + trenza 8 cm (guarda: si ya está, no hace nada)."""
    cabeza = pieza("Tavi_Cabeza")
    _minimo, _maximo = caja(cabeza)
    if _minimo.z < 1.50:
        print("[pulido] Cabeza ya bajada.")
        return
    for nombre in ("Tavi_Cabeza", "Tavi_Capucha", "Tavi_Trenza"):
        obj = pieza(nombre)
        obj.location.z -= BAJADA
        aplicar_transformaciones(obj)
    print(f"[pulido] Cabeza bajada {BAJADA} m: el cuello deja de ser un tubo.")


# --- 2. Capucha abierta ------------------------------------------------


def abrir_capucha() -> None:
    """Quita las caras frontales de la capucha para asomar la cara."""
    capucha = pieza("Tavi_Capucha")
    if len(capucha.data.polygons) < 80:
        print("[pulido] Capucha ya abierta.")
        return
    cabeza = pieza("Tavi_Cabeza")
    _minimo, maximo = caja(cabeza)
    centro_z = ( _minimo.z + maximo.z) / 2.0

    # Hueco ovalado frente a la cara: ancho ±9,8 cm y de mentón a frente.
    def es_cara_frente(centro: Vector) -> bool:
        return (
            centro.y < -0.02
            and abs(centro.x) < 0.098
            and (centro_z - 0.115) < centro.z < (centro_z + 0.115)
        )

    malla = bmesh.new()
    malla.from_mesh(capucha.data)
    borrar = [f for f in malla.faces if es_cara_frente(f.calc_center_median())]
    if not borrar:
        malla.free()
        raise RuntimeError("No se encontraron caras frontales: revisa la capucha")
    bmesh.ops.delete(malla, geom=borrar, context="FACES")
    malla.to_mesh(capucha.data)
    malla.free()
    print(f"[pulido] Capucha abierta: {len(borrar)} caras fuera.")


# --- 3. Cara -----------------------------------------------------------


def _esfera(nombre, radio, centro, material, escala=(1.0, 1.0, 1.0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, radius=radio, location=centro)
    obj = bpy.context.active_object
    obj.name = nombre
    obj.scale = escala
    asignar(obj, material)
    return obj


def cara() -> None:
    """Monta los rasgos faciales y los une a la cabeza (guarda: 482 vértices)."""
    cabeza = pieza("Tavi_Cabeza")
    if len(cabeza.data.vertices) != 482:
        print("[pulido] Cara ya montada.")
        return
    _minimo, maximo = caja(cabeza)
    zc = (_minimo.z + maximo.z) / 2.0  # centro de la cabeza ya bajada

    piel = material_de("Tavi_Cabeza")
    pelo = material_de("Tavi_Trenza")
    blanco = material_nuevo("Isabela_Ojo_Blanco", BLANCO_OJO, 0.4)
    iris = material_nuevo("Isabela_Iris", VERDE_IRIS, 0.45)
    boca = material_nuevo("Isabela_Boca", BOCA, 0.8)
    mejilla = material_nuevo("Isabela_Mejilla", MEJILLA, 0.85)

    piezas = []
    # Ojos: blanco hundido en la esfera, iris delante y brillo encima.
    for lado in (1, -1):
        x = lado * 0.047
        piezas.append(_esfera(f"ojo_blanco_{'d' if lado < 0 else 'i'}", 0.026, (x, -0.082, zc + 0.032), blanco))
        piezas.append(_esfera(f"ojo_iris_{'d' if lado < 0 else 'i'}", 0.013, (x, -0.104, zc + 0.030), iris))
        piezas.append(
            _esfera(
                f"ojo_brillo_{'d' if lado < 0 else 'i'}",
                0.0045,
                (x - lado * 0.006, -0.112, zc + 0.037),
                blanco,
            )
        )
        # Cejas: dos cajitas marrones ligeramente inclinadas.
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -0.084, zc + 0.066))
        ceja = bpy.context.active_object
        ceja.name = f"ceja_{'d' if lado < 0 else 'i'}"
        ceja.scale = (0.038, 0.012, 0.009)
        ceja.rotation_euler = (0.0, 0.0, math.radians(-8 * lado))
        asignar(ceja, pelo)
        piezas.append(ceja)
        # Mejillas sonrosadas.
        piezas.append(
            _esfera(
                f"mejilla_{'d' if lado < 0 else 'i'}",
                0.020,
                (lado * 0.075, -0.074, zc - 0.015),
                mejilla,
                escala=(1.0, 0.35, 0.8),
            )
        )
    # Nariz y boca.
    piezas.append(_esfera("nariz", 0.015, (0.0, -0.098, zc + 0.002), piel))
    piezas.append(_esfera("boca", 0.010, (0.0, -0.095, zc - 0.040), boca, escala=(3.0, 1.0, 1.0)))

    cabeza = unir([*piezas, cabeza], "Tavi_Cabeza", cabeza)
    suavizar(cabeza)
    print(f"[pulido] Cara montada: la cabeza pasa a {len(cabeza.data.vertices)} vértices.")


# --- 4. Manos humanas --------------------------------------------------


def _construir_mano(nombre: str, lado: int, material) -> bpy.types.Object:
    """Palma redondeada + 4 dedos + pulgar. `lado`: +1 izquierda, −1 derecha."""
    partes = []

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0.0, 0.0, 0.0))
    palma = bpy.context.active_object
    palma.name = f"{nombre}_palma"
    palma.scale = (0.060, 0.034, 0.076)
    bisel = palma.modifiers.new("bisel", "BEVEL")
    bisel.width = 0.012
    bisel.segments = 3
    bpy.ops.object.modifier_apply(modifier=bisel.name)
    partes.append(palma)

    # Cuatro dedos colgando desde el borde inferior de la palma.
    for i, x in enumerate((-0.021, -0.007, 0.007, 0.021)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.0075, depth=0.052, location=(x, 0.0, -0.062))
        dedo = bpy.context.active_object
        dedo.name = f"{nombre}_dedo{i}"
        partes.append(dedo)

    # Pulgar: hacia el cuerpo y un poco hacia delante.
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=12,
        radius=0.0085,
        depth=0.040,
        location=(-0.032 * lado, -0.010, -0.018),
        rotation=(math.radians(-20), 0.0, math.radians(-30 * lado)),
    )
    pulgar = bpy.context.active_object
    pulgar.name = f"{nombre}_pulgar"
    partes.append(pulgar)

    mano = unir(partes, nombre, partes[0])
    # Tras el join solo queda el material de la palma: se reasigna el guante.
    asignar(mano, material)
    suavizar(mano)
    return mano


def manos() -> None:
    """Sustituye las esferas por manos con dedos (guarda: 482 vértices)."""
    for nombre, lado in (("Tavi_Mano_Izda", 1), ("Tavi_Mano_Dcha", -1)):
        vieja = pieza(nombre)
        if len(vieja.data.vertices) != 482:
            print(f"[pulido] {nombre} ya es mano nueva.")
            continue
        material = material_de(nombre)
        _minimo, _maximo = caja(vieja)
        centro = (_minimo + _maximo) / 2.0
        bpy.data.objects.remove(vieja, do_unlink=True)
        mano = _construir_mano(nombre, lado, material)
        # La cuelga siguiendo el eje del brazo (~15° hacia fuera).
        mano.rotation_euler = (0.0, math.radians(-15 * lado), 0.0)
        mano.location = centro
        aplicar_transformaciones(mano)
        print(f"[pulido] {nombre}: palma + 4 dedos + pulgar.")


# --- 5. Botas de verdad ------------------------------------------------


def _construir_bota(nombre: str, lado: int, cuero, suela, dorado) -> bpy.types.Object:
    """Caña + pie redondeado + suela + vuelta doblada + hebilla."""
    x = lado * 0.12
    partes_materiales = []

    # Caña (sube por encima del pantorrillón, como en la referencia).
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.070, depth=0.20, location=(x, 0.005, 0.16))
    cana = bpy.context.active_object
    cana.name = f"{nombre}_cana"
    partes_materiales.append((cana, cuero))

    # Pie hacia delante con la punta redondeada.
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -0.045, 0.075))
    pie = bpy.context.active_object
    pie.name = f"{nombre}_pie"
    pie.scale = (0.130, 0.280, 0.075)
    bisel = pie.modifiers.new("bisel", "BEVEL")
    bisel.width = 0.030
    bisel.segments = 3
    bpy.ops.object.modifier_apply(modifier=bisel.name)
    partes_materiales.append((pie, cuero))

    # Suela oscura.
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x, -0.045, 0.026))
    suela_obj = bpy.context.active_object
    suela_obj.name = f"{nombre}_suela"
    suela_obj.scale = (0.136, 0.292, 0.024)
    bisel = suela_obj.modifiers.new("bisel", "BEVEL")
    bisel.width = 0.008
    bisel.segments = 2
    bpy.ops.object.modifier_apply(modifier=bisel.name)
    partes_materiales.append((suela_obj, suela))

    # Vuelta doblada en la caña.
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.079, depth=0.055, location=(x, 0.005, 0.255))
    vuelta = bpy.context.active_object
    vuelta.name = f"{nombre}_vuelta"
    partes_materiales.append((vuelta, cuero))

    # Hebilla dorada en el lado de fuera.
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(x + lado * 0.076, -0.02, 0.205))
    hebilla = bpy.context.active_object
    hebilla.name = f"{nombre}_hebilla"
    hebilla.scale = (0.020, 0.040, 0.026)
    partes_materiales.append((hebilla, dorado))

    bota = partes_materiales[0][0]
    for obj, _material in partes_materiales[1:]:
        obj.select_set(True)
    bpy.ops.object.select_all(action="DESELECT")
    for obj, _material in partes_materiales:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = bota
    bpy.ops.object.join()
    bota.name = nombre
    # El join conserva un material por cara según el orden de los objetos:
    # se reasigna por zona para no perder la suela ni la hebilla.
    _asignar_materiales_bota(bota, cuero, suela, dorado, x)
    suavizar(bota)
    return bota


def _asignar_materiales_bota(bota, cuero, suela, dorado, x: float) -> None:
    """Suela abajo, hebilla dorada fuera, el resto cuero."""
    bota.data.materials.clear()
    for material in (cuero, suela, dorado):
        bota.data.materials.append(material)
    for poly in bota.data.polygons:
        centro = poly.center
        if centro.z < 0.040:
            poly.material_index = 1  # suela
        elif abs(centro.x - x) > 0.070 and centro.z > 0.17:
            poly.material_index = 2  # hebilla
        else:
            poly.material_index = 0  # cuero


def botas() -> None:
    """Sustituye el cubo de 8 vértices por una bota completa (guarda: 8)."""
    cuero = material_de("Tavi_Bota_Izda")
    suela = material_de("Tavi_Trenza")  # pelo: marrón más oscuro
    dorado = material_de("Tavi_Rodilla_Izda")  # rodillas doradas
    for nombre, lado in (("Tavi_Bota_Izda", 1), ("Tavi_Bota_Dcha", -1)):
        vieja = pieza(nombre)
        if len(vieja.data.vertices) != 8:
            print(f"[pulido] {nombre} ya es bota nueva.")
            continue
        bpy.data.objects.remove(vieja, do_unlink=True)
        bota = _construir_bota(nombre, lado, cuero, suela, dorado)
        aplicar_transformaciones(bota)
        print(f"[pulido] {nombre}: caña + pie + suela + vuelta + hebilla.")


# --- 6. Trenza al lado izquierdo ---------------------------------------


def trenza_izquierda() -> None:
    """Espejo en X de la trenza (guarda: si ya está en +X, no hace nada)."""
    trenza = pieza("Tavi_Trenza")
    minimo, _maximo = caja(trenza)
    if minimo.x >= 0.0:
        print("[pulido] Trenza ya en el lado izquierdo.")
        return
    trenza.scale.x *= -1.0
    aplicar_transformaciones(trenza)
    # El espejo invierte la orientación de las caras: se recalculan afuera.
    bpy.ops.object.select_all(action="DESELECT")
    trenza.select_set(True)
    bpy.context.view_layer.objects.active = trenza
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    print("[pulido] Trenza pasada al lado izquierdo.")


# --- main ---------------------------------------------------------------


def main() -> None:
    if bpy.context.object is not None and bpy.context.object.mode != "OBJECT":
        bpy.ops.object.mode_set(mode="OBJECT")
    bajar_cabeza()
    abrir_capucha()
    cara()
    manos()
    botas()
    trenza_izquierda()
    print("[pulido] Hecho. Ahora relanza personaje_rig_v2.py (cuello/cabeza bajan).")


if __name__ == "__main__":
    main()
