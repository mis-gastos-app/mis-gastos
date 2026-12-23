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
- Gastos en dólares: botones «S/ Soles | $ Dólares» sobre el monto en Inicio. El gasto guarda `usd` y `tc` (el del día)
  y `monto` queda en soles (usd × tc), así totales y gráficos siguen en soles. En la lista se ve el soles y debajo el $.
  Al editar se puede cambiar moneda y tipo de cambio.
- Pago con tarjeta de crédito: el gasto guarda `tarjeta: true` (sin eso = efectivo o débito). Se elige en Inicio, se cambia al
  editar o con «Marcar varios» en Gastos, donde también sale el total con tarjeta (soles y $ aparte) y «Solo tarjeta».
- Lo escrito en el buscador no se pierde: al abrir una categoría sale «＋ Guardar «Cepillo» dentro de Belleza»
  (crea el item con ese nombre y lo elige). Ella necesita siempre el detalle (peine, tinte…), nunca solo la categoría.
- Tercer nivel opcional: un item puede tener `padreId` (Belleza › Maquillaje › Labial). Al elegir un item con detalles
  sale «¿Qué fue exactamente?» y es obligatorio elegir uno o «+ Agregar otro». El gasto guarda el detalle; abajo se ve
  «Maquillaje · Belleza». En el panel de categoría solo salen los de primer nivel (con ›). Semilla: detalles de Maquillaje.
- «Compras» se repartió (decisión de la dueña): ahora «Ropa y accesorios» (mismo id `compras`) + nueva «Tecnología»;
  Temu y Bazar ocultos. «Ropa deportiva» va dentro de Entrenamiento (categoría o item; si no hay, «Gym y baile»).
  «Ropa» (en Ropa y accesorios) tiene detalles: Ropa interior, Casacas, Polos, Blusas, Pantalones, Vestidos, Faldas, Medias, Pijamas.
  Migraciones de una vez con banderas `semillaDetalles`, `repartoCompras`, `ropaDeportiva`, `ropaDetalles`, `coladorRegalos`
  («Colador de yogurt» → Regalos) y `bellezaDetalles` (Skin care › Ácido hialurónico, CeraVe, Niacinamida;
  Cuidado corporal › Crema corporal [antes «Crema»], Cepillo corporal).
- Actualización sola: sw.js pide los archivos con `cache: "no-cache"`, se registra con `updateViaCache: "none"`, busca
  versión nueva al volver a la app y recarga sola (salvo si está anotando un gasto). Igual hay que subir `VERSION`.
- Sin zoom por doble toque (`touch-action: manipulation`): teclear «11» hacía zoom. Pellizcar sí funciona.
- `?demo` en la dirección muestra datos inventados sin tocar los reales (`#inicio`, `#buscar`, `#nuevo`, `#gastos`,
  `#resumen`, `#detalle`, `#ajustes`).

## Publicación
- **Principal: GitHub Pages** (usuario neutro `mis-gastos-app`, repo público `mis-gastos`, rama `main`, raíz):
  https://mis-gastos-app.github.io/mis-gastos/ — para publicar: subir `VERSION` en `sw.js`, commit y `git push`
  (GitHub CLI en `C:\Program Files\GitHub CLI\gh.exe`, ya autorizado). Tarda ~1 minuto en verse.
- La copia anterior en Netlify se borró (la cuenta de Netlify de la dueña sigue existiendo, vacía).
