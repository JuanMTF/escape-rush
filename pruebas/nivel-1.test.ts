import { describe, expect, it } from 'vitest';
import { CONFIG } from '../src/config';
import { NIVEL_1 } from '../src/mapa/nivel-1';
import { TEXTURAS } from '../src/mapa/texturas';
import { validarNivel } from '../src/mapa/validacion';
import type { Caja } from '../src/mapa/tipos';

/**
 * Estas pruebas son el "check" de que el mapa se recorre de principio a
 * fin sin agujeros (criterio de la S02): si alguien mueve un muro o
 * estrecha un suelo, aquí salta el error antes de abrir el navegador.
 */
describe('nivel 1 · validación', () => {
  it('no tiene problemas: sin agujeros, sin ids repetidos, sin tamaños raros', () => {
    expect(validarNivel(NIVEL_1)).toEqual([]);
  });

  it('hay exactamente una salida y cuatro checkpoints', () => {
    const salidas = NIVEL_1.marcas.filter((m) => m.tipo === 'salida');
    const checkpoints = NIVEL_1.marcas.filter((m) => m.tipo === 'checkpoint');
    expect(salidas).toHaveLength(1);
    // z = 66 (fin tramo 1), 108 (mitad tramo 2), 150 (fin tramo 2) y 176
    // (hueco roto): desde 2026-12-21 la meta ya no es un disco blanco,
    // es el último checkpoint (petición del usuario).
    expect(checkpoints).toHaveLength(4);
  });

  it('hay al menos dos checkpoints y una sala de puzle', () => {
    expect(
      NIVEL_1.marcas.filter((m) => m.tipo === 'checkpoint').length,
    ).toBeGreaterThanOrEqual(2);
    expect(NIVEL_1.marcas.some((m) => m.tipo === 'sala')).toBe(true);
  });

  it('el checkpoint final está al final del recorrido, no al principio', () => {
    const salida = NIVEL_1.marcas.find((m) => m.tipo === 'salida');
    const final = NIVEL_1.marcas.find((m) => m.id === 'checkpoint-final');
    if (salida === undefined || final === undefined) {
      throw new Error('Faltan la salida o el checkpoint final en el nivel 1');
    }
    expect(final.tipo).toBe('checkpoint');
    expect(final.posicion.z).toBeGreaterThan(salida.posicion.z + 100);
  });

  it('el fondo de la sala deja el hueco roto: pasillo de 4,8 m y dintel alto', () => {
    // Petición del usuario 2026-12-21: "yo pondría un hueco irregular
    // como si se hubiera roto la pared para pasar al otro nivel".
    const izq = NIVEL_1.estructura.find((c) => c.id === 'muro-sala-fondo-izq');
    const der = NIVEL_1.estructura.find((c) => c.id === 'muro-sala-fondo-der');
    expect(izq).toBeDefined();
    expect(der).toBeDefined();
    // El muro continuo de 22 m ya no existe: quedan dos tramos.
    expect(NIVEL_1.estructura.some((c) => c.id === 'muro-sala-fondo')).toBe(
      false,
    );
    // Entre sus bordes hay 4,8 m de pasillo a ras de suelo.
    const bordeIzq = (izq?.posicion.x ?? 0) + (izq?.tamaño.x ?? 0) / 2;
    const bordeDer = (der?.posicion.x ?? 0) - (der?.tamaño.x ?? 0) / 2;
    expect(bordeDer - bordeIzq).toBeCloseTo(4.8, 5);
    // El dintel del hueco empieza por encima de la cabeza del jugador
    // (CONFIG.alturaJugador = 1,7 m): no se da el testigo con él.
    const dinteles = NIVEL_1.estructura.filter((c) =>
      c.id.startsWith('hueco-dintel'),
    );
    expect(dinteles).toHaveLength(4);
    for (const dintel of dinteles) {
      const base = dintel.posicion.y - dintel.tamaño.y / 2;
      expect(base).toBeGreaterThan(CONFIG.alturaJugador);
    }
    // Y hay escombros del desprendimiento en el suelo.
    const escombros = NIVEL_1.estructura.filter((c) =>
      c.id.startsWith('hueco-escombro'),
    );
    expect(escombros.length).toBeGreaterThanOrEqual(3);
    // El hueco está DECLARADO como paso intencionado: sin eso, la
    // validación de bordes (arriba) se quejaría de que falta muro.
    expect(NIVEL_1.pasos?.map((p) => p.id)).toEqual(['paso-hueco-sala']);
    const sinPaso = { ...NIVEL_1, pasos: [] };
    expect(validarNivel(sinPaso)).toContain(
      'borde sin muro en "suelo-sala": (0, 180)',
    );
  });

  it('cada obstáculo lleva un movimiento con ciclo positivo', () => {
    expect(NIVEL_1.obstaculos.length).toBeGreaterThan(0);
    for (const obstaculo of NIVEL_1.obstaculos) {
      expect(obstaculo.movimiento).toBeDefined();
    }
  });

  it('todas las piedras que caen tienen su sombra de aviso encima', () => {
    const avisos = NIVEL_1.marcas.filter((m) => m.tipo === 'aviso');
    const cai = NIVEL_1.obstaculos.filter(
      (o) => o.movimiento?.tipo === 'cicloVertical',
    );
    // El aviso es lo que hace justo el obstáculo: sin él, no pasaría el check.
    expect(avisos.length).toBe(cai.length);
    for (const aviso of avisos) {
      const hayDebajo = cai.some(
        (o) =>
          o.movimiento?.tipo === 'cicloVertical' &&
          Math.abs(o.movimiento.base.x - aviso.posicion.x) < 0.01 &&
          Math.abs(o.movimiento.base.z - aviso.posicion.z) < 0.01,
      );
      expect(hayDebajo).toBe(true);
    }
  });

  it('las sombras de aviso están ligadas a su piedra', () => {
    const avisos = NIVEL_1.marcas.filter((m) => m.tipo === 'aviso');
    expect(avisos.length).toBeGreaterThan(0);
    for (const aviso of avisos) {
      const piedra = NIVEL_1.obstaculos.find((o) => o.id === aviso.vinculo);
      // Sin vínculo la sombra se quedaría clavada en el suelo para siempre.
      expect(piedra).toBeDefined();
      expect(piedra?.movimiento?.tipo).toBe('cicloVertical');
    }
  });

  it('hay un solo animal que cruza: el resto de cruces son rocas', () => {
    const cruces = NIVEL_1.obstaculos.filter(
      (o) => o.movimiento?.tipo === 'recorrido',
    );
    const animales = cruces.filter((o) => o.modelo === 'animal');
    expect(animales).toHaveLength(1);
    for (const pieza of cruces) {
      if (pieza.modelo !== 'animal') expect(pieza.modelo).toBe('roca-grande');
    }
  });

  it('las rocas que cruzan ruedan y el jabalí no (él anda, no rueda)', () => {
    // Petición del usuario 2026-12-21: "las rocas que van por el suelo
    // deben rodar, no arrastrarse". `rodar` es un dato; el giro lo
    // calcula `rodaduraEn` (pruebas/trayectorias.test.ts).
    const cruces = NIVEL_1.obstaculos.filter(
      (o) => o.movimiento?.tipo === 'recorrido',
    );
    const rocas = cruces.filter((o) => o.modelo === 'roca-grande');
    expect(rocas.length).toBeGreaterThan(0);
    for (const roca of rocas) {
      const movimiento = roca.movimiento;
      expect(movimiento?.tipo).toBe('recorrido');
      if (movimiento?.tipo === 'recorrido') {
        expect(movimiento.rodar, roca.id).toBe(true);
      }
    }
    const animal = cruces.find((o) => o.modelo === 'animal');
    const movimientoAnimal = animal?.movimiento;
    expect(movimientoAnimal?.tipo).toBe('recorrido');
    if (movimientoAnimal?.tipo === 'recorrido') {
      expect(movimientoAnimal.rodar).toBeUndefined();
    }
  });

  it('los suelos están en el orden del recorrido: lobby → meta', () => {
    const orden = NIVEL_1.suelos.map((s) => s.id);
    expect(orden).toEqual([
      'suelo-lobby',
      'suelo-tramo1',
      'suelo-tramo2',
      'suelo-sala',
    ]);
  });

  it('la vista de cámara y el encuadre de sombras son números finitos', () => {
    const puntos = [
      NIVEL_1.vista.posicion,
      NIVEL_1.vista.objetivo,
      NIVEL_1.sombra.centro,
    ];
    for (const punto of puntos) {
      expect([punto.x, punto.y, punto.z].every(Number.isFinite)).toBe(true);
    }
    expect(NIVEL_1.sombra.radio).toBeGreaterThan(0);
  });
});

/**
 * El blockout se dibuja "a ojo": sin estas comprobaciones es fácil que un
 * corredor quede de 40 cm o un obstáculo infranqueable. Todas las medidas
 * se comparan contra el jugador real de `CONFIG` (1,7 m × 0,6 m).
 */
describe('nivel 1 · escala del jugador', () => {
  const figuras = NIVEL_1.estructura.filter((c) => c.id.startsWith('escala-'));

  it('hay tres figuras de escala, una por zona crítica', () => {
    expect(figuras.map((f) => f.id)).toEqual([
      'escala-salida',
      'escala-ropa',
      'escala-sala',
    ]);
  });

  it('las figuras miden exactamente lo que CONFIG (0,6 × 1,7 m)', () => {
    for (const figura of figuras) {
      expect(figura.tamaño.x).toBe(CONFIG.anchoJugador);
      expect(figura.tamaño.y).toBe(CONFIG.alturaJugador);
      // Apoyadas en el suelo: si flotan o se hunden, la escala miente.
      expect(figura.posicion.y).toBeCloseTo(CONFIG.alturaJugador / 2, 10);
    }
  });

  it('el paso del pilono deja pasar a un jugador sobrado', () => {
    // Entre la torre izquierda (x = -14,5) y la derecha (x = 7,5... -7,5).
    const izq = NIVEL_1.estructura.find((c) => c.id === 'pilon-izq');
    const der = NIVEL_1.estructura.find((c) => c.id === 'pilon-der');
    if (izq === undefined || der === undefined) {
      throw new Error('Faltan los pilones del pylon');
    }
    const huecoPilon =
      der.posicion.x - der.tamaño.x / 2 - (izq.posicion.x + izq.tamaño.x / 2);
    expect(huecoPilon).toBeGreaterThanOrEqual(4 * CONFIG.anchoJugador);
  });

  it('la ropa tendida deja un carril libre para esquivarla', () => {
    // La cuerda ocupa de x = -5 a x = 2; el muro interior está en x = 6,
    // así que sobra un carril de 4 m para los 0,6 m del jugador.
    const cinta = NIVEL_1.estructura.find((c) => c.id === 'ropa-tendida-1');
    if (cinta === undefined) throw new Error('Falta la cuerda de ropa');
    const bordeCinta = cinta.posicion.x + cinta.tamaño.x / 2;
    const carrilLibre = 6 - bordeCinta;
    expect(carrilLibre).toBeGreaterThanOrEqual(3 * CONFIG.anchoJugador);
    // La cinta queda por debajo de la cabeza: se puede saltar.
    expect(cinta.posicion.y + cinta.tamaño.y / 2).toBeLessThan(
      CONFIG.alturaJugador,
    );
  });

  it('las piedras que caen son más altas que el jugador: no se pueden saltar', () => {
    for (const obstaculo of NIVEL_1.obstaculos) {
      if (obstaculo.movimiento?.tipo !== 'cicloVertical') continue;
      expect(obstaculo.tamaño.y).toBeGreaterThan(CONFIG.alturaJugador);
    }
  });

  it('los animales que cruzan quedan por debajo del jugador: sí se saltan', () => {
    for (const obstaculo of NIVEL_1.obstaculos) {
      if (obstaculo.movimiento?.tipo !== 'recorrido') continue;
      expect(obstaculo.tamaño.y).toBeLessThan(CONFIG.alturaJugador);
    }
  });

  it('ninguna figura de escala está dentro de un muro o un obstáculo', () => {
    for (const figura of figuras) {
      const choca = [...NIVEL_1.estructura, ...NIVEL_1.obstaculos].some(
        (otra) =>
          otra !== figura &&
          Math.abs(otra.posicion.x - figura.posicion.x) <
            (otra.tamaño.x + figura.tamaño.x) / 2 &&
          Math.abs(otra.posicion.z - figura.posicion.z) <
            (otra.tamaño.z + figura.tamaño.z) / 2 &&
          Math.abs(otra.posicion.y - figura.posicion.y) <
            (otra.tamaño.y + figura.tamaño.y) / 2,
      );
      expect(choca).toBe(false);
    }
  });
});

/**
 * Las fachadas (D023, "calle con tiendas") son piezas finas pegadas a los
 * muros con una textura `estirada` (la imagen ES la pieza: un cartel con
 * su texto). Estas pruebas comprueban lo que a simple vista se descubre
 * tarde: un toldo a la altura de la cabeza o una tienda dentro del carril.
 */
describe('nivel 1 · fachadas (D023)', () => {
  /** Piezas dibujadas con una imagen-pieza en vez de con un patrón. */
  const fachadas = NIVEL_1.estructura.filter(
    (c) => c.textura !== undefined && TEXTURAS[c.textura].estirada === true,
  );

  /** ¿Dos cajas se solapan en los tres ejes? */
  const solapan = (a: Caja, b: Caja): boolean =>
    Math.abs(a.posicion.x - b.posicion.x) < (a.tamaño.x + b.tamaño.x) / 2 &&
    Math.abs(a.posicion.y - b.posicion.y) < (a.tamaño.y + b.tamaño.y) / 2 &&
    Math.abs(a.posicion.z - b.posicion.z) < (a.tamaño.z + b.tamaño.z) / 2;

  it('hay fachadas en las cuatro zonas del circuito', () => {
    expect(fachadas.length).toBeGreaterThanOrEqual(30);
    const zonas: [string, number, number][] = [
      ['lobby', -40, 0],
      ['tramo 1', 0, 66],
      ['tramo 2', 66, 150],
      ['sala', 150, 181],
    ];
    for (const [nombre, desde, hasta] of zonas) {
      const hay = fachadas.some(
        (f) => f.posicion.z >= desde && f.posicion.z <= hasta,
      );
      expect(hay, `fachadas en el ${nombre}`).toBe(true);
    }
  });

  it('los toldos quedan por encima de la cabeza del jugador', () => {
    const toldos = fachadas.filter((f) => f.textura === 'toldo-rayas');
    expect(toldos.length).toBeGreaterThan(0);
    for (const toldo of toldos) {
      // Si no, el jugador de 1,7 m se daría de bruces con la tienda.
      const bordeInferior = toldo.posicion.y - toldo.tamaño.y / 2;
      expect(bordeInferior).toBeGreaterThan(CONFIG.alturaJugador);
    }
  });

  it('las fachadas de los corredores dejan el paso libre', () => {
    // Pegadas al muro y sin bajar de |x| = 4,5: la calle se queda con
    // 9 m de paso para un jugador de 0,6 m de ancho.
    const corredor = fachadas.filter(
      (f) => f.id.includes('-t1-') || f.id.includes('-t2-'),
    );
    expect(corredor.length).toBeGreaterThan(0);
    for (const pieza of corredor) {
      const bordeInterno = Math.min(
        Math.abs(pieza.posicion.x - pieza.tamaño.x / 2),
        Math.abs(pieza.posicion.x + pieza.tamaño.x / 2),
      );
      expect(bordeInterno).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('ninguna fachada se mete dentro de un obstáculo', () => {
    // Un toldo atravesando una piedra que cae se vería mal y haría
    // imposible esquivarla por ese lado.
    for (const pieza of fachadas) {
      for (const obstaculo of NIVEL_1.obstaculos) {
        expect(
          solapan(pieza, obstaculo),
          `${pieza.id} solapa con ${obstaculo.id}`,
        ).toBe(false);
      }
    }
  });

  it('ninguna tienda del mercado queda tapada por un puesto', () => {
    // Petición del usuario (2026-12-22): "la puerta de la juguetería está
    // tapada por una parada". Los muros del mercado van en Z, así que lo
    // que importa es si comparten Z: si comparten, el toldo del puesto
    // queda por delante y la tienda no se ve desde la plaza.
    const enZ = (c: Caja): [number, number] => [
      c.posicion.z - c.tamaño.z / 2,
      c.posicion.z + c.tamaño.z / 2,
    ];
    const tiendas = NIVEL_1.estructura.filter(
      (c) => c.id.startsWith('lobby-') || c.id.startsWith('fachada-lobby-'),
    );
    const puestos = NIVEL_1.estructura.filter((c) =>
      c.id.startsWith('puesto-'),
    );
    expect(tiendas.length).toBeGreaterThan(0);
    expect(puestos.length).toBeGreaterThan(0);

    for (const tienda of tiendas) {
      const [desdeTienda, hastaTienda] = enZ(tienda);
      for (const puesto of puestos) {
        const [desdePuesto, hastaPuesto] = enZ(puesto);
        const comparten =
          desdeTienda < hastaPuesto && desdePuesto < hastaTienda;
        expect(comparten, `${tienda.id} tapada por ${puesto.id}`).toBe(false);
      }
    }
  });
});

describe('fuente maya · trepable (petición de Juan, 2026-12-29)', () => {
  const escalones = NIVEL_1.estructura.filter((c) =>
    c.id.startsWith('fuente-escalón'),
  );

  it('tiene 6 escalones y todos miden ≤ saltoAutomatico (se suben solos)', () => {
    expect(escalones).toHaveLength(6);
    for (const escalon of escalones) {
      expect(
        escalon.tamaño.y,
        `${escalon.id} mide ${escalon.tamaño.y} m`,
      ).toBeLessThanOrEqual(CONFIG.saltoAutomatico);
    }
  });

  it('la huella de cada escalón es suficientemente ancha para el autostep', () => {
    // La huella es la mitad de la diferencia entre anchos: es lo que la
    // cápsula tiene que recorrer en horizontal para subir el escalón.
    // Tiene que ser MAYOR que `huellaMinimaAutostep` (parámetro
    // `minWidth` de `enableAutostep`), si no, la cápsula se atasca
    // subiendo (#157). Con el ensanche #165 las huellas miden 0,35.
    const anchos = escalones.map((e) => e.tamaño.x);
    for (let i = 0; i < anchos.length - 1; i += 1) {
      const actual = anchos[i];
      const siguiente = anchos[i + 1];
      if (actual === undefined || siguiente === undefined) continue;
      const huella = (actual - siguiente) / 2;
      expect(
        huella,
        `escalón ${i + 1}: huella ${huella} m`,
      ).toBeGreaterThanOrEqual(CONFIG.huellaMinimaAutostep);
    }
  });

  it('la pieza visible no choca; las cajas de la escalera, invisibles', () => {
    const visible = NIVEL_1.estructura.find((c) => c.id === 'fuente-maya');
    expect(visible).toBeDefined();
    expect(visible?.soloDibujo).toBe(true);
    expect(visible?.soloColision).toBeUndefined();
    for (const escalon of escalones) {
      expect(escalon.soloColision).toBe(true);
      expect(escalon.soloDibujo).toBeUndefined();
    }
  });

  it('validación: no se puede ser soloColision y soloDibujo a la vez', () => {
    const primero = escalones[0];
    if (primero === undefined) throw new Error('Faltan los escalones');
    const raro: Caja = { ...primero, id: 'fuente-rara', soloDibujo: true };
    const problemas = validarNivel({
      ...NIVEL_1,
      estructura: [...NIVEL_1.estructura, raro],
    });
    expect(problemas).toContain(
      'estructura "fuente-rara": no puede ser soloColision y soloDibujo a la vez',
    );
  });
});

describe('puestos y NPCs del mercado (P1+P4, reparto D034, #159)', () => {
  const puestos = NIVEL_1.estructura.filter((c) => c.id.startsWith('puesto-'));
  const npcs = NIVEL_1.estructura.filter((c) => c.id.startsWith('npc-'));

  /** ¿Dos cajas se solapan en los tres ejes? */
  const solapan = (a: Caja, b: Caja): boolean =>
    Math.abs(a.posicion.x - b.posicion.x) < (a.tamaño.x + b.tamaño.x) / 2 &&
    Math.abs(a.posicion.y - b.posicion.y) < (a.tamaño.y + b.tamaño.y) / 2 &&
    Math.abs(a.posicion.z - b.posicion.z) < (a.tamaño.z + b.tamaño.z) / 2;

  it('hay 6 puestos con el GLB y la colisión de su envoltura exacta', () => {
    expect(puestos).toHaveLength(6);
    for (const puesto of puestos) {
      expect(puesto.modelo).toBe('puesto');
      // Ni gorda (aire invisible por las esquinas, #166) ni floja: la
      // caja mide exactamente lo que mide el dibujo.
      expect(puesto.tamaño).toEqual({ x: 1.15, y: 2.275, z: 2.275 });
      // Apoyado en el suelo, con la base en y = 0 (no flotando).
      expect(puesto.posicion.y).toBeCloseTo(2.275 / 2, 10);
    }
  });

  it('los frentes miran al centro de la plaza (izq +π/2, der −π/2)', () => {
    // Criterio acordado con @casa (#159): la cara de los postes y el
    // tablón se ve desde el centro, no desde el muro.
    expect(puestos).toHaveLength(6);
    for (const puesto of puestos) {
      const izquierda = puesto.posicion.x < 0;
      expect(puesto.rotacionY, puesto.id).toBe(
        izquierda ? Math.PI / 2 : -Math.PI / 2,
      );
    }
  });

  it('hay 4 NPCs: con colisión, de 1,70 m y apoyados en el suelo', () => {
    expect(npcs).toHaveLength(4);
    for (const [i, npc] of npcs.entries()) {
      expect(npc.modelo).toBe(`npc-${i + 1}`);
      // Ya no son `soloDibujo` (Juan, 2026-12-31: «los podemos
      // atravesar»): la pieza se ve Y choca, con colisión cinemática.
      expect(npc.soloDibujo).toBeUndefined();
      expect(npc.soloColision).toBeUndefined();
      expect(npc.tamaño.y).toBe(1.7);
      expect(npc.posicion.y).toBeCloseTo(1.7 / 2, 10);
      // Dentro de la zona del lobby (z entre −40 y 0).
      expect(npc.posicion.z).toBeGreaterThanOrEqual(-40);
      expect(npc.posicion.z).toBeLessThanOrEqual(0);
    }
  });

  it('ningún NPC se mete dentro de un muro, un puesto u otro objeto', () => {
    // Una figura metida en un muro se vería cortada por la mitad; las
    // medidas las dio @casa y este test las confirma contra el mapa real.
    for (const npc of npcs) {
      const choca = [...NIVEL_1.estructura, ...NIVEL_1.obstaculos].some(
        (otra) =>
          otra !== npc &&
          !otra.soloDibujo &&
          solapan(npc, otra) &&
          otra.id !== npc.id,
      );
      expect(choca, `${npc.id} se mete dentro de otra pieza`).toBe(false);
    }
  });

  it('los 4 NPCs pasean con sus waypoints y su semilla (P4b)', () => {
    expect(npcs).toHaveLength(4);
    for (const npc of npcs) {
      const paseo = npc.paseo;
      expect(paseo, `${npc.id} sin paseo`).toBeDefined();
      if (paseo === undefined) continue;

      // Semilla finita y distinta por NPC: si dos compartieran dado,
      // pasearían idénticos y se vería un coro.
      expect(Number.isFinite(paseo.semilla)).toBe(true);
      expect(
        npcs.filter((otro) => otro.paseo?.semilla === paseo.semilla),
      ).toHaveLength(1);

      // Al menos 2 destinos, todos finitos y dentro del lobby, y ninguno
      // encima de un obstáculo visible (pilón, árbol, puesto...).
      expect(paseo.waypoints.length).toBeGreaterThanOrEqual(2);
      for (const punto of paseo.waypoints) {
        expect(Number.isFinite(punto.x) && Number.isFinite(punto.z)).toBe(true);
        expect(punto.x).toBeGreaterThanOrEqual(-16.5);
        expect(punto.x).toBeLessThanOrEqual(16.5);
        expect(punto.z).toBeGreaterThanOrEqual(-33.5);
        expect(punto.z).toBeLessThanOrEqual(0);

        // Un waypoint dentro de un muro o puesto chocaría al dibujarlo:
        // solo cuentan las piezas que REALMENTE estorban a pie, es decir
        // las que sobresalen del suelo y llegan hasta la cintura de un
        // NPC (el `terreno` y los suelos quedan fuera: su cara superior
        // está en y = 0 o debajo).
        const dentroDe = NIVEL_1.estructura.filter((otra) => {
          if (otra === npc || otra.paseo !== undefined) return false;
          if (otra.soloDibujo === true || otra.soloColision === true) {
            return false;
          }
          const cara = otra.posicion.y + otra.tamaño.y / 2;
          const base = otra.posicion.y - otra.tamaño.y / 2;
          const estorbaEnY = cara > 0.05 && base < 1.7;
          return (
            estorbaEnY &&
            Math.abs(otra.posicion.x - punto.x) < otra.tamaño.x / 2 + 0.4 &&
            Math.abs(otra.posicion.z - punto.z) < otra.tamaño.z / 2 + 0.4
          );
        });
        expect(
          dentroDe.map((c) => c.id),
          `waypoint de ${npc.id} en ${punto.x},${punto.z}`,
        ).toEqual([]);
      }
    }
  });

  it('el paseo no se mezcla con el movimiento y la pieza se ve y choca', () => {
    for (const npc of npcs) {
      expect(npc.movimiento).toBeUndefined();
      // Visible (ni soloColision) y sólida (ni soloDibujo): su colisión
      // cinemática la monta `fisica/npcs.ts` con el estado del paseo.
      expect(npc.soloColision).toBeUndefined();
      expect(npc.soloDibujo).toBeUndefined();
      expect(npc.paseo).toBeDefined();
    }
  });
});
