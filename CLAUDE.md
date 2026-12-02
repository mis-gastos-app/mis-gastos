# Mis gastos — app personal de gastos

Proyecto personal e independiente. App web instalable en el celular (PWA): HTML + CSS + JavaScript sin
dependencias ni compilación. Los datos se guardan solo en el teléfono (`localStorage`, clave `misgastos-v1`).

La dueña no es programadora: hablar en español claro, respuestas cortas, mostrar opciones con una recomendación.
Nada de herramientas de pago. Sin Python (usar Node).

## Archivos
| Archivo | Qué es |
|---|---|
| `index.html` | Estructura y barra de abajo (Inicio, Gastos, Resumen, Ajustes) |
| `estilos.css` | Look: fondo gris clarito, recuadros champán suave, letras Bodoni, Cormorant, Syne, Manrope, Inter) |
| `app.js` | Todo el funcionamiento |
| `datos.js` | Categorías e items iniciales (sacados de su Excel «Presupuesto Mensual»), colores del Resumen y emojis |
| `sw.js` | Funciona sin internet. **Al cambiar cualquier archivo, subir `VERSION`** para que el celular reciba la mejora |
| `manifest.webmanifest`, `icono*` | Instalación en el celular |
| `servidor.mjs` | Servidor local de prueba: `node servidor.mjs` → http://127.0.0.1:3006 (`.claude/launch.json` → `mis-gastos`) |

## Decisiones de la dueña
- Inicio: barra del mes (degradado menta → amarillo bebé → rosado → fucsia que se descubre al gastar), buscador
  (escribir «kfc» → KFC · Gustitos; crear items desde el buscador), «Lo que más usas», cuadritos de categorías, teclado.
- Botones de Inicio blancos (no colorearlos). Colores suaves por categoría solo en el Resumen (leyenda, círculo, torres).
- Resumen: círculo (tocar → detalle), torres por item, «Cómo vas en el mes», mes contra mes, comparación y «Lo que más subió».
- Ingresos del mes en soles y/o dólares; el tipo de cambio se trae solo una vez al día de ExchangeRate-API
  (gratis, referencial). La SBS/BCRP/SUNAT no permiten leerlos desde el navegador (CORS).
- Dinero en céntimos enteros; tipo de cambio en milésimas.
- `?demo` en la dirección muestra datos inventados sin tocar los reales (`#inicio`, `#buscar`, `#nuevo`, `#gastos`,
  `#resumen`, `#detalle`, `#ajustes`).

## Publicación
- **Principal: GitHub Pages** (usuario neutro `mis-gastos-app`, repo público `mis-gastos`, rama `main`, raíz):
  https://mis-gastos-app.github.io/mis-gastos/ — para publicar: subir `VERSION` en `sw.js`, commit y `git push`
  (GitHub CLI en `C:\Program Files\GitHub CLI\gh.exe`, ya autorizado). Tarda ~1 minuto en verse.
- Copia anterior en Netlify (pone un sello en cuentas gratis): https://mis-gastos-vlt13.netlify.app
  (`.netlify/state.json`, ignorado por git). Ya no se actualiza.
