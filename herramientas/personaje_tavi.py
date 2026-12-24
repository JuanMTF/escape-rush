"""Tavi, el personaje elegido: versión detallada (sesión S03b).

Toma el bloque de `personaje_bloque.py` y lo sube de nivel con las piezas
que pidió el usuario (2026-12-23: "el 1, pero podrías poner más rasgos y
más detalles; he visto que hay formas muy chulas"):

  · Redondeo por subdivisión en todas las piezas (sombras suaves).
  · Cara completa: ojos con blanco, iris y brillo; cejas; nariz; boca y
    mejillas sonrosadas.
  · Ropa de explorador: cuello de la túnica, hebilla, dobladillo,
    vuelta en las botas, correas de la mochila, mochila con hoja y
    brazaletes de enredadera (ficha 01).
  · Cuernos de madera curvados en tres tramos y corona de hojas con
    diez puntas de dos verdes.

Reutiliza de `personaje_comparacion.py` el repintado, la paleta de Tavi
y el giro de piezas (importado, no copiado: D014).

Uso (desde la raíz del proyecto):

    blender --background --factory-startup --python herramientas/personaje_tavi.py

Salidas:

    capturas/tavi-detalle.png        (frente, cuerpo entero)
    capturas/tavi-detalle-34.png     (tres cuartos)
    capturas/tavi-detalle-cara.png   (primer plano de la cara)
"""

import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import personaje_bloque as bloque
import personaje_comparacion as comp

RUTA_FRENTE = os.path.join(os.getcwd(), "capturas", "tavi-detalle.png")
RUTA_TRES_CUARTOS = os.path.join(os.getcwd(), "capturas", "tavi-detalle-34.png")
RUTA_CARA = os.path.join(os.getcwd(), "capturas", "tavi-detalle-cara.png")

# Colores propios de esta versión (los que no vienen de la paleta).
VERDE_SOMBRA = (0.18, 0.38, 0.15)  # cuello, dobladillo y túnica en sombra
VERDE_HOJA_CLARO = (0.45, 0.68, 0.30)  # hojas claras de la corona
IRIS = (0.10, 0.22, 0.16)  # ojos verdes oscuros
BLANCO_OJO = (0.97, 0.97, 0.95)
MEJILLA = (0.93, 0.62, 0.60)
BOCA = (0.35, 0.15, 0.12)
PIEL_SOMBRA = (0.86, 0.65, 0.50)
MOCHILA = (0.55, 0.36, 0.20)
VUELTA_BOTA = (0.62, 0.45, 0.26)

# Diez direcciones de la corona de hojas (unitarias aproximadas):
# corona, laterales, frente por encima de los ojos y parte de atrás.
# Las del frente van más hacia fuera (−y) para que las puntas asomen
# por encima de la capucha en vez de fundirse con ella.
HOJAS_U = (
    (0.0, 0.50, 0.87),
    (-0.55, 0.45, 0.70),
    (0.55, 0.45, 0.70),
    (-0.85, 0.10, 0.50),
    (0.85, 0.10, 0.50),
    (0.0, -0.55, 0.83),
    (-0.50, -0.70, 0.50),
    (0.50, -0.70, 0.50),
    (-0.70, 0.70, 0.40),
    (0.70, 0.70, 0.40),
)

# Los tres tramos de cada cuerno: dirección, longitud y radios.
# Se curva hacia afuera y hacia arriba como una ramita; los tramos se
# solapan (avanzan el 70 % de su longitud) para que con el redondeo no
# se queden como bolitas separadas.
CUERNOS = (
    ((0.60, 0.10, 0.75), 0.070, 0.045, 0.030),
    ((0.85, 0.05, 0.50), 0.065, 0.030, 0.017),
    ((0.95, 0.00, 0.25), 0.060, 0.017, 0.006),
)


def quitar_ojos(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Quita los ojos de puntos del bloque: ahora llevan blanco e iris."""
    for pieza in list(grupos["cuello"]):
        if "ojo_" in pieza.name:
            grupos["cuello"].remove(pieza)
            bpy.data.objects.remove(pieza, do_unlink=True)


def cara(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Ojos con blanco, iris y brillo, más cejas, nariz, boca y mejillas."""
    mat_blanco = bloque.material("blanco_ojo", BLANCO_OJO, rugosidad=0.5)
    mat_iris = bloque.material("iris", IRIS, rugosidad=0.4)
    mat_brillo = bloque.material("brillo", (1.0, 1.0, 1.0), rugosidad=0.2)
    mat_ceja = bloque.material("ceja", comp.CUNERO)
    mat_boca = bloque.material("boca", BOCA)
    mat_mejilla = bloque.material("mejilla", MEJILLA)

    # Ojos: la esfera blanca asoma de la cara, el iris va pegado por
    # delante y el brillo, desplazado, es lo que da vida a la mirada.
    for lado, x in (("izq", -0.065), ("der", 0.065)):
        blanco = bloque.esfera(f"ojo_blanco_{lado}", (x, -0.160, 1.525), 0.052, mat_blanco, escala=(1.0, 0.75, 1.15))
        iris = bloque.esfera(f"ojo_iris_{lado}", (x, -0.196, 1.522), 0.030, mat_iris, escala=(1.0, 0.60, 1.15))
        brillo = bloque.esfera(f"ojo_brillo_{lado}", (x - 0.011, -0.213, 1.537), 0.009, mat_brillo)
        grupos["cuello"] += [blanco, iris, brillo]

    # Cejas: inclinadas con el extremo exterior hacia arriba (aire
    # amable). Giro sobre Y, que es lo que levanta los extremos en X.
    # La y va pegada a la cara: con el redondeo, si se aleja, flota.
    for lado, x, giro in (("izq", -0.065, 12), ("der", 0.065, -12)):
        ceja = bloque.caja(f"ceja_{lado}", (x, -0.162, 1.585), (0.055, 0.02, 0.014), mat_ceja)
        ceja.rotation_euler = (0.0, math.radians(giro), 0.0)
        grupos["cuello"].append(ceja)

    nariz = bloque.esfera("nariz", (0.0, -0.198, 1.475), 0.034, bloque.material("piel_sombra", PIEL_SOMBRA))
    boca = bloque.caja("boca", (0.0, -0.182, 1.425), (0.052, 0.015, 0.012), mat_boca)
    grupos["cuello"] += [nariz, boca]

    for lado, x in (("izq", -0.115), ("der", 0.115)):
        mejilla = bloque.esfera(f"mejilla_{lado}", (x, -0.140, 1.440), 0.032, mat_mejilla, escala=(1.0, 0.45, 0.80))
        grupos["cuello"].append(mejilla)


def ropa_detalles(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Cuello, hebilla, dobladillo, vuelta de botas, correas, mochila y brazaletes."""
    mat_sombra = bloque.material("tunica_sombra", VERDE_SOMBRA)
    mat_oro = bloque.material("oro", bloque.ORO, rugosidad=0.3)
    mat_mochila = bloque.material("mochila", MOCHILA)
    mat_vuelta = bloque.material("vuelta_bota", VUELTA_BOTA)

    # Cuello de la túnica y dobladillo de la falda.
    grupos["tronco"].append(bloque.cilindro("cuello_tunica", (0.0, 0.0, 1.235), 0.082, 0.045, mat_sombra))
    grupos["cuerpo"].append(bloque.cilindro("dobladillo", (0.0, 0.0, 0.625), 0.25, 0.05, mat_sombra))

    # Hebilla dorada sobre la faja.
    grupos["tronco"].append(bloque.caja("hebilla", (0.0, -0.145, 0.87), (0.07, 0.02, 0.055), mat_oro))

    # Vuelta de las botas: en el tobillo, justo encima del zapato (si
    # va más arriba, en la rodilla, parece rodillera).
    for lado, x in (("izq", -0.10), ("der", 0.10)):
        grupos[f"cadera_{lado}"].append(bloque.cilindro(f"vuelta_{lado}", (x, 0.0, 0.115), 0.098, 0.06, mat_vuelta))

    # Correas de la mochila sobre el pecho, con su hebilla.
    for lado, x in (("izq", -0.13), ("der", 0.13)):
        grupos["tronco"].append(bloque.caja(f"correa_{lado}", (x, -0.135, 1.04), (0.045, 0.02, 0.26), mat_mochila))
    grupos["tronco"].append(bloque.caja("hebilla_correa", (0.13, -0.150, 0.97), (0.05, 0.015, 0.035), mat_oro))

    # Mochila pequeña con adorno de hoja (ficha 01).
    grupos["tronco"].append(bloque.caja("mochila", (0.0, 0.185, 1.00), (0.30, 0.13, 0.34), mat_mochila))
    grupos["tronco"].append(bloque.esfera("mochila_hoja", (0.0, 0.252, 1.10), 0.05, bloque.material("hoja", comp.HOJA), escala=(1.0, 0.3, 1.0)))

    # Brazaletes de enredadera en las muñecas.
    mat_enredadera = bloque.material("enredadera", comp.ENREDADERA)
    for lado, x, giro in (("izq", -0.275, 10), ("der", 0.275, -10)):
        grupos[f"hombro_{lado}"].append(bloque.cilindro(f"brazalete_{lado}", (x, 0.0, 0.83), 0.065, 0.05, mat_enredadera, (0.0, math.radians(giro), 0.0)))


def cuernos_curvos(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Cuernos de madera en tres tramos encadenados, curvados hacia afuera."""
    mat_cuerno = bloque.material("cuerno", comp.CUNERO)
    centro = (0.0, -0.03, 1.50)
    radio = 0.165

    for lado, signo in (("izq", -1.0), ("der", 1.0)):
        # Raíz justo dentro de la cabeza (distancia 0,143 < 0,165) para
        # que el cuerno nazca de ella y no parezca que flota.
        punta = (signo * 0.115, 0.01, 1.575)
        for i, (direccion, longitud, radio_base, radio_punta) in enumerate(CUERNOS):
            u = comp.normalizar((signo * direccion[0], direccion[1], direccion[2]))
            centro_tramo = tuple(punta[j] + u[j] * longitud / 2 for j in range(3))
            bpy.ops.mesh.primitive_cone_add(
                radius1=radio_base,
                radius2=radio_punta,
                depth=longitud,
                vertices=16,
                location=centro_tramo,
                rotation=comp.giro_a(u),
            )
            tramo = bloque.colocar(bpy.context.active_object, mat_cuerno, f"cuerno_{lado}_{i}")
            grupos["cuello"].append(tramo)
            # El tramo avanza menos de su longitud: el siguiente empieza
            # dentro del anterior y la rama queda continua.
            avance = longitud * (0.7 if i < len(CUERNOS) - 1 else 1.0)
            punta = tuple(punta[j] + u[j] * avance for j in range(3))

        # Comprobación de que la raíz queda dentro de la cabeza.
        distancia = math.sqrt(sum((punta[j] - centro[j]) ** 2 for j in range(3)))
        if distancia <= radio:
            raise RuntimeError(f"El cuerno {lado} termina dentro de la cabeza")


def corona_de_hojas(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Diez hojas aplanadas que salen de la capucha, en dos verdes.

    Cada hoja es un cono aplanado apuntando hacia fuera: la mitad de la
    base queda dentro de la capucha, así que no se mueve ni flota.
    """
    mat_hoja = bloque.material("hoja", comp.HOJA)
    mat_hoja_clara = bloque.material("hoja_clara", VERDE_HOJA_CLARO)
    centro = (0.0, 0.08, 1.525)
    radio = 0.175

    for i, direccion in enumerate(HOJAS_U):
        u = comp.normalizar(direccion)
        # Centro de la hoja al 80 % del radio: la base entra en la
        # capucha y la punta sobresale 4-5 cm.
        xyz = tuple(centro[j] + u[j] * radio * 0.84 for j in range(3))
        bpy.ops.mesh.primitive_cone_add(
            radius1=0.06,
            radius2=0.0,
            depth=0.13,
            vertices=12,
            location=xyz,
            rotation=comp.giro_a(u),
        )
        # Predomina el verde claro: con el mismo tono que la capucha, las
        # hojas se fundían y parecían una boina.
        hoja = bloque.colocar(bpy.context.active_object, mat_hoja if i % 4 == 0 else mat_hoja_clara, f"hoja_{i}")
        # Aplana la hoja en el eje transversal para que sea una lámina.
        hoja.scale = (1.0, 0.3, 1.0)
        grupos["cuello"].append(hoja)


def alargar_cuello(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Estira el cuello del bloque para que una la cabeza con el torso.

    Con el redondeo, el cuello original (10 cm) dejaba 3 cm de aire
    entre la mandíbula y los hombros: se estira y se engrosa hasta que
    muerde las dos piezas.
    """
    for piezas in grupos.values():
        for pieza in piezas:
            if pieza.name.endswith("_cuello"):
                # 1,18 → 1,40 antes del redondeo: muerde la mandíbula
                # (1,35) y el torso (1,19) por los dos lados.
                pieza.location.z = 1.29
                pieza.scale = (1.3, 1.3, 2.2)


def cerrar_huecos(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Estira torso y piernas para que no se abra el fondo entre piezas.

    El subdivisión encoge cada pieza un 3-5 %: en tres juntas se veía el
    fondo (cuello-torso, torso-falda y falda-piernas). Se solapan de
    sobra para que siempre haya pieza por delante.
    """
    for piezas in grupos.values():
        for pieza in piezas:
            if pieza.name.endswith("_torso"):
                pieza.scale.z = 1.15  # 0,76 → 1,24: muerde cuello y falda
            elif "pierna_" in pieza.name:
                pieza.location.z = 0.405  # el pie sigue tocando el zapato
                pieza.scale.z = 1.25  # 0,08 → 0,73: sube bajo la falda


def redondear(grupos: dict[str, list[bpy.types.Object]]) -> None:
    """Suaviza todas las piezas: sombra lisa + un nivel de subdivisión.

    Es el "redondeo" que convierte las cajas del bloque en formas
    cartoonescas. Un nivel basta y no cuesta apenas en el render.
    """
    for piezas in grupos.values():
        for pieza in piezas:
            for poligono in pieza.data.polygons:
                poligono.use_smooth = True
            modificador = pieza.modifiers.new("subsurf", "SUBSURF")
            modificador.levels = 1
            modificador.render_levels = 1


def render(nombre: str, camara: tuple[float, float, float], giro_z: float, escala: float, tamano: int) -> None:
    """Un render de Tavi desde la posición y encuadre indicados."""
    camara_obj = bpy.context.scene.camera
    camara_obj.location = camara
    camara_obj.rotation_euler = (math.radians(90), 0.0, math.radians(giro_z))
    camara_obj.data.ortho_scale = escala
    bpy.context.scene.render.resolution_x = tamano
    bpy.context.scene.render.resolution_y = tamano
    bpy.context.scene.render.filepath = nombre
    print(f"[personaje-tavi] Render en {nombre} ...")
    bpy.ops.render.render(write_still=True)


def construir_tavi() -> dict[str, list[bpy.types.Object]]:
    """Monta a Tavi entero en una escena limpia y devuelve sus piezas.

    Lo usan este guion y los siguientes del pipeline (textura, rig,
    animaciones y exportación) para no repetir la construcción.
    """
    bloque.borrar_escena()
    bloque.preparar_escena()
    # AgX (la vista por defecto de Blender 4) lava los colores: la piel
    # salía casi igual que el fondo y el cuello "desaparecía". Con
    # Standard, la paleta sale tal cual.
    bpy.context.scene.view_settings.view_transform = "Standard"

    grupos = bloque.construir_personaje("tavi")
    quitar_ojos(grupos)
    cara(grupos)
    ropa_detalles(grupos)
    cuernos_curvos(grupos)
    corona_de_hojas(grupos)
    alargar_cuello(grupos)
    cerrar_huecos(grupos)
    comp.repintar(grupos, "tavi", comp.PALETA_TAVI)
    redondear(grupos)
    return grupos


def main() -> None:
    construir_tavi()

    bloque.configurar_render(boceto=True, ancho=900, alto=900, salida=RUTA_FRENTE)
    render(RUTA_FRENTE, (0.0, -7.0, 1.0), 0.0, 2.4, 900)
    render(RUTA_TRES_CUARTOS, (4.0, -4.0, 1.0), 45.0, 2.4, 900)
    render(RUTA_CARA, (0.0, -7.0, 1.55), 0.0, 0.9, 700)
    print("[personaje-tavi] Hecho.")


if __name__ == "__main__":
    main()
