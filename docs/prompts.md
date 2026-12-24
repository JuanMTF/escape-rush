# Prompts del proyecto

> Aquí van los **prompts más relevantes**: las plantillas que se usan una y
> otra vez (para no reescribirlos) y el registro de los prompts importantes
> que han dado buen resultado. Copiar → pegar → completar los huecos.

---

## 1. Plantillas de uso diario

### 1.1 Arrancar sesión (por la mañana)

```text
Buenos días. Revisa docs/progreso.md y la última sesión en docs/sesiones/,
haz la REVISIÓN DE LA MAÑANA y dime: en qué estamos, qué falta y qué
propones para hoy. No empieces a programar hasta que yo lo diga.
```

### 1.2 Ponerse a trabajar

```text
Vamos con la sesión S__ de docs/plan-2027-01-07.md. Explica en 2-5 pasos
qué vas a hacer (ficheros y orden), y si hay decisiones que tomar,
pregúntame antes. Después ejecuta y verifica (typecheck, pruebas, captura
mirada).
```

### 1.3 Cerrar jornada ("buenas noches")

```text
Cierra la sesión: marca el checklist en docs/sesiones/, actualiza
docs/progreso.md y pasa el CHECK DE CIERRE DE JORNADA. Si queda algo a
medias, dímelo claramente: qué falta y por dónde se sigue. Después,
resumen de 5 líneas y buenas noches.
```

### 1.4 Revisar el código recién escrito (calidad "1000")

```text
Revisa lo que acabas de escribir: ¿hay código repetido en más de 2 sitios
(sacar a módulo)? ¿algún any o @ts-ignore? ¿comentarios que expliquen el
porqué? ¿las reglas siguen siendo lógica pura sin three/DOM/red? Corrige
lo que falte y vuelve a pasar los checks.
```

### 1.5 Repetir un trabajo de ayer (a veces hay que repetir)

```text
Antes de rehacer nada, comprueba si ya está hecho: lee los últimos cambios
y ejecuta los checks. Dime si el trabajo de ayer está completo, está a
medias o hay que repetirlo, y solo entonces actúa.
```

### 1.6 Proponer un commit (D021 / ADR-0011)

```text
Propón el commit de lo que acabas de terminar: mensaje + lista EXACTA de
ficheros, y comprueba antes que no lleve claves, .env ni nada confidencial.
Yo lo reviso y te digo si se hace. Sin mi aprobación, no hagas commit
ni push.
```

### 1.7 Fotografiar un sitio concreto del mapa (captura por URL)

```text
Hazme una captura de <sitio> para comprobar <qué>. Usa la vista de
revisión (?camara=x,y,z&giro=… y modo `mercado`/`primera` en
herramientas/captura.mjs) en vez de volar con teclas, y MIRA la foto
antes de darla por buena.
```

---

## 2. Registro de prompts relevantes

| Fecha | Prompt | Resultado |
|---|---|---|
| 2026-12-16 | Crear la estructura de documentación (diseno, decisiones+ADR, plan hasta 07-01, progreso con revisión de mañana y cierre, sesiones con checklist, prompts) | `docs/` montado; S00 ✅ |
| 2026-12-16 | "Me gusta el diseño. Te quedan 30 minutos antes de buenas noches" | Diseño aprobado; S00 cerrada al 100% + carpetas de `src/` creadas para la S01 (no se empezó nada que no acabara) |
| 2026-12-17 | "La S02 la adelantamos a hoy: solo la opción 1 (lobby + tramos 1-2 + sala + meta), ~190 m, con pirámide visible desde la salida" | Alcance cerrado sin discusiones largas; S02 terminada el mismo día |
| 2026-12-18 | "TIENES EN CUENTA EL TAMAÑO DE LOS JUGADORES DEBE VERSE BIEN" | Salieron 3 problemas de escala que ningún test veía (ropa infranqueable, pilono flotando, animales dentro del muro) + figuras de escala de 1,7 m con 7 pruebas nuevas contra `CONFIG` |
| 2026-12-22 | "en tercera cámara dejar seguir en **no** porque marea y en primera cámara **sí**, dar opción, funciona bien" | `seguir` por defecto `false` en los dos modos + seguimiento habilitado también en primera persona (D029/ADR-0019) |
| 2026-12-23 | "el giro de cámara cuando le das seguir es muy rápido y marea… si bajas la velocidad de giro no sea tan rápido" | `velocidadSeguimientoCamara` de 6 a **1,5 rad/s** (más lenta que las teclas Q/E) |
| 2026-12-23 | "revisa los prompts y los adr" | Auditoría de los 19 ADRs: 8 desfases corregidos (estado de D014, rayo pendiente, enlace roto, S11→S08, enmiendas de ADR-0012, frase de borrador) |

*(Añadir cada prompt que merezca la pena repetir: el que dio buen resultado
de estructura, el que sacó bien las pruebas, el que hizo la integración...)*

---

## 3. Prompts útiles del curso y de Chispa

- **Estructura de sesión** (objetivo, plan, pruebas, criterios): viene de
  `../Guias/guia_agente_juego_3d.md` §1.
- **Revisión previa al commit** (Chispa): "revisa el cambio, comprueba
  duplicados, `npx tsc --noEmit`, `npm run pruebas`, `npm run captura` y
  cuenta qué has verificado".
- **Explicar el código al usuario:** "explícame este módulo como si fuera
  alumno de 1.º de DAM, con un ejemplo del juego".
