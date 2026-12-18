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

---

## 2. Registro de prompts relevantes

| Fecha | Prompt | Resultado |
|---|---|---|
| 2026-12-16 | Crear la estructura de documentación (diseno, decisiones+ADR, plan hasta 07-01, progreso con revisión de mañana y cierre, sesiones con checklist, prompts) | `docs/` montado; S00 ✅ |
| 2026-12-16 | "Me gusta el diseño. Te quedan 30 minutos antes de buenas noches" | Diseño aprobado; S00 cerrada al 100% + carpetas de `src/` creadas para la S01 (no se empezó nada que no acabara) |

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
