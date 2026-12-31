/**
 * Paseo aleatorio de los NPCs del mercado (P4, #159): lógica PURA, sin
 * three, sin DOM, se prueba con Vitest (AGENTS.md §3).
 *
 * Petición de Juan (2026-12-30, #181): «que se muevan de forma
 * aleatoria». Cada NPC sortea con su `Dado` (semilla en el dato) entre
 * sus waypoints, camina recto hasta el siguiente, se planta 3 s a
 * mirarlo y sortea otro distinto. Determinista con la semilla: mismo
 * paseo en todas las partidas y reproducible en las pruebas.
 *
 * El dibujo es cosa de `cargador.ts`: aquí solo se calcula DÓNDE está el
 * NPC, HACIA dónde mira y si va caminando (para elegir el clip del GLB).
 * La Y no se toca: el mercado es plano y la fija la caja del nivel.
 */
import { CONFIG } from '../config';
import { crearDado, type Dado } from './azar';
import type { Paseo, Punto3 } from './tipos';

/**
 * Estado de un NPC paseando. Es un "actor" local: `pasear` lo MUTA a
 * propósito en vez de devolver una copia nueva, porque se ejecuta 60
 * veces por segundo por NPC y copiarlo solo para tirarlo sería basura
 * innecesaria en el montón. No hay riesgo de compartirlo: cada NPC
 * tiene el suyo (igual que el `Dado`, que también muta por dentro).
 */
export interface EstadoPaseo {
  /** Dado con la semilla del NPC: de él salen todos los sorteos. */
  readonly dado: Dado;
  /** Destinos del NPC (solo X y Z se usan). Solo lectura. */
  readonly waypoints: readonly Punto3[];
  /** Índice del waypoint al que se dirige ahora. */
  destino: number;
  /** Posición en planta (X y Z), en metros. */
  x: number;
  z: number;
  /** Giro actual en radianes (convención de three: +Z local = adelante). */
  giro: number;
  /** Segundos que le quedan de parada en el waypoint actual. */
  espera: number;
  /** Si ahora mismo el NPC está caminando (para elegir clip `caminar`). */
  caminando: boolean;
}

/**
 * Lo que comparten el dibujo y la física de un NPC: su id (el de la
 * caja) y el MISMO estado que `animar` va avanzando. La colisión lo lee
 * de aquí en cada paso fijo (`fisica/npcs.ts`), así que el choque y la
 * imagen salen del mismo sitio y no pueden desincronizarse.
 */
export interface PaseoDibujado {
  /** Id de la caja del NPC (para emparejar cuerpo y estado). */
  id: string;
  /** Estado vivo que muta `pasear` en cada fotograma. */
  estado: EstadoPaseo;
}

/** Crea el estado inicial: primer destino sorteado y espera de arranque. */
export function crearPaseo(paseo: Paseo, inicio: Punto3): EstadoPaseo {
  const dado = crearDado(paseo.semilla);
  // Espera inicial sorteada: los4 NPCs no arrancan todos en el mismo
  // fotograma ni en la misma dirección (aunque cada uno ya tiene semilla
  // propia, el primer dato la remata).
  const espera = dado() * CONFIG.esperaPaseoNpc;
  return {
    dado,
    waypoints: paseo.waypoints,
    destino: sortearDestino(dado, paseo.waypoints, -1),
    x: inicio.x,
    z: inicio.z,
    giro: 0,
    espera,
    caminando: false,
  };
}

/**
 * Avanza el paseo `dt` segundos (muta `estado`).
 *
 * Orden en cada paso:
 * 1. Si está parado, descuenta la espera y gira hacia el próximo
 *    destino mientras tanto (así el giro "duro" ocurre con el NPC
 *    quieto, que es donde menos se nota).
 * 2. Si la espera terminó, camina recto hasta el waypoint: al llegar se
 *    planta, sortea el SIGUIENTE (nunca el mismo) y empieza la espera.
 */
export function pasear(estado: EstadoPaseo, dt: number): void {
  if (dt <= 0) return;
  const waypoints = estado.waypoints;
  if (waypoints.length < 2) return; // la validación lo impide: defensa
  const destino = waypointEn(waypoints, estado.destino);

  const objetivo = Math.atan2(destino.x - estado.x, destino.z - estado.z);
  const giroMaximo = CONFIG.velocidadGiroNpc * dt;

  if (estado.espera > 0) {
    estado.espera = Math.max(0, estado.espera - dt);
    estado.giro = acercarAngulo(estado.giro, objetivo, giroMaximo);
    if (estado.espera > 0) return; // sigue parado
  }

  // Camina hasta el destino (o se planta si el salto ya lo alcanza).
  estado.caminando = true;
  estado.giro = acercarAngulo(estado.giro, objetivo, giroMaximo);

  const dx = destino.x - estado.x;
  const dz = destino.z - estado.z;
  const distancia = Math.hypot(dx, dz);
  const avance = CONFIG.velocidadPaseoNpc * dt;

  if (distancia <= Math.max(avance, CONFIG.llegadaPaseoNpc)) {
    // Llegó: se planta EXACTAMENTE en el waypoint (sin oscilar) y
    // sortea hacia dónde sigue, que no puede ser el mismo sitio.
    estado.x = destino.x;
    estado.z = destino.z;
    estado.destino = sortearDestino(estado.dado, waypoints, estado.destino);
    estado.espera = CONFIG.esperaPaseoNpc;
    estado.caminando = false;
    return;
  }

  estado.x += (dx / distancia) * avance;
  estado.z += (dz / distancia) * avance;
}

/**
 * Waypoint en `indice`. El índice lo pone `sortearDestino`, que nunca se
 * sale; aquí solo se defiende el acceso (TS no puede saberlo) y el error
 * sería un bug de lógica, no un dato del usuario.
 */
export function waypointEn(
  waypoints: readonly Punto3[],
  indice: number,
): Punto3 {
  const punto = waypoints[indice];
  if (punto === undefined) {
    throw new Error(`Waypoint ${indice} fuera de rango (${waypoints.length})`);
  }
  return punto;
}

/**
 * Índice del siguiente waypoint: distinto al `actual` (con 2 o más
 * waypoints) en UNA sola tirada del dado. El truco de "sortear entre
 * n−1 y saltarse el actual" evita el bucle `while` que repetiría dados
 * hasta dar con uno distinto (y que podría no terminar en teoría).
 *
 * `actual` negativo = primer sorteo del NPC: ahí todos valen.
 */
function sortearDestino(
  dado: Dado,
  waypoints: readonly Punto3[],
  actual: number,
): number {
  const total = waypoints.length;
  if (total < 2) return 0;
  if (actual < 0) return Math.floor(dado() * total);

  const salto = Math.floor(dado() * (total - 1)); // entre 0 y total−2
  return salto >= actual ? salto + 1 : salto;
}

/** Acercar un ángulo al objetivo sin pasarse, girando como mucho `maximo`. */
function acercarAngulo(
  actual: number,
  objetivo: number,
  maximo: number,
): number {
  // Diferencia circular en (−π, π]: sin esto, de359° a 1° giraría
  // "atrás" casi una vuelta entera en vez de 2° para delante.
  const delta = Math.atan2(
    Math.sin(objetivo - actual),
    Math.cos(objetivo - actual),
  );
  if (Math.abs(delta) <= maximo) return objetivo;
  return actual + (delta > 0 ? maximo : -maximo);
}
