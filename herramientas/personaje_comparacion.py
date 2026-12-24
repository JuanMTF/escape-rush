"""Compara los dos primeros candidatos a personaje cartoon (sesión S03b).

Reutiliza las formas de `personaje_bloque.py` (importado, no copiado: D014)
y monta en la misma imagen a los dos candidatos que pidió el usuario
(2026-12-23: "los dos y comparo"):

  · Tavi (ficha 01 del anexo): guardián de ruinas, con cuernos de madera
    y pelo de hojas, atuendo verde hoja / corteza / crema.
  · Aventurero bonachón: mismo reparto de adornos pero con las
    proporciones de Tadeo Jones — cabeza grande, ojos enormes, cuerpo
    redondo, manos de guante y piernas cortas.

Los dos mantienen los cuernos y el pelo de hojas (respuesta del usuario:
"Mantenerlos").

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/personaje_comparacion.py

Salida:

    capturas/comparacion-personajes.png
"""

import math
import os
import sys

import bpy

# El guion de bloque es la base: sus piezas, sus materiales y su cámara.
# Se importa por ruta para poderlo usar aunque Blender se lance desde
# cualquier sitio de trabajo.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import personaje_bloque as bloque

RUTA_SALIDA = os.path.join(os.getcwd(), "capturas", "comparacion-personajes.png")
RUTA_TRES_CUARTOS = os.path.join(os.getcwd(), "capturas", "comparacion-personajes-34.png")

# Paleta de Tavi (ficha 01 del anexo): verde hoja, marrón corteza, crema.
VERDE_HOJA = (0.28, 0.52, 0.22)
CORTEZA = (0.45, 0.30, 0.16)
CREMA = (0.72, 0.66, 0.52)  # más oscuro que la piel: si no, parecen piernas desnudas

# Paleta del aventurero (Tadeo Jones): camisa terracota, cinturón azul,
# vaqueros y botas de marcha.
TERRACOTA = (0.78, 0.36, 0.16)
AZUL = (0.16, 0.30, 0.52)
DENIM = (0.14, 0.20, 0.34)
BOTA = (0.45, 0.30, 0.18)

# Adornos compartidos por los dos (misma firma visual en los 8 corredores).
HOJA = (0.32, 0.58, 0.24)
CUNERO = (0.42, 0.27, 0.14)
ENREDADERA = (0.20, 0.42, 0.16)

# Cambio de color por personaje: del material del bloque al definitivo.
# El pantalón va más oscuro que la piel: en crema claro, las piernas
# parecían brazos desnudos en el render.
PALETA_TAVI = {"tunica": VERDE_HOJA, "faja": CORTEZA, "pantalon": (0.66, 0.60, 0.45), "zapatos": CORTEZA}
PALETA_BONO = {"tunica": TERRACOTA, "faja": AZUL, "pantalon": DENIM, "zapatos": BOTA}

# Direcciones (unitarias aproximadas) de las hojas del pelo, relativas al
# centro de la capucha: corona, lados y frente por encima de los ojos.
HOJAS_U = (
    (0.0, 0.45, 0.89),
    (-0.70, 0.35, 0.62),
    (0.70, 0.35, 0.62),
    (0.0, -0.55, 0.83),
    (-0.60, -0.60, 0.50),
    (0.60, -0.60, 0.50),
)

# Dirección de los cuernos: hacia arriba y hacia afuera desde la cabeza.
CUERNO_U = (0.857, 0.101, 0.504)


def normalizar(u: tuple[float, float, float]) -> tuple[float, float, float]:
    """Versor de una dirección (para que adornos y cuernos no dependan de la escala)."""
    modulo = math.sqrt(sum(coordenada**2 for coordenada in u))
    x, y, z = (coordenada / modulo for coordenada in u)
    return (x, y, z)


def giro_a(u: tuple[float, float, float]) -> tuple[float, float, float]:
    """Rotación que apunta el eje Z local de una pieza hacia la dirección `u`.

    Sale de descomponer la rotación: primero X (elevación) y luego Y
    (acimut), que es el orden de euler XYZ de Blender.
    """
    ux, uy, uz = normalizar(u)
    return (math.asin(max(-1.0, min(1.0, -uy))), math.atan2(ux, uz), 0.0)


def repintar(grupos: dict[str, list[bpy.types.Object]], sufijo: str, paleta: dict[str, tuple[float, float, float]]) -> None:
    """Cambia el color de las piezas del bloque según la paleta del personaje.

    Los materiales llevan sufijo (`tunica_tavi`) porque los dos
    personajes conviven en la misma escena.
    """
    for piezas in grupos.values():
        for pieza in piezas:
            if not pieza.data.materials:
                continue
            nombre = pieza.data.materials[0].name
            if nombre in paleta:
                nuevo = bloque.material(f"{nombre}_{sufijo}", paleta[nombre])
                pieza.data.materials.clear()
                pieza.data.materials.append(nuevo)


def decorar_cabeza(
    grupos: dict[str, list[bpy.types.Object]],
    prefijo: str,
    centro_cabeza: tuple[float, float, float],
    radio_cabeza: float,
    centro_capucha: tuple[float, float, float],
    radio_capucha: float,
) -> None:
    """Pelo de hojas sobre la capucha y cuernos de madera en los lados.

    Las hojas se anclan a la capucha (que es la capa exterior de la
    cabeza) para no quedarse dentro de ella; los cuernos, a la cabeza,
    con la raíz enterrada y la punta afuera.
    """
    mat_hoja = bloque.material("hoja", HOJA)
    mat_cuerno = bloque.material("cuerno", CUNERO)

    for i, direccion in enumerate(HOJAS_U):
        u = normalizar(direccion)
        xyz = tuple(centro_capucha[j] + u[j] * radio_capucha for j in range(3))
        hoja = bloque.esfera(f"{prefijo}_hoja_{i}", xyz, radio_capucha * 0.5, mat_hoja, escala=(1.0, 1.0, 0.5))
        hoja.rotation_euler = giro_a(u)
        grupos["cuello"].append(hoja)

    for lado, signo in (("izq", -1.0), ("der", 1.0)):
        u = normalizar((signo * CUERNO_U[0], CUERNO_U[1], CUERNO_U[2]))
        profundidad = radio_cabeza * 1.0
        embedido = radio_cabeza * 0.9 + profundidad * 0.25
        xyz = tuple(centro_cabeza[j] + u[j] * embedido for j in range(3))
        bpy.ops.mesh.primitive_cone_add(
            radius1=radio_cabeza * 0.21,
            radius2=radio_cabeza * 0.04,
            depth=profundidad,
            vertices=16,
            location=xyz,
            rotation=giro_a(u),
        )
        cuerno = bloque.colocar(bpy.context.active_object, mat_cuerno, f"{prefijo}_cuerno_{lado}")
        grupos["cuello"].append(cuerno)


def proporciones_bonachon(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Piernas cortas, torso bajo, cabeza grande y manos de guante.

    Es el cuerpo de Tadeo Jones que pidió el usuario (2026-12-23):
    "vestido como aventurero pero con forma de bonachón, rasgos redondos
    y algo desproporcionado".
    """
    # 1. Todo lo que cuelga de la cintura baja 12 cm (piernas más
    #    cortas); la falda sigue al torso y las piernas se acortan un 20 %.
    for nombre in ("tronco", "cuello", "hombro_izq", "hombro_der"):
        for pieza in grupos[nombre]:
            pieza.location.z -= 0.12
    for pieza in grupos["cuerpo"]:
        pieza.location.z -= 0.10
    for lado in ("izq", "der"):
        for pieza in grupos[f"cadera_{lado}"]:
            if "pierna_" in pieza.name:
                pieza.scale.z *= 0.8
                pieza.location.z = 0.288  # 0,08 de suelo + media pierna acortada

    # 2. Cabeza grande y ojos enormes. Los ojos se recolocan hacia
    #    delante: si no, se quedarían dentro de la cabeza agrandada.
    for pieza in grupos["cuello"]:
        if "cabeza" in pieza.name or "capucha" in pieza.name:
            pieza.scale = tuple(escala * 1.3 for escala in pieza.scale)
        elif "ojo" in pieza.name:
            pieza.scale = tuple(escala * 1.5 for escala in pieza.scale)
            pieza.location.x *= 1.3
            pieza.location.y = -0.225

    # 3. Manos de guante: se quitan los dedos (se leen mal a este tamaño)
    #    y la mano crece; brazos y hombros, más robustos.
    for nombre in ("hombro_izq", "hombro_der"):
        for pieza in list(grupos[nombre]):
            if "dedo_" in pieza.name or "pulgar_" in pieza.name:
                grupos[nombre].remove(pieza)
                bpy.data.objects.remove(pieza, do_unlink=True)
            elif "mano_" in pieza.name:
                pieza.scale = tuple(escala * 1.6 for escala in pieza.scale)
                guante = bloque.esfera(f"{prefijo_de(pieza)}mano_redonda_{lado_de(pieza)}", pieza.location, 0.06, bloque.material("piel", bloque.PIEL), escala=(1.0, 0.75, 1.0))
                grupos[nombre].append(guante)
            elif "brazo_" in pieza.name:
                pieza.scale.x *= 1.3
                pieza.scale.y *= 1.3
            elif "hombro_" in pieza.name:
                pieza.scale = tuple(escala * 1.25 for escala in pieza.scale)

    # 4. Barriga redonda y nariz de bolígrafo: los rasgos redondos. La
    #    nariz lleva un tono de piel más oscuro o no se distingue.
    barriga = bloque.esfera("bono_barriga", (0.0, -0.115, 0.85), 0.19, bloque.material("tunica", bloque.CORAL), escala=(1.05, 0.8, 0.85))
    grupos["tronco"].append(barriga)
    nariz = bloque.esfera("bono_nariz", (0.0, -0.235, 1.33), 0.05, bloque.material("piel_sombra", (0.86, 0.65, 0.50)))
    grupos["cuello"].append(nariz)

    # 5. La faja estrecha: tapada por la barriga, asomaba por los lados
    #    como dos cuñas azules.
    for pieza in grupos["tronco"]:
        if "faja" in pieza.name:
            pieza.scale.x *= 0.85
            pieza.scale.y *= 0.85


def prefijo_de(pieza: bpy.types.Object) -> str:
    """Recupera el prefijo del personaje (`tavi_`, `bono_`) de su nombre."""
    return pieza.name.split("_", 1)[0] + "_"


def lado_de(pieza: bpy.types.Object) -> str:
    """Lado (`izq`/`der`) del que viene la pieza, para nombrar el guante."""
    return "izq" if "_izq" in pieza.name else "der"


def decorar_aventurero(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Brazaletes de enredadera y mochila de explorador (comunes a los dos)."""
    mat_enredadera = bloque.material("enredadera", ENREDADERA)
    for lado, x, giro in (("izq", -0.275, 10), ("der", 0.275, -10)):
        brazalete = bloque.cilindro(f"bono_brazalete_{lado}", (x, 0.0, 0.83), 0.065, 0.05, mat_enredadera, (0.0, math.radians(giro), 0.0))
        grupos[f"hombro_{lado}"].append(brazalete)

    # La mochila va a la altura del torso ya bajado (−0,12): si no,
    # asoma por encima de los hombros como un petate.
    mochila = bloque.caja("bono_mochila", (0.0, 0.185, 0.88), (0.30, 0.13, 0.34), bloque.material("mochila", (0.55, 0.36, 0.20)))
    grupos["tronco"].append(mochila)
    adorno = bloque.esfera("bono_mochila_hoja", (0.0, 0.252, 0.98), 0.05, bloque.material("hoja", HOJA), escala=(1.0, 0.3, 1.0))
    grupos["tronco"].append(adorno)


def mover(grupos: dict[str, list[bpy.types.Object]], dx: float) -> None:
    """Desplaza un personaje completo en X (para ponerlos en paralelo)."""
    for piezas in grupos.values():
        for pieza in piezas:
            pieza.location.x += dx


def main() -> None:
    bloque.borrar_escena()
    bloque.preparar_escena()
    # Misma vista Standard que en personaje_tavi: con AgX, la piel y el
    # fondo salían casi del mismo tono.
    bpy.context.scene.view_settings.view_transform = "Standard"

    # ── Candidato A · Tavi (ficha 01) ────────────────────────────────
    tavi = bloque.construir_personaje("tavi")
    decorar_cabeza(tavi, "tavi", centro_cabeza=(0.0, -0.03, 1.50), radio_cabeza=0.165, centro_capucha=(0.0, 0.08, 1.525), radio_capucha=0.175)
    repintar(tavi, "tavi", PALETA_TAVI)

    # ── Candidato B · Aventurero bonachón (Tadeo Jones) ──────────────
    bono = bloque.construir_personaje("bono")
    proporciones_bonachon(bono)
    decorar_cabeza(bono, "bono", centro_cabeza=(0.0, -0.03, 1.38), radio_cabeza=0.2145, centro_capucha=(0.0, 0.08, 1.405), radio_capucha=0.2275)
    decorar_aventurero(bono)
    repintar(bono, "bono", PALETA_BONO)

    mover(tavi, -1.15)
    mover(bono, 1.15)

    for texto, x, nombre in (("Tavi (ficha 01)", -1.15, "rotulo_tavi"), ("Aventurero bonachón", 1.15, "rotulo_bono")):
        rotulo = bloque.anadir_rotulo(texto, (x, 0.0, 1.98), nombre)
        rotulo.data.size = 0.20

    bloque.configurar_render(boceto=True, ancho=1400, alto=700, salida=RUTA_SALIDA)
    print(f"[personaje-comparacion] Render en {RUTA_SALIDA} ...")
    bpy.ops.render.render(write_still=True)

    # Segunda vista en tres cuartos: desde el frente no se ven la
    # barriga, la mochila ni el volumen de la cabeza.
    camara = bpy.context.scene.camera
    camara.location = (5.2, -5.2, 1.05)
    camara.rotation_euler = (math.radians(90), 0.0, math.radians(45))
    camara.data.ortho_scale = 4.6
    bpy.context.scene.render.filepath = RUTA_TRES_CUARTOS
    print(f"[personaje-comparacion] Render en {RUTA_TRES_CUARTOS} ...")
    bpy.ops.render.render(write_still=True)
    print("[personaje-comparacion] Hecho.")


if __name__ == "__main__":
    main()
