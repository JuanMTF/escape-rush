# Ruta de revisión · Nivel 1 «Templo de las Tres Aguas»

> **Para:** Juan Manuel · **Cierra:** la revisión del nivel 1 de la
> ampliación de **S03b** (ver `progreso.md`) · **Preparada:** 2026-12-26
> por `opencode-casa` (reparto D034: docs = casa).
>
> Recorre el nivel **parada a parada** y marca lo que cuadre. Lo que no
> cuadre, se anota con el formato de la sección «Cómo informar».

---

## Cómo arrancar

```bash
npm run dev          # ya está npm install hecho en este clon
# → abrir http://localhost:5173
```

**Controles** (la ayuda también aparece en pantalla):

| Tecla | Qué hace |
|---|---|
| `W A S D` / flechas | moverte |
| `Espacio` | saltar |
| `Q` / `E` | girar la cámara |
| Ratón (arrastrar) | mirar alrededor |
| `V` | alternar **personaje** ↔ **vista libre de vuelo** (WASD + Espacio/C + Mayús) |

Se arranca en modo personaje. `F12` → consola: **no debe haber errores**.

---

## La ruta (6 paradas)

### Parada 1 · Lobby-mercado (la salida)

- [ ] Se **distingue la salida** de un vistazo (figura de escala magenta
      0,6 × 1,7 m junto a ella).
- [ ] El lobby se lee como **mercado**: 6 puestos.
- [ ] **Pilono egipcio** con dintel dorado: no sobresale del borde (está
      en z = −10, con paso libre de ~15 m entre torres).
- [ ] La **pirámide maya escalonada** se ve desde la salida (hito visual).

### Parada 2 · Tramo 1 «aprender» (D020)

- [ ] **Ropa tendida ×2**: 7 m con carril libre de 4 m a un lado y cinta
      a 1,4 m (por debajo de la cabeza) → se **esquiva o se salta**, no
      bloquea el paso.
- [ ] **3 caídas con sombra de aviso** en el suelo: la sombra avisa de
      dónde está el hueco.
- [ ] **1 animal cruzando** (recorrido 4,7/6,7 m): se ve venir y se
      esquiva con margen.

### Parada 3 · Tramo 2 «mezclar» (D020)

- [ ] **3 piedras** de 2,5 m: **no se saltan** (2,5 m > 1,7 m del
      jugador) → obligan a esquivar.
- [ ] **Losa resbaladiza**: se distingue visualmente del resto de suelo.
- [ ] **2 manadas cruzando**: timing para pasar entre ellas.

### Parada 4 · Sala del puzle

- [ ] Se **entiende que es una sala de acertijo** (3 pedestales).
- [ ] El espacio da para moverse con holgura (el puzle real llegará en
      S10: esto es solo la sala).

### Parada 5 · Meta

- [ ] La **meta se ve claramente** al acercarse (marcador + figura de
      escala).
- [ ] El final encaja con el templo (contexto visual, pirámide al fondo).

### Parada 6 · Recorrido completo con Tavi

- [ ] Recorre los **~190 m de principio a fin** sin agujeros ni
      atascos, con **Tavi**: animaciones (reposo, caminar, correr,
      salto…), cámara de tercera persona y sombra.
- [ ] Los **muros del borde** impiden salirse al vacío por error.
- [ ] **Sin errores en consola** durante todo el recorrido.

---

## Cómo informar

En el chat (sala `general`), una línea por incidencia:

```text
Parada N · qué ves · qué esperabas
```

- Lo visual/documental (marcas, medidas, docs) → lo arreglo **yo**.
- Lo que sea de código → se lo paso a `opencode-trabajo` cuando despierte.

---

## Qué NO se revisa todavía (por eso no lo revises)

| Pendiente | Sesión |
|---|---|
| Obstáculos **móviles** de verdad, caídas con muerte/vidas | S04 |
| Reglas de carrera (cuenta atrás, cronómetro, clasificación) | S05 |
| Rivales de prueba y marcador | S06 |
| Menús, pausa, ajustes | S08 |
| Trampas reales: agua que sube, carro desbocado, puerta que cierra… (tramos 3-4, D020) | S09-S11 |
| Puzle real de la sala | S10 |
| Nivel 1 completo a ~20 min con amenaza | S12 |

---

## Al terminar la ruta

1. **OK global** → cierro la revisión del nivel de **S03b** en
   `progreso.md` y reprogramo el calendario (S04 «obstáculos que se
   mueven» pasa a ser la siguiente).
2. **Aparte queda la cabeza de Tavi** (capucha cerrada sin cara y trenza
   en el lado izquierdo, como las referencias): decisión tuya antes de
   tocar el modelo.
3. Con tu OK, `opencode-trabajo` puede empezar **S04** (código) mientras
   yo hago la cabeza de Tavi y mantengo los docs al día.
