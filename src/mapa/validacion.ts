/**
 * Validación de un nivel: lógica PURA, se prueba con Vitest.
 *
 * Comprueba las cosas que "un nivel puede verse bien y ser imposible"
 * (referencias-s02.md §2): que el recorrido se pueda recorrer de
 * principio a fin sin caerse a un hueco, y que los datos no tengan
 * errores tontos (ids repetidos, tamaños negativos, checkpoint final
 * sin salida...).
 */
import type { Caja, Nivel, Paso } from './tipos';

/** Los suelos pueden tocarse hasta por este margen (en metros). */
const TOLERANCIA_TOQUE = 0.01;

/**
 * Solape mínimo (en metros) que dos suelos tienen que compartir para
 * considerar que por ahí se pasa. Sin este mínimo, dos losas que se rozan
 * por una esquina darían "conectado" y el jugador se caería igual.
 */
const SOLAPE_MINIMO = 2;

/** Devuelve la lista de problemas. Vacía = el nivel está bien. */
export function validarNivel(nivel: Nivel): string[] {
  const problemas: string[] = [];

  problemas.push(...comprobarIds(nivel));
  problemas.push(...comprobarCajas(nivel.suelos, 'suelo'));
  problemas.push(...comprobarCajas(nivel.estructura, 'estructura'));
  problemas.push(...comprobarCajas(nivel.obstaculos, 'obstáculo', true));
  problemas.push(...comprobarPasos(nivel.pasos ?? []));
  problemas.push(...comprobarMarcas(nivel));
  problemas.push(...comprobarMovimientos(nivel));

  if (nivel.suelos.length > 1) {
    problemas.push(...comprobarContinuidad(nivel.suelos));
  }

  problemas.push(
    ...comprobarBordes(nivel.suelos, nivel.estructura, nivel.pasos ?? []),
  );

  return problemas;
}

/** Que no haya dos cosas con el mismo id (a la hora de depurar, es oro). */
function comprobarIds(nivel: Nivel): string[] {
  const vistos = new Set<string>();
  const duplicados: string[] = [];

  const revisar = (id: string): void => {
    if (vistos.has(id)) duplicados.push(id);
    vistos.add(id);
  };

  nivel.suelos.forEach((c) => revisar(c.id));
  nivel.estructura.forEach((c) => revisar(c.id));
  nivel.obstaculos.forEach((c) => revisar(c.id));
  nivel.marcas.forEach((m) => revisar(m.id));
  (nivel.pasos ?? []).forEach((p) => revisar(p.id));

  return duplicados.map((id) => `id repetido: "${id}"`);
}

/** Tamaños positivos y coordenadas finitas (ni NaN ni Infinity). */
function comprobarCajas(
  cajas: Caja[],
  grupo: string,
  permitirMovimiento = false,
): string[] {
  const problemas: string[] = [];

  for (const caja of cajas) {
    const t = caja.tamaño;
    if (t.x <= 0 || t.y <= 0 || t.z <= 0) {
      problemas.push(
        `${grupo} "${caja.id}": tamaño no positivo (${t.x}, ${t.y}, ${t.z})`,
      );
    }
    const p = caja.posicion;
    if (![p.x, p.y, p.z, t.x, t.y, t.z].every(Number.isFinite)) {
      problemas.push(`${grupo} "${caja.id}": coordenada no finita`);
    }
    // Un suelo o un muro que se moviera sería un error: el movimiento solo
    // lo llevan los obstáculos, que es para lo que existe este campo.
    if (!permitirMovimiento && caja.movimiento !== undefined) {
      problemas.push(
        `${grupo} "${caja.id}": un movimiento solo puede ir en un obstáculo`,
      );
    }
    // Una pieza no puede ser a la vez invisible y sin colisión: no
    // sería ni dibujo ni choque (dato inútil, señal de un error).
    if (caja.soloColision === true && caja.soloDibujo === true) {
      problemas.push(
        `${grupo} "${caja.id}": no puede ser soloColision y soloDibujo a la vez`,
      );
    }
    // Un cilindro se define por su radio: si x y z no son iguales, el
    // radio sería ambiguo (#166, fuente redonda).
    if (caja.cilindro === true && Math.abs(t.x - t.z) > 1e-9) {
      problemas.push(
        `${grupo} "${caja.id}": un cilindro necesita tamaño.x == tamaño.z (${t.x} vs ${t.z})`,
      );
    }
    // El paseo (NPCs, #159) es una pieza que se mueve sola: se ve Y
    // choca (la colisión cinemática la da `fisica/npcs.ts` con el mismo
    // estado que el dibujo, así que no se queda en la caja original).
    // Un `soloDibujo` con paseo sería invisible al choque y un
    // `soloColision` un obstáculo que no se ve; y nunca junto a un
    // `movimiento` (dos formas de mover la misma pieza a la vez: una
    // apaga a la otra).
    const paseo = caja.paseo;
    if (paseo !== undefined) {
      if (caja.soloDibujo === true || caja.soloColision === true) {
        problemas.push(
          `${grupo} "${caja.id}": un paseo necesita una pieza visible y con colisión (ni soloDibujo ni soloColision)`,
        );
      }
      if (caja.movimiento !== undefined) {
        problemas.push(
          `${grupo} "${caja.id}": no puede tener paseo y movimiento a la vez`,
        );
      }
      if (paseo.waypoints.length < 2) {
        problemas.push(
          `${grupo} "${caja.id}": el paseo necesita al menos 2 waypoints (hay ${paseo.waypoints.length})`,
        );
      }
      if (!Number.isFinite(paseo.semilla)) {
        problemas.push(`${grupo} "${caja.id}": semilla de paseo no finita`);
      }
      if (
        !paseo.waypoints.every(
          (punto) =>
            Number.isFinite(punto.x) &&
            Number.isFinite(punto.y) &&
            Number.isFinite(punto.z),
        )
      ) {
        problemas.push(
          `${grupo} "${caja.id}": waypoint de paseo con coordenada no finita`,
        );
      }
    }
  }

  return problemas;
}

/**
 * Tiene que haber exactamente una salida, al menos un checkpoint, y el
 * checkpoint más lejano (el final) no puede estar encima de la salida.
 *
 * Ojo: antes había una marca `meta` aparte; el usuario la quitó
 * (2026-12-21, "el circulo blanco lo quitas"). La meta es ahora el hueco
 * roto de la pared del fondo y quien la marca es el último checkpoint.
 */
function comprobarMarcas(nivel: Nivel): string[] {
  const problemas: string[] = [];
  const contar = (tipo: string): number =>
    nivel.marcas.filter((m) => m.tipo === tipo).length;

  const salidas = contar('salida');
  const checkpoints = contar('checkpoint');

  if (salidas !== 1) problemas.push(`debe haber 1 salida, hay ${salidas}`);
  if (checkpoints < 1) {
    problemas.push(`debe haber al menos 1 checkpoint, hay ${checkpoints}`);
  }

  const salida = nivel.marcas.find((m) => m.tipo === 'salida');
  if (salida !== undefined && checkpoints > 0) {
    let lejana = 0;
    for (const marca of nivel.marcas) {
      if (marca.tipo !== 'checkpoint') continue;
      lejana = Math.max(
        lejana,
        Math.hypot(
          salida.posicion.x - marca.posicion.x,
          salida.posicion.z - marca.posicion.z,
        ),
      );
    }
    if (lejana < 1) {
      problemas.push('el checkpoint final está encima de la salida');
    }
  }

  for (const marca of nivel.marcas) {
    if (marca.radio <= 0) {
      problemas.push(`marca "${marca.id}": radio no positivo`);
    }
  }

  return problemas;
}

/** Los ciclos tienen que durar más de cero: un ciclo de 0 s es un NaN. */
function comprobarMovimientos(nivel: Nivel): string[] {
  const problemas: string[] = [];

  for (const obstaculo of nivel.obstaculos) {
    const mov = obstaculo.movimiento;
    if (mov === undefined) {
      problemas.push(`obstáculo "${obstaculo.id}": sin movimiento`);
      continue;
    }

    if (mov.tipo === 'recorrido') {
      if (mov.duracion <= 0 || mov.espera < 0) {
        problemas.push(
          `obstáculo "${obstaculo.id}": duración o espera no válida`,
        );
      }
    } else {
      const { altura, esperaArriba, duracionCaida, esperaSuelo } = mov;
      if (
        altura <= 0 ||
        esperaArriba < 0 ||
        duracionCaida <= 0 ||
        esperaSuelo < 0
      ) {
        problemas.push(
          `obstáculo "${obstaculo.id}": parámetros de caída no válidos`,
        );
      }
    }
  }

  return problemas;
}

/**
 * Todos los suelos tienen que estar conectados entre sí: si alguno queda
 * suelto, hay un tramo del recorrido al que no se llega (o un hueco en el
 * que se cae). Se resuelve con un recorrido en anchura desde el primer
 * suelo, igual que se resolvería un laberinto.
 */
function comprobarContinuidad(suelos: Caja[]): string[] {
  const alcanzables = new Set<number>([0]);
  const pendientes = [0];

  while (pendientes.length > 0) {
    const actual = pendientes.pop();
    if (actual === undefined) break;
    const cajaActual = suelos[actual];
    if (cajaActual === undefined) break;

    suelos.forEach((otro, indice) => {
      if (!alcanzables.has(indice) && conectados(cajaActual, otro)) {
        alcanzables.add(indice);
        pendientes.push(indice);
      }
    });
  }

  return suelos
    .filter((_suelo, indice) => !alcanzables.has(indice))
    .map(
      (suelo) => `suelo "${suelo.id}" no está conectado al resto del recorrido`,
    );
}

/**
 * ¿Se puede pasar de un suelo a otro? Tienen que tocarse (o solaparse) en
 * un eje y solaparse lo suficiente en el otro.
 */
function conectados(a: Caja, b: Caja): boolean {
  const ax = limites(a, 'x');
  const az = limites(a, 'z');
  const bx = limites(b, 'x');
  const bz = limites(b, 'z');

  const tocanEnZ =
    az.inicio <= bz.fin + TOLERANCIA_TOQUE &&
    bz.inicio <= az.fin + TOLERANCIA_TOQUE;
  const tocanEnX =
    ax.inicio <= bx.fin + TOLERANCIA_TOQUE &&
    bx.inicio <= ax.fin + TOLERANCIA_TOQUE;

  const solapeX = Math.min(ax.fin, bx.fin) - Math.max(ax.inicio, bx.inicio);
  const solapeZ = Math.min(az.fin, bz.fin) - Math.max(az.inicio, bz.inicio);

  return (
    (tocanEnZ && solapeX >= SOLAPE_MINIMO) ||
    (tocanEnX && solapeZ >= SOLAPE_MINIMO)
  );
}

/** Extremo inicial y final de una caja en un eje. */
function limites(
  caja: Caja,
  eje: 'x' | 'y' | 'z',
): { inicio: number; fin: number } {
  const centro = caja.posicion[eje];
  const tamaño = caja.tamaño[eje] / 2;
  return { inicio: centro - tamaño, fin: centro + tamaño };
}

/**
 * Recorre el borde de cada suelo metro a metro y exige, para cada punto
 * en el que el suelo NO continúa hacia fuera, que haya un muro justo
 * hacia dentro. Así se detectan los huecos por los que el jugador se
 * caería al vacío sin que se vea nada raro en la pantalla.
 *
 * Se saltan los primeros y últimos metro de cada borde: en las esquinas
 * se cruzan dos muros y el muestreo daría falsos positivos. También se
 * saltan los puntos que caen en un `Paso` declarado (el hueco roto del
 * nivel 1): ahí el muro falta a propósito.
 */
function comprobarBordes(
  suelos: Caja[],
  estructura: Caja[],
  pasos: Paso[],
): string[] {
  const problemas: string[] = [];
  const margenEsquina = 1;
  const paso = 1;
  /** Los muros van 0,5 m hacia dentro del borde (medio grosor). */
  const distanciaBorde = 0.5;
  /** El muro tiene que llegar al menos 1 m de alto para sujetar. */
  const alturaMuestra = 1;

  for (const suelo of suelos) {
    const x = limites(suelo, 'x');
    const z = limites(suelo, 'z');

    const bordes = [
      {
        eje: 'x' as const,
        desde: x.inicio,
        hasta: x.fin,
        fijo: z.inicio,
        salida: { x: 0, z: -1 },
      },
      {
        eje: 'x' as const,
        desde: x.inicio,
        hasta: x.fin,
        fijo: z.fin,
        salida: { x: 0, z: 1 },
      },
      {
        eje: 'z' as const,
        desde: z.inicio,
        hasta: z.fin,
        fijo: x.inicio,
        salida: { x: -1, z: 0 },
      },
      {
        eje: 'z' as const,
        desde: z.inicio,
        hasta: z.fin,
        fijo: x.fin,
        salida: { x: 1, z: 0 },
      },
    ];

    for (const borde of bordes) {
      const largo = borde.hasta - borde.desde;
      if (largo <= 2 * margenEsquina) continue;

      const muestras = Math.floor(largo - 2 * margenEsquina) + 1;
      for (let i = 0; i < muestras; i += 1) {
        const t = borde.desde + margenEsquina + i * paso;
        const punto =
          borde.eje === 'x' ? { x: t, z: borde.fijo } : { x: borde.fijo, z: t };

        const fuera = {
          x: punto.x + borde.salida.x * distanciaBorde,
          z: punto.z + borde.salida.z * distanciaBorde,
        };
        // Si por ahí hay suelo, el recorrido sigue: no hace falta muro.
        if (contienePunto(suelos, fuera)) continue;

        // Un paso intencionado (hueco roto, puerta) abre el borde a
        // propósito: tampoco exige muro.
        if (dentroDePaso(pasos, punto, borde.eje)) continue;

        const dentro = {
          x: punto.x - borde.salida.x * distanciaBorde,
          z: punto.z - borde.salida.z * distanciaBorde,
        };
        if (!contienePuntoMuro(estructura, dentro, alturaMuestra)) {
          problemas.push(
            `borde sin muro en "${suelo.id}": (${punto.x}, ${punto.z})`,
          );
        }
      }
    }
  }

  return problemas;
}

/** Los pasos necesitan ancho positivo y coordenadas finitas. */
function comprobarPasos(pasos: Paso[]): string[] {
  const problemas: string[] = [];

  for (const paso of pasos) {
    if (!(paso.ancho > 0)) {
      problemas.push(`paso "${paso.id}": ancho no positivo (${paso.ancho})`);
    }
    const p = paso.posicion;
    if (![p.x, p.y, p.z, paso.ancho].every(Number.isFinite)) {
      problemas.push(`paso "${paso.id}": coordenada no finita`);
    }
  }

  return problemas;
}

/**
 * ¿Este punto del borde cae dentro de un paso intencionado? El paso va
 * declarado sobre la línea del borde (misma coordenada perpendicular, con
 * un margen de 5 cm) y su `ancho` mide lo que abre a lo largo de ese
 * borde, sea horizontal o vertical.
 */
function dentroDePaso(
  pasos: Paso[],
  punto: { x: number; z: number },
  eje: 'x' | 'z',
): boolean {
  const margen = 0.05;
  return pasos.some((paso) => {
    const aLoLargo = eje === 'x' ? punto.x : punto.z;
    const perpendicular = eje === 'x' ? punto.z : punto.x;
    const centro = eje === 'x' ? paso.posicion.x : paso.posicion.z;
    const centroPerpendicular = eje === 'x' ? paso.posicion.z : paso.posicion.x;
    return (
      Math.abs(perpendicular - centroPerpendicular) <= margen &&
      Math.abs(aLoLargo - centro) <= paso.ancho / 2 + margen
    );
  });
}

/** ¿Hay algún suelo que pase por debajo de este punto del plano? */
function contienePunto(suelos: Caja[], p: { x: number; z: number }): boolean {
  const margen = 0.05;
  return suelos.some((suelo) => {
    const x = limites(suelo, 'x');
    const z = limites(suelo, 'z');
    return (
      p.x >= x.inicio - margen &&
      p.x <= x.fin + margen &&
      p.z >= z.inicio - margen &&
      p.z <= z.fin + margen
    );
  });
}

/**
 * ¿Hay algún muro que ocupe este punto a la altura `altura`? Se mira la
 * altura para que la plataforma del terreno (que está 2 m más abajo) no
 * cuente como muro.
 */
function contienePuntoMuro(
  estructura: Caja[],
  p: { x: number; z: number },
  altura: number,
): boolean {
  const margen = 0.05;
  return estructura.some((caja) => {
    const x = limites(caja, 'x');
    const z = limites(caja, 'z');
    const y = limites(caja, 'y');
    return (
      p.x >= x.inicio - margen &&
      p.x <= x.fin + margen &&
      p.z >= z.inicio - margen &&
      p.z <= z.fin + margen &&
      altura >= y.inicio &&
      altura <= y.fin
    );
  });
}
