import { describe, expect, it } from 'vitest';
import {
  crearPaseo,
  pasear,
  waypointEn,
  type EstadoPaseo,
} from '../src/mapa/paseo';
import type { Paseo, Punto3 } from '../src/mapa/tipos';

/**
 * Paseo aleatorio de los NPCs del mercado (P4, #159): lógica pura, sin
 * three. Aquí se prueba el motor de paseo; que el nivel 1 monte bien el
 * dato de sus 4 NPCs está en `nivel-1.test.ts`.
 */

/** Cuatro puntos en cruz, para tener de dónde sortear. */
const CRUZ: Punto3[] = [
  { x: 0, y: 0, z: 0 },
  { x: 5, y: 0, z: 0 },
  { x: 5, y: 0, z: 5 },
  { x: 0, y: 0, z: 5 },
];

const paseo = (semilla: number, waypoints: Punto3[] = CRUZ): Paseo => ({
  semilla,
  waypoints,
});

/** Estado arrancado en el primer waypoint, con la espera ya consumida. */
function arrancado(p: Paseo): EstadoPaseo {
  const inicio = waypointEn(p.waypoints, 0);
  const estado = crearPaseo(p, inicio);
  estado.espera = 0;
  // Si el primer destino sorteado es el propio punto de partida, la
  // primera llamada a `pasear` "llega" al instante y sortea otro: el test
  // entonces miraría un destino aún no alcanzado. Se fuerza un destino
  // distinto del inicio para que el primer recorrido sea real.
  if (
    waypointEn(p.waypoints, estado.destino).x === inicio.x &&
    waypointEn(p.waypoints, estado.destino).z === inicio.z
  ) {
    estado.destino = (estado.destino + 1) % p.waypoints.length;
  }
  const destino = waypointEn(p.waypoints, estado.destino);
  estado.giro = Math.atan2(destino.x - estado.x, destino.z - estado.z);
  return estado;
}

/**
 * Corre el paseo y llama a `alLlegar` UNA sola vez por llegada (cuando
 * la espera pasa de 0 a más de 0): sin ese corte, la espera de 3 s
 * dispararía el callback 180 veces con el mismo destino. Si el callback
 * devuelve `true`, el recorrido se detiene AHÍ MISMO (justo al llegar,
 * antes de que se consuma la espera).
 */
function correr(
  estado: EstadoPaseo,
  pasos: number,
  alLlegar: () => boolean = () => false,
): void {
  let paradoAntes = estado.espera > 0;
  for (let paso = 0; paso < pasos; paso++) {
    pasear(estado, 1 / 60);
    const paradoAhora = estado.espera > 0;
    if (paradoAhora && !paradoAntes && alLlegar()) return;
    paradoAntes = paradoAhora;
  }
}

describe('paseo · llegadas y sorteos', () => {
  it('llega a un waypoint y se planta EXACTAMENTE en él', () => {
    const estado = arrancado(paseo(7));
    // Al llegar, `pasear` planta al NPC en el waypoint, sortea el
    // SIGUIENTE destino y arranca la espera: por eso se guarda la
    // posición en el momento de la llegada (el destino actual ya es
    // otro). Se frena ahí mismo para leer la espera recién puesta.
    let planta: { x: number; z: number } | null = null;
    correr(estado, 60 * 9, () => {
      planta = { x: estado.x, z: estado.z };
      return true;
    });

    expect(planta).not.toBeNull();
    const llegada = planta ?? { x: NaN, z: NaN };
    const hayWaypoint = estado.waypoints.some(
      (punto) => punto.x === llegada.x && punto.z === llegada.z,
    );
    expect(hayWaypoint).toBe(true);
    expect(estado.espera).toBeGreaterThan(2.9);
    expect(estado.caminando).toBe(false);
  });

  it('nunca sortea el mismo waypoint dos veces seguidas', () => {
    const estado = arrancado(paseo(7));
    const visitados: number[] = [];
    correr(estado, 60 * 30 * 40, () => {
      visitados.push(estado.destino);
      return false;
    });

    // 40 llegadas reales (la espera de 3 s no dispara el callback 180
    // veces: `correr` corta en el flanco de subida de la espera).
    expect(visitados.length).toBeGreaterThanOrEqual(30);
    for (let i = 1; i < visitados.length; i++) {
      expect(visitados[i]).not.toBe(visitados[i - 1]);
    }
  });

  it('con 2 waypoints solo alterna entre los dos', () => {
    const dos = [waypointEn(CRUZ, 0), waypointEn(CRUZ, 1)];
    const estado = arrancado(paseo(3, dos));
    const visitados: number[] = [];
    correr(estado, 60 * 30 * 10, () => {
      visitados.push(estado.destino);
      return false;
    });

    expect(visitados.length).toBeGreaterThanOrEqual(8);
    for (let i = 1; i < visitados.length; i++) {
      expect(visitados[i]).not.toBe(visitados[i - 1]);
    }
  });

  it('espera los 3 s del CONFIG antes de volver a andar', () => {
    const estado = arrancado(paseo(7));
    let llegadas = 0;
    // Frena en la primera llegada: la espera recién puesta es de 3 s.
    correr(estado, 60 * 9, () => {
      llegadas++;
      return true;
    });
    expect(llegadas).toBe(1);
    expect(estado.espera).toBeGreaterThan(2.9);

    // Consume la espera: al terminar, vuelve a caminar.
    correr(estado, 60 * 4);
    expect(estado.caminando).toBe(true);
    expect(estado.espera).toBe(0);
  });
});

describe('paseo · determinismo', () => {
  it('misma semilla = mismo recorrido; distinta, casi seguro distinto', () => {
    const recorrido = (semilla: number): string => {
      const estado = arrancado(paseo(semilla));
      const traza: string[] = [];
      correr(estado, 60 * 30 * 12, () => {
        traza.push(`${estado.x.toFixed(3)},${estado.z.toFixed(3)}`);
        return false;
      });
      return traza.join('|');
    };

    const a = recorrido(42);
    expect(a.split('|').length).toBeGreaterThanOrEqual(8);
    expect(recorrido(42)).toBe(a);
    expect(recorrido(43)).not.toBe(a);
  });

  it('el giro nunca se pasa del objetivo (giro limitado)', () => {
    const estado = arrancado(paseo(7));
    // `arrancado` apunta ya al destino; comprobamos en cada paso mientras
    // camina que el giro no se desvía más de lo que un paso le permite.
    for (let paso = 0; paso < 60 * 5; paso++) {
      pasear(estado, 1 / 60);
      if (estado.espera > 0) continue;
      const destino = waypointEn(estado.waypoints, estado.destino);
      const objetivo = Math.atan2(destino.x - estado.x, destino.z - estado.z);
      const delta = Math.atan2(
        Math.sin(objetivo - estado.giro),
        Math.cos(objetivo - estado.giro),
      );
      // 4 rad/s × 1/60 ≈ 0,067 rad por paso: 0,3 deja margen de sobra
      // para el paso en que llega y sortea destino nuevo.
      expect(Math.abs(delta)).toBeLessThan(0.3);
    }
  });
});

describe('paseo · seguridad', () => {
  it('con 1 waypoint o ninguno no hace nada (la validación lo impide)', () => {
    const unico = waypointEn(CRUZ, 0);
    const solitario = crearPaseo(paseo(1, [unico]), unico);
    solitario.espera = 0;
    const x = solitario.x;
    pasear(solitario, 1);
    expect(solitario.x).toBe(x);
    expect(solitario.caminando).toBe(false);
  });

  it('un dt negativo o cero no mueve nada', () => {
    const estado = arrancado(paseo(7));
    const x = estado.x;
    pasear(estado, 0);
    pasear(estado, -5);
    expect(estado.x).toBe(x);
  });

  it('la Y de los waypoints se ignora: el NPC nunca sube ni baja', () => {
    // Un waypoint con Y ridícula (dato mal puesto) no debe afectar al
    // recorrido en planta: la Y la fija la caja del nivel.
    const raro = CRUZ.map((p, i) => ({ ...p, y: i * 1000 }));
    const estado = arrancado(paseo(9, raro));
    correr(estado, 60 * 30);
    expect(Number.isFinite(estado.x)).toBe(true);
    expect(Number.isFinite(estado.z)).toBe(true);
    // Y no forma parte del estado: no existe campo para ella.
    expect('y' in estado).toBe(false);
  });

  it('el dado del estado es el de la semilla del NPC (reproducible)', () => {
    // `crearPaseo` ya consume 2 tiradas (espera inicial y primer destino),
    // así que se comparan dos paseos IGUALES, no uno contra un dado nuevo.
    const a = crearPaseo(paseo(77), waypointEn(CRUZ, 0));
    const b = crearPaseo(paseo(77), waypointEn(CRUZ, 0));
    expect(a.destino).toBe(b.destino);
    expect(a.dado()).toBe(b.dado());
    expect(a.dado()).toBe(b.dado());
  });
});
