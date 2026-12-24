# ADR-0015 · Hueco roto en el fondo y "pasos" declarados en la validación

- **Fecha:** 2026-12-21
- **Estado:** Aprobada (D025)

## Contexto

Petición literal del usuario: "yo pondría un hueco irregular como si se
hubiera roto la pared para pasar al otro nivel" y "colocas otro punto
checkpoint ahí, el circulo blanco lo quitas". El problema técnico: la
regla de `comprobarBordes` (ADR-0012) exige **muro en todo borde de
suelo sin suelo al lado**, así que abrir un agujero en el muro del
fondo hacía fallar la validación con `borde sin muro en "suelo-sala"`
— que es correcto: sin una excepción declarada, un agujero en el
perímetro es indistinguible de un error.

## Decisión

1. **El muro del fondo se trocea** en `muro-sala-fondo-izq`
   (x −11..−2,4) y `muro-sala-fondo-der` (x 2,4..11), con un **dintel
   dentado** de 4 tramos (`hueco-dintel-1..4`) cuyo borde inferior baja
   a 4,6 / 3,6 / 4,2 / 5,0 m, más 3 piedras sueltas (`hueco-diente-*`)
   que muerden el agujero y 3 escomros en el suelo (`hueco-escombro-*`).
   Pasillo de **4,8 m** de ancho y nunca menos de **3,6 m** de alto
   (más del doble que `CONFIG.alturaJugador`).
2. **La ventana central se quita** (`fachada-sala-fondo-centro`): caería
   en medio del hueco. Las de x=±6 se quedan.
3. **Nuevo tipo `Paso` en `tipos.ts`**: un hueco intencionado del
   perímetro, declarado como dato (`nivel-1.pasos`), con `id`,
   `posicion` (sobre la línea del borde que abre, z=180) y `ancho`
   (4,8 m). La validación lo comprueba (`comprobarPasos`) y
   `comprobarBordes` **salta los puntos que caen dentro de un paso**.
   Sin el `Paso` declarado, la validación sigue quejándose: el hueco no
   se puede colar "a escondidas".
4. **La marca `meta` desaparece** (ADR-0014): el último checkpoint
   (`checkpoint-final`, z=176) marca el paso al siguiente nivel.

## Consecuencias

- El hueco es **dato, no excepción hardcodeada**: el nivel 2 tendrá sus
  propios `pasos` y la validación no se toca.
- La prueba nueva exige el hueco, el `Paso` declarado y que **sin él**
  vuelva el error `borde sin muro`: la regla anti-agujeros no se
  relajó, se complementó.
- El paso real al siguiente nivel (carga de nivel 2) llegará en S12;
  ahora el hueco es visual + checkpoint.
