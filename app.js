"use strict";
// ───────── Datos (se guardan solo en este teléfono) ─────────
// Con «?demo» en la dirección se ve la app con datos inventados (no toca los datos reales).
const DEMO = new URLSearchParams(location.search).has("demo");
const CLAVE = DEMO ? "misgastos-demo" : "misgastos-v1";
const $ = (s, el = document) => el.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const normal = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, " ").replace(/\s+/g, " ").trim();

function datosNuevos() {
  const D = window.DATOS_INICIALES;
  const categorias = D.categorias.map(([id, nombre, emoji], i) => ({ id, nombre, emoji, color: COLORES[i % COLORES.length] }));
  const items = [];
  for (const [cat, lista] of Object.entries(D.items))
    for (const [nombre, emoji] of lista) items.push({ id: nuevoId(), nombre, emoji, categoriaId: cat, usos: 0 });
  return { version: 1, ingresos: { soles: null, dolares: null, tc: null }, categorias, items, gastos: [] };
}
function datosDemo() {
  const d = datosNuevos();
  d.ingresos = { soles: 180000, dolares: 20000, tc: 3479, tcFecha: hoyISO() };
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  const it = (n) => d.items.find((i) => i.nombre === n);
  const hoy = hoyISO(), mes0 = claveMes(hoy);
  const add = (n, soles, fecha) => {
    if (fecha > hoy) return;
    const x = it(n); x.usos++;
    d.gastos.push({ id: nuevoId(), itemId: x.id, categoriaId: x.categoriaId, monto: Math.round(soles * 10) * 10, fecha, creado: Date.now() + d.gastos.length });
  };
  const addUSD = (n, usd, fecha) => { // ejemplo de gasto pagado en dólares
    if (fecha > hoy) return;
    const x = it(n); x.usos++;
    d.gastos.push({ id: nuevoId(), itemId: x.id, categoriaId: x.categoriaId, usd, tc: d.ingresos.tc, monto: aSoles(usd, d.ingresos.tc), fecha, creado: Date.now() + d.gastos.length });
  };
  for (let n = 5; n >= 0; n--) {
    const m = moverMes(mes0, -n), dias = diasDelMes(m), f = (dia) => `${m}-${String(Math.min(dia, dias)).padStart(2, "0")}`;
    const r = (a, b) => a + azar() * (b - a), dia = () => 1 + Math.floor(azar() * dias);
    add("Renta", 900, f(1)); add("Smart Fit", 120, f(3)); addUSD("Spotify", 599, f(5)); add("Luz", r(70, 95), f(12));
    add("Agua", r(35, 45), f(14)); add("Celular", 50, f(8)); add("Psicóloga", 120, f(10)); add("Maestría", 350, f(15));
    for (let s = 0; s < 4; s++) add("Mercado", r(80, 140), f(2 + s * 7));
    for (let i = 0; i < 6 + n % 3; i++) add("Taxi", r(9, 18), f(dia()));
    for (let i = 0; i < 3; i++) add("Mototaxi", r(3, 6), f(dia()));
    for (let i = 0; i < (n === 0 ? 5 : 2); i++) add("Pollo a la brasa", r(22, 30), f(dia()));
    for (let i = 0; i < 4; i++) add("Starbucks", r(14, 19), f(dia()));
    add("KFC", r(25, 35), f(dia())); add("Sushi", r(40, 60), f(dia())); add("Chicharrón", 18, f(dia()));
    add("Farmacia", r(20, 60), f(dia())); add("Vitaminas", 45, f(dia()));
    if (n % 2 === 0) { add("Corte de cabello", 60, f(dia())); add("Ropa", r(70, 150), f(dia())); }
    if (n % 3 === 1) { add("Cine", 30, f(dia())); add("Salidas a bailar", 60, f(dia())); add("Regalo", 80, f(dia())); }
    add("Skin care", r(40, 90), f(dia()));
  }
  d.gastos.forEach((g) => { if (g.usd || ["Mercado", "Ropa", "Skin care", "Sushi"].includes(d.items.find((i) => i.id === g.itemId).nombre)) g.tarjeta = true; });
  return d;
}

const cat = (id) => datos.categorias.find((c) => c.id === id) || { id, nombre: "Sin categoría", emoji: "❔", color: "#B8A79F" };
const item = (id) => datos.items.find((i) => i.id === id);
// Items borrados quedan «ocultos»: no salen en la app, pero los gastos ya anotados conservan su nombre.
const activos = () => datos.items.filter((i) => !i.oculto);
// Tercer nivel opcional: un item puede ir «dentro» de otro (Belleza › Maquillaje › Labial) con padreId.
const hijos = (id) => activos().filter((i) => i.padreId === id);
const padre = (it) => (it && it.padreId ? item(it.padreId) : null);
// Texto chiquito debajo del nombre: «Maquillaje · Belleza» o solo «Belleza».
const ruta = (it) => { const p = padre(it); return (p ? p.nombre + " · " : "") + cat(it.categoriaId).nombre; };
const chipItem = (it) => `<button class="chip ${it.id === reg.itemId ? "si" : ""}" data-item="${it.id}">${it.emoji} ${esc(it.nombre)}</button>`;

// ───────── Fechas y dinero (dinero en céntimos) ─────────
const hoyISO = () => { const d = new Date(); if (DEMO) d.setDate(20); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const claveMes = (iso) => iso.slice(0, 7);
const mesActual = () => claveMes(hoyISO());
const ayerISO = () => { const [a, m, d] = hoyISO().split("-").map(Number); const x = new Date(a, m - 1, d - 1); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
const fechaCorta = (f) => new Date(f + "T12:00").toLocaleDateString("es-PE", { day: "numeric", month: "short" });
const moverMes = (m, n) => { const [a, b] = m.split("-").map(Number); const d = new Date(a, b - 1 + n, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const nombreMes = (m, corto) => new Date(m + "-01T12:00").toLocaleDateString("es-PE", corto ? { month: "short" } : { month: "long" }).replace(".", "");
const diasDelMes = (m) => { const [a, b] = m.split("-").map(Number); return new Date(a, b, 0).getDate(); };
const soles = (c) => "S/ " + (c / 100).toLocaleString("es-PE", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
const gastosDe = (m) => datos.gastos.filter((g) => claveMes(g.fecha) === m);
const suma = (lista) => lista.reduce((t, g) => t + g.monto, 0);

let datos;
if (DEMO) datos = datosDemo();
else try { datos = JSON.parse(localStorage.getItem(CLAVE)) || datosNuevos(); } catch { datos = datosNuevos(); }
const guardarDatos = () => localStorage.setItem(CLAVE, JSON.stringify(datos));
// Antes había un solo «presupuesto» en soles: pasa a ser el ingreso en soles.
if (!datos.ingresos) datos.ingresos = { soles: datos.presupuesto || null, dolares: null, tc: null };
delete datos.presupuesto;
// Detalles de Maquillaje que pidió la dueña (una sola vez; después se editan desde la app).
if (!datos.semillaDetalles) {
  const maq = datos.items.find((i) => !i.oculto && i.nombre === "Maquillaje");
  if (maq && !datos.items.some((i) => i.padreId === maq.id))
    for (const [nombre, emoji] of [["Labial", "💄"], ["Brillo labial", "💋"], ["Delineador de ojos", "👁️"], ["Sombras", "🎨"], ["Organizador de brochas", "🖌️"]])
      datos.items.push({ id: nuevoId(), nombre, emoji, categoriaId: maq.categoriaId, padreId: maq.id, usos: 0 });
  datos.semillaDetalles = true;
}
// «Compras» era muy general (decisión de la dueña): pasa a «Ropa y accesorios» y nace «Tecnología».
// Temu y Bazar se ocultan (eran tiendas, no cosas); sus gastos ya anotados se quedan en el historial.
if (!datos.repartoCompras) {
  const c = datos.categorias.find((x) => x.id === "compras");
  if (c && c.nombre === "Compras") {
    Object.assign(c, { nombre: "Ropa y accesorios", emoji: "👗" });
    if (!datos.categorias.some((x) => x.id === "tecnologia")) datos.categorias.push({ id: "tecnologia", nombre: "Tecnología", emoji: "📱" });
    for (const it of datos.items.filter((i) => i.categoriaId === "compras")) {
      if (it.nombre === "Accesorios de celular") {
        it.categoriaId = "tecnologia";
        datos.gastos.filter((g) => g.itemId === it.id).forEach((g) => (g.categoriaId = "tecnologia"));
      }
      if (it.nombre === "Temu" || it.nombre === "Bazar") it.oculto = true;
    }
    for (const [cid, nombre, emoji] of [["compras", "Zapatos", "👟"], ["compras", "Carteras", "👜"], ["compras", "Accesorios", "💍"], ["tecnologia", "Audífonos", "🎧"], ["tecnologia", "Cargador", "🔌"]])
      if (!datos.items.some((i) => !i.oculto && i.nombre === nombre)) datos.items.push({ id: nuevoId(), nombre, emoji, categoriaId: cid, usos: 0 });
  }
  datos.repartoCompras = true;
}
// «Ropa deportiva» va dentro de Entrenamiento (pedido de la dueña). Entrenamiento puede ser una categoría
// o un item; si no existe, va a la categoría de deporte («Gym y baile»). Sus gastos se mueven con él.
if (!datos.ropaDeportiva) {
  const rd = datos.items.find((i) => !i.oculto && normal(i.nombre) === "ropa deportiva");
  if (rd) {
    const cEnt = datos.categorias.find((c) => normal(c.nombre) === "entrenamiento");
    const iEnt = datos.items.find((i) => !i.oculto && i.id !== rd.id && normal(i.nombre) === "entrenamiento");
    if (cEnt) Object.assign(rd, { categoriaId: cEnt.id, padreId: null });
    else if (iEnt) Object.assign(rd, { categoriaId: iEnt.categoriaId, padreId: iEnt.padreId || iEnt.id });
    else if (datos.categorias.some((c) => c.id === "deporte")) Object.assign(rd, { categoriaId: "deporte", padreId: null });
    datos.items.filter((i) => i.padreId === rd.id).forEach((h) => (h.categoriaId = rd.categoriaId));
    datos.gastos.filter((g) => g.itemId === rd.id || datos.items.some((h) => h.id === g.itemId && h.padreId === rd.id)).forEach((g) => (g.categoriaId = rd.categoriaId));
  }
  datos.ropaDeportiva = true;
}
// «Ropa» con sus detalles adentro (pedido de la dueña): Ropa interior, Casacas, Polos… La ropa deportiva queda fuera.
if (!datos.ropaDetalles) {
  let ropa = datos.items.find((i) => !i.oculto && !i.padreId && normal(i.nombre) === "ropa");
  if (!ropa) { ropa = { id: nuevoId(), nombre: "Ropa", emoji: "👗", categoriaId: datos.categorias.some((c) => c.id === "compras") ? "compras" : "otros", usos: 0 }; datos.items.push(ropa); }
  const ri = datos.items.find((i) => !i.oculto && normal(i.nombre) === "ropa interior");
  if (ri) Object.assign(ri, { padreId: ropa.id, categoriaId: ropa.categoriaId });
  for (const [nombre, emoji] of [["Ropa interior", "🩱"], ["Casacas", "🧥"], ["Polos", "👕"], ["Blusas", "👚"], ["Pantalones", "👖"], ["Vestidos", "👗"], ["Faldas", "👗"], ["Medias", "🧦"], ["Pijamas", "🛌"]])
    if (!datos.items.some((i) => !i.oculto && normal(i.nombre) === normal(nombre)))
      datos.items.push({ id: nuevoId(), nombre, emoji, categoriaId: ropa.categoriaId, padreId: ropa.id, usos: 0 });
  datos.ropaDetalles = true;
}
// «Colador de yogurt» va en Regalos (pedido de la dueña); sus gastos ya anotados se mueven con él.
if (!datos.coladorRegalos) {
  const col = datos.items.find((i) => !i.oculto && normal(i.nombre) === "colador de yogurt");
  if (col && datos.categorias.some((c) => c.id === "regalos")) {
    Object.assign(col, { categoriaId: "regalos", padreId: null });
    datos.gastos.filter((g) => g.itemId === col.id).forEach((g) => (g.categoriaId = "regalos"));
  }
  datos.coladorRegalos = true;
}
// Belleza (pedido de la dueña): Skin care con sus cremas de cara adentro; «Crema» pasa a «Crema corporal»
// y va con «Cepillo corporal» (cepillo en seco) dentro de un nuevo «Cuidado corporal». Los gastos se conservan.
if (!datos.bellezaDetalles) {
  const bel = datos.categorias.some((c) => c.id === "belleza") ? "belleza" : null;
  const buscarIt = (n) => datos.items.find((i) => !i.oculto && normal(i.nombre) === normal(n));
  const asegurar = (nombre, emoji, categoriaId, padreId = null) => {
    let it = buscarIt(nombre);
    if (!it) { it = { id: nuevoId(), nombre, emoji, categoriaId, padreId, usos: 0 }; datos.items.push(it); }
    return it;
  };
  if (bel) {
    const skin = asegurar("Skin care", "🧴", bel);
    for (const [n, e] of [["Ácido hialurónico", "💧"], ["CeraVe", "🧴"], ["Niacinamida", "✨"]]) {
      const h = asegurar(n, e, skin.categoriaId, skin.id);
      Object.assign(h, { categoriaId: skin.categoriaId, padreId: skin.id });
    }
    const corp = asegurar("Cuidado corporal", "🛁", bel);
    const crema = buscarIt("Crema corporal") || buscarIt("Crema");
    if (crema) Object.assign(crema, { nombre: "Crema corporal", categoriaId: corp.categoriaId, padreId: corp.id });
    else asegurar("Crema corporal", "🧴", corp.categoriaId, corp.id);
    const cep = asegurar("Cepillo corporal", "🪮", corp.categoriaId, corp.id);
    Object.assign(cep, { categoriaId: corp.categoriaId, padreId: corp.id });
    datos.gastos.forEach((g) => { const it = item(g.itemId); if (it && (it.padreId === corp.id || it.padreId === skin.id)) g.categoriaId = it.categoriaId; });
  }
  datos.bellezaDetalles = true;
}
// «Claude» (suscripción mensual) dentro de Servicios (pedido de la dueña). Si ya lo creó ella, no se toca.
if (!datos.claudeServicios) {
  const ser = datos.categorias.find((c) => c.id === "servicios") || datos.categorias.find((c) => normal(c.nombre) === "servicios");
  if (ser && !datos.items.some((i) => !i.oculto && normal(i.nombre) === "claude"))
    datos.items.push({ id: nuevoId(), nombre: "Claude", emoji: "🤖", categoriaId: ser.id, usos: 0 });
  datos.claudeServicios = true;
}
// Ingresos del mes en soles: soles + dólares × tipo de cambio (tc en milésimas: 3.750 → 3750).
function presupuestoTotal() {
  const { soles: s, dolares: d, tc } = datos.ingresos;
  return (s || 0) + (d && tc ? Math.round((d * tc) / 1000) : 0);
}
// Tipo de cambio: se trae solo una vez al día desde internet (ExchangeRate-API, gratis, referencial).
// Sin internet se queda el último valor guardado.
async function actualizarTC(forzar) {
  const i = datos.ingresos;
  if (DEMO || (!forzar && i.tcFecha === hoyISO())) return;
  try {
    const j = await (await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" })).json();
    const r = j?.rates?.PEN;
    if (!(r > 2 && r < 10)) return;
    i.tc = Math.round(r * 1000); i.tcFecha = hoyISO(); guardarDatos();
    if (vista === "ajustes") {
      const campo = $("#a-tc");
      if (campo && document.activeElement !== campo) { campo.value = (i.tc / 1000).toFixed(3); campo.dispatchEvent(new Event("input", { bubbles: true })); }
      const info = $("#a-tc-info"); if (info) info.textContent = infoTC();
    } else pintar();
  } catch { /* sin internet: se usa el último valor */ }
}
function infoTC() {
  const f = datos.ingresos.tcFecha;
  if (f === hoyISO()) return "Actualizado hoy desde internet (valor referencial de ExchangeRate-API).";
  if (f) return `Última actualización: ${new Date(f + "T12:00").toLocaleDateString("es-PE", { day: "numeric", month: "long" })}. Se actualiza solo cuando hay internet.`;
  return "Se pondrá solo cuando haya internet. Si quieres, escríbelo tú.";
}
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") actualizarTC(); });
const dolares = (c) => "$ " + (c / 100).toLocaleString("en-US", { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });
// Gastos en dólares: se guarda lo que pagaste en dólares (usd) y el tipo de cambio de ese momento (tc).
// «monto» siempre queda en soles (usd × tc), así todos los totales y gráficos siguen sumando en soles.
function aSoles(usd, tc) { return Math.round((usd * tc) / 1000); }
// Gastos pagados con tarjeta de crédito: llevan «tarjeta: true» (sin eso, es efectivo o débito).
// El total se da por moneda, porque el banco cobra aparte los soles y los dólares.
const conTarjeta = (lista) => lista.filter((g) => g.tarjeta);
function totalTarjeta(lista) {
  const l = conTarjeta(lista), s = suma(l.filter((g) => !g.usd)), d = l.reduce((t, g) => t + (g.usd || 0), 0);
  return d ? (s ? soles(s) + " + " : "") + dolares(d) : soles(s);
}
const tcTxt = (tc) => (tc / 1000).toFixed(3);
// Los colores siguen siempre el orden de la paleta (así un cambio de paleta llega también a datos ya guardados).
datos.categorias.forEach((c, i) => (c.color = COLORES[i % COLORES.length]));
guardarDatos();
// Pide al navegador que no borre los datos por falta de espacio.
navigator.storage?.persist?.();

// ───────── Navegación ─────────
let vista = "inicio";
function ir(v) {
  vista = v; marcando = false;
  document.querySelectorAll(".vista").forEach((s) => (s.hidden = s.id !== "v-" + v));
  document.querySelectorAll(".barra button").forEach((b) => b.classList.toggle("activo", b.dataset.ir === v));
  pintar();
  scrollTo(0, 0);
}
document.querySelector(".barra").addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) ir(b.dataset.ir); });
function pintar() { ({ inicio: pintarInicio, gastos: pintarGastos, resumen: pintarResumen, ajustes: pintarAjustes })[vista](); }

// ───────── INICIO ─────────
const reg = { itemId: null, monto: "", moneda: "PEN", tarjeta: false, fecha: hoyISO(), busqueda: "", catAbierta: null, todas: false };
const simbolo = () => (reg.moneda === "USD" ? "$ " : "S/ ");
// Debajo del monto en dólares: cuánto es en soles con el tipo de cambio de hoy.
function equivalente() {
  if (reg.moneda !== "USD") return "";
  const tc = datos.ingresos.tc;
  if (!tc) return `<span style="color:var(--alerta)">Falta el tipo de cambio: ponlo en Ajustes</span>`;
  const [ent, dec = ""] = reg.monto.split(".");
  const c = Number(ent || 0) * 100 + Number((dec + "00").slice(0, 2));
  return `${c ? "≈ " + soles(aSoles(c, tc)) + " · " : ""}a S/ ${tcTxt(tc)} por dólar`;
}

function frecuentes() {
  const usados = activos().filter((i) => i.usos > 0).sort((a, b) => b.usos - a.usos);
  const lista = usados.slice(0, 8);
  for (const n of DATOS_INICIALES.frecuentes) {
    if (lista.length >= 8) break;
    const it = activos().find((i) => i.nombre === n);
    if (it && !lista.includes(it)) lista.push(it);
  }
  return lista;
}
function categoriasOrdenadas() {
  const usos = {};
  for (const g of datos.gastos) usos[g.categoriaId] = (usos[g.categoriaId] || 0) + 1;
  return [...datos.categorias].sort((a, b) => (usos[b.id] || 0) - (usos[a.id] || 0));
}
function buscar(texto) {
  const q = normal(texto);
  if (!q) return [];
  const puntos = [];
  for (const it of activos()) {
    const n = normal(it.nombre), c = normal(cat(it.categoriaId).nombre);
    let p = 0;
    if (n === q) p = 100; else if (n.startsWith(q)) p = 80; else if (n.split(" ").some((w) => w.startsWith(q))) p = 60;
    else if (n.includes(q)) p = 40; else if (c.startsWith(q)) p = 20;
    if (p) puntos.push([p + Math.min(it.usos, 15), it]);
  }
  return puntos.sort((a, b) => b[0] - a[0]).slice(0, 7).map((x) => x[1]);
}

function pintarInicio() {
  const m = mesActual(), gastado = suma(gastosDe(m)), pres = presupuestoTotal();
  const pct = pres ? Math.min(100, Math.round((gastado / pres) * 100)) : 0;
  const elegido = reg.itemId && item(reg.itemId);
  const cats = categoriasOrdenadas();
  const visibles = reg.todas ? cats : cats.slice(0, 8);
  const abierta = reg.catAbierta && cat(reg.catAbierta);
  const montoTxt = simbolo() + (reg.monto || "0");

  $("#v-inicio").innerHTML = `
    <p class="marca">Mis gastos</p>
    <div class="cab"><h1 style="text-transform:capitalize">${nombreMes(m)}</h1>
      <span class="monto">${soles(gastado)}${pres ? ` <span class="tenue">de ${soles(pres)}</span>` : ""}</span></div>
    ${pres ? `<div class="progreso"><i style="width:${pct}%;background-size:${pct ? (10000 / pct).toFixed(1) : 100}% 100%"></i></div>
      <p class="nota">${gastado > pres ? `Te pasaste por ${soles(gastado - pres)}` : `Te quedan ${soles(pres - gastado)}`}${notaIngresos()}</p>`
      : `<p class="nota">Pon tus ingresos del mes en <button class="tenue" data-ir2="ajustes" style="text-decoration:underline">Ajustes</button>.</p>`}

    <div class="buscador">
      <label class="caja"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
        <input id="q" type="search" placeholder="¿En qué gastaste?" autocomplete="off" value="${esc(reg.busqueda)}"></label>
      <div id="resultados"></div>
    </div>

    ${elegido ? `<div class="elegido"><span class="em">${elegido.emoji}</span><div><b>${esc(elegido.nombre)}</b>
      <small>${esc(cat(elegido.categoriaId).emoji + " " + ruta(elegido))}</small></div>
      <button class="quitar" data-editar-item="${elegido.id}" aria-label="Editar o borrar" style="margin-left:auto;font-size:17px">✏️</button>
      <button class="quitar" data-quitar aria-label="Quitar" style="margin-left:0">×</button></div>
      ${panelDetalle(elegido)}` : ""}

    <p class="etq">Lo que más usas</p>
    <div class="chips">${frecuentes().map(chipItem).join("")}</div>

    <p class="etq">Categorías</p>
    <div class="cats">${visibles.map((c) => `<button class="cat-b ${reg.catAbierta === c.id ? "si" : ""}" data-cat="${c.id}"><span class="em">${c.emoji}</span><span>${esc(c.nombre)}</span></button>`).join("")}</div>
    ${cats.length > 8 ? `<button class="ver-todas" data-todas>${reg.todas ? "Ver menos" : `Ver todas (${cats.length})`}</button>` : ""}
    ${abierta ? `<div class="panel-cat">${escritoSinItem() ? `<button class="crear-aqui" data-crear-aqui="${abierta.id}">＋ Guardar «${esc(nombreBonito(reg.busqueda))}» dentro de ${esc(abierta.nombre)}</button>
      <p class="etq" style="margin-top:10px">O elige uno que ya existe</p>` : ""}<div class="chips">
      ${activos().filter((i) => i.categoriaId === abierta.id && !i.padreId).sort((a, b) => b.usos - a.usos)
        .map((it) => hijos(it.id).length ? chipItem(it).replace("</button>", " ›</button>") : chipItem(it)).join("")}
      <button class="chip mas" data-crear-en="${abierta.id}">+ Nuevo en ${esc(abierta.nombre)}</button>
      <button class="chip mas" data-editar-cat="${abierta.id}">✏️ Editar o borrar</button></div></div>` : ""}

    <div class="moneda-sel">
      <button class="${reg.moneda === "PEN" ? "si" : ""}" data-moneda="PEN">S/ Soles</button>
      <button class="${reg.moneda === "USD" ? "si" : ""}" data-moneda="USD">$ Dólares</button></div>
    <div class="pantalla-monto"><span class="monto ${reg.monto ? "" : "vacio"}">${montoTxt}</span>
      <p class="equivalente" id="equiv">${equivalente()}</p></div>
    <div class="fecha ${reg.fecha === hoyISO() ? "" : "otro"}">
      <button class="pil ${reg.fecha === hoyISO() ? "si" : ""}" data-dia="0">Hoy</button>
      <button class="pil ${reg.fecha === ayerISO() ? "si" : ""}" data-dia="1">Ayer</button>
      <label class="pil ${reg.fecha !== hoyISO() && reg.fecha !== ayerISO() ? "si" : ""}">📅 ${reg.fecha === hoyISO() || reg.fecha === ayerISO() ? "Otro día" : fechaCorta(reg.fecha)}
        <input type="date" id="fecha" value="${reg.fecha}" max="${hoyISO()}"></label></div>
    <div class="teclado">${["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0"].map((k) => `<button class="tecla" data-k="${k}">${k}</button>`).join("")}
      <button class="tecla" data-k="borrar" aria-label="Borrar"><svg viewBox="0 0 24 24"><path d="M9 5h11v14H9l-6-7z"/><path d="M12 9l5 6M17 9l-5 6"/></svg></button></div>
    <div class="moneda-sel pago-sel">
      <button class="${reg.tarjeta ? "" : "si"}" data-pago="efectivo">💵 Efectivo o débito</button>
      <button class="${reg.tarjeta ? "si" : ""}" data-pago="tarjeta">💳 Tarjeta de crédito</button></div>
    <button class="guardar" data-guardar>Guardar</button>
    <p class="error" id="err"></p>`;
  pintarResultados();
}

// Lo escrito en el buscador que todavía no es un item: al abrir una categoría se puede guardar ahí
// con ese mismo nombre (así el gasto queda como «Cepillo» dentro de Belleza, no solo «Belleza»).
const nombreBonito = (t) => { t = t.trim(); return t ? t[0].toUpperCase() + t.slice(1) : ""; };
function escritoSinItem() {
  const q = reg.busqueda.trim();
  return q && !activos().some((i) => normal(i.nombre) === normal(q));
}
function crearAqui(catId) {
  const nombre = nombreBonito(reg.busqueda);
  const n = { id: nuevoId(), nombre, emoji: cat(catId).emoji, categoriaId: catId, usos: 0 };
  datos.items.push(n); guardarDatos();
  Object.assign(reg, { itemId: n.id, busqueda: "", catAbierta: null });
  pintarInicio();
  aviso(`«${nombre}» creado dentro de ${cat(catId).nombre}`);
}

// Debajo del item elegido: sus detalles (si es Maquillaje → Labial, Sombras…) para especificar.
function panelDetalle(el) {
  const base = padre(el) || el, lista = hijos(base.id);
  if (!lista.length && !el.padreId) return `<div class="detalle-caja"><button class="chip mas" data-crear-detalle="${base.id}">+ Agregar detalle dentro de ${esc(base.nombre)}</button></div>`;
  return `<div class="detalle-caja"><p class="etq" style="margin:0 0 6px">¿Qué fue exactamente?</p><div class="chips">
    ${lista.map((h) => `<button class="chip ${h.id === el.id ? "si" : ""}" data-item="${h.id}">${h.emoji} ${esc(h.nombre)}</button>`).join("")}
    <button class="chip mas" data-crear-detalle="${base.id}">+ Agregar otro</button></div></div>`;
}

function notaIngresos() {
  const { soles: s, dolares: d, tc } = datos.ingresos;
  if (!d) return "";
  if (!tc) return ` · <span style="color:var(--alerta)">falta el tipo de cambio en Ajustes para sumar tus ${dolares(d)}</span>`;
  return ` · ${s ? soles(s) + " + " : ""}${dolares(d)} <span style="opacity:.75">(a S/ ${(tc / 1000).toFixed(3)})</span>`;
}

function pintarResultados() {
  const caja = $("#resultados");
  if (!caja) return;
  const q = reg.busqueda.trim();
  if (!q) { caja.innerHTML = ""; return; }
  const res = buscar(q);
  const exacto = res.some((it) => normal(it.nombre) === normal(q));
  caja.innerHTML = `<div class="resultados">
    ${res.map((it) => `<button class="res" data-item="${it.id}"><span class="em">${it.emoji}</span>${esc(it.nombre)}<span class="cat">${esc(ruta(it))}</span></button>`).join("")}
    ${exacto ? "" : `<button class="res crear" data-crear="${esc(q)}"><span class="em">＋</span>Crear «${esc(q)}»</button>`}</div>`;
}

$("#v-inicio").addEventListener("input", (e) => {
  if (e.target.id === "q") { reg.busqueda = e.target.value; pintarResultados(); }
});
// En iPhone el calendario avisa con «change», no siempre con «input».
$("#v-inicio").addEventListener("change", (e) => {
  if (e.target.id === "fecha") { reg.fecha = e.target.value && e.target.value <= hoyISO() ? e.target.value : hoyISO(); pintarInicio(); }
});
$("#v-inicio").addEventListener("click", (e) => {
  const t = e.target.closest("button");
  if (!t) return;
  const d = t.dataset;
  if (d.ir2) return ir(d.ir2);
  if (d.item) { reg.itemId = d.item; reg.busqueda = ""; return pintarInicio(); }
  if ("quitar" in d) { reg.itemId = null; return pintarInicio(); }
  if (d.cat) { reg.catAbierta = reg.catAbierta === d.cat ? null : d.cat; return pintarInicio(); }
  if ("todas" in d) { reg.todas = !reg.todas; return pintarInicio(); }
  if (d.crear !== undefined) return editarItem(null, { nombre: d.crear });
  if (d.crearEn) return editarItem(null, { categoriaId: d.crearEn, nombre: reg.busqueda.trim() });
  if (d.crearAqui) return crearAqui(d.crearAqui);
  if (d.crearDetalle) { const b = item(d.crearDetalle); return editarItem(null, { categoriaId: b.categoriaId, padreId: b.id }); }
  if (d.editarCat) return editarCategoria(d.editarCat);
  if (d.editarItem) return editarItem(d.editarItem);
  if (d.moneda) { reg.moneda = d.moneda; return pintarInicio(); }
  if (d.pago) { reg.tarjeta = d.pago === "tarjeta"; return pintarInicio(); }
  if (d.dia) { reg.fecha = d.dia === "1" ? ayerISO() : hoyISO(); return pintarInicio(); }
  if (d.k) return tecla(d.k);
  if ("guardar" in d) return guardarGasto();
});

function tecla(k) {
  let m = reg.monto;
  if (k === "borrar") m = m.slice(0, -1);
  else if (k === ".") { if (!m.includes(".")) m = (m || "0") + "."; }
  else {
    const [ent, dec] = m.split(".");
    if (dec !== undefined && dec.length >= 2) return;
    if (dec === undefined && ent.length >= 6) return;
    m = m === "0" ? k : m + k;
  }
  reg.monto = m;
  const el = $(".pantalla-monto .monto");
  el.textContent = simbolo() + (m || "0");
  el.classList.toggle("vacio", !m);
  $("#equiv").innerHTML = equivalente();
  $("#err").textContent = "";
}

function guardarGasto() {
  const err = $("#err");
  const it = reg.itemId && item(reg.itemId);
  const [ent, dec = ""] = reg.monto.split(".");
  const escrito = Number(ent || 0) * 100 + Number((dec + "00").slice(0, 2));
  if (!it) { err.textContent = reg.busqueda.trim() ? `Toca «Crear» o una categoría para guardar «${nombreBonito(reg.busqueda)}».` : "Elige en qué gastaste (busca o toca un item)."; return; }
  if (!it.padreId && hijos(it.id).length) { err.textContent = `Elige qué fue exactamente dentro de ${it.nombre} (o toca «+ Agregar otro»).`; return; }
  if (!escrito) { err.textContent = "Escribe cuánto gastaste."; return; }
  const enDolares = reg.moneda === "USD", tc = datos.ingresos.tc;
  if (enDolares && !tc) { err.textContent = "Aún no hay tipo de cambio (¿sin internet?). Escríbelo en Ajustes."; return; }
  const monto = enDolares ? aSoles(escrito, tc) : escrito;
  const g = { id: nuevoId(), itemId: it.id, categoriaId: it.categoriaId, monto, fecha: reg.fecha, creado: Date.now() };
  if (enDolares) Object.assign(g, { usd: escrito, tc });
  if (reg.tarjeta) g.tarjeta = true;
  datos.gastos.push(g);
  it.usos++;
  guardarDatos();
  Object.assign(reg, { itemId: null, monto: "", busqueda: "", catAbierta: null });
  pintarInicio();
  aviso(`Guardado${g.tarjeta ? " 💳" : ""}: ${it.emoji} ${it.nombre} · ${enDolares ? dolares(escrito) + " (" + soles(monto) + ")" : soles(monto)}${g.fecha === hoyISO() ? "" : " · " + fechaCorta(g.fecha)}`, () => {
    datos.gastos = datos.gastos.filter((x) => x.id !== g.id);
    it.usos = Math.max(0, it.usos - 1);
    guardarDatos(); pintar();
  });
}

// ───────── GASTOS (lista del mes) ─────────
let mesLista = mesActual();
let soloTarjeta = false; // ver solo lo pagado con tarjeta
let marcando = false; // tocar un gasto lo marca o desmarca como pagado con tarjeta
function navMes(m, attr) {
  return `<div class="mes-nav"><button data-${attr}="-1" aria-label="Mes anterior">‹</button>
    <h1>${nombreMes(m)} ${m.slice(0, 4)}</h1>
    <button data-${attr}="1" aria-label="Mes siguiente" ${m >= mesActual() ? "disabled style=\"opacity:.3\"" : ""}>›</button></div>`;
}
function pintarGastos() {
  const todos = gastosDe(mesLista).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.creado - a.creado);
  const lista = soloTarjeta && !marcando ? conTarjeta(todos) : todos;
  const porDia = {};
  for (const g of lista) (porDia[g.fecha] ||= []).push(g);
  $("#v-gastos").innerHTML = navMes(mesLista, "mes") +
    (mesLista < mesActual() && !marcando ? `<button class="agregar-mes" data-agregar>＋ Agregar un gasto de ${nombreMes(mesLista)}</button>` : "") +
    (todos.length ? `<div class="tarjeta"><div class="linea-total"><span class="tenue">${todos.length} gasto${todos.length === 1 ? "" : "s"}</span><span class="monto">${soles(suma(todos))}</span></div>
      <div class="linea-total"><span class="tenue">💵 Efectivo o débito</span><span class="monto">${soles(suma(todos) - suma(conTarjeta(todos)))}</span></div>
      <div class="linea-total"><span class="tenue">💳 Con tarjeta</span><span class="monto">${totalTarjeta(todos)}</span></div></div>
      ${marcando ? `<div class="marcar-caja"><span>Toca los gastos que pagaste con tarjeta 💳</span><button class="boton" data-marcar>Listo</button></div>`
        : `<div class="chips" style="margin-top:10px"><button class="chip ${soloTarjeta ? "" : "si"}" data-ver="todos">Todos</button><button class="chip ${soloTarjeta ? "si" : ""}" data-ver="tarjeta">💳 Solo tarjeta</button><button class="chip mas" data-marcar>Marcar varios</button></div>`}
      ${lista.length ? "" : `<p class="nota" style="text-align:center;margin-top:24px">Aún no marcaste gastos con tarjeta en ${nombreMes(mesLista)}. Toca «Marcar varios».</p>`}` +
      Object.entries(porDia).map(([f, gs]) => `<div class="dia"><span>${new Date(f + "T12:00").toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "long" })}</span><span>${soles(suma(gs))}</span></div>` +
        gs.map((g) => { const it = item(g.itemId) || { emoji: "❔", nombre: "Item borrado" }; return `<button class="fila ${marcando && g.tarjeta ? "marcada" : ""}" data-gasto="${g.id}" ${marcando ? `aria-pressed="${!!g.tarjeta}"` : ""}><span class="em">${it.emoji}</span><span>${esc(it.nombre)}<small>${esc(item(g.itemId) ? ruta(it) : cat(g.categoriaId).nombre)}${g.tarjeta ? " · 💳 Tarjeta" : ""}</small></span><span class="monto">${soles(g.monto)}${g.usd ? `<small>${dolares(g.usd)}</small>` : ""}</span></button>`; }).join("")).join("")
      : `<div class="vacio-msj"><span class="em">🌸</span>No hay gastos en ${nombreMes(mesLista)}.<br><br><button class="boton" data-ir2="inicio">Anotar un gasto</button></div>`);
}
$("#v-gastos").addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.dataset.mes) { mesLista = moverMes(mesLista, +t.dataset.mes); return pintarGastos(); }
  if (t.dataset.ir2) return ir(t.dataset.ir2);
  // Gasto olvidado de un mes pasado: Inicio con la fecha ya puesta en el último día de ese mes.
  if ("agregar" in t.dataset) { reg.fecha = `${mesLista}-${String(diasDelMes(mesLista)).padStart(2, "0")}`; return ir("inicio"); }
  if (t.dataset.ver) { soloTarjeta = t.dataset.ver === "tarjeta"; return pintarGastos(); }
  if ("marcar" in t.dataset) { marcando = !marcando; return pintarGastos(); }
  if (t.dataset.gasto && marcando) {
    const g = datos.gastos.find((x) => x.id === t.dataset.gasto);
    if (g.tarjeta) delete g.tarjeta; else g.tarjeta = true;
    guardarDatos(); return pintarGastos();
  }
  if (t.dataset.gasto) editarGasto(t.dataset.gasto);
});

function editarGasto(id) {
  const g = datos.gastos.find((x) => x.id === id), it = item(g.itemId) || { emoji: "❔", nombre: "Item borrado" };
  abrirHoja(`<h2>${it.emoji} ${esc(it.nombre)}</h2>
    <p class="etq">En qué fue</p><select id="h-item">
      ${item(g.itemId) ? "" : `<option value="">❔ Item borrado</option>`}
      ${datos.categorias.map((c) => { const its = datos.items.filter((i) => i.categoriaId === c.id && (!i.oculto || i.id === g.itemId)); return its.length ? `<optgroup label="${esc(c.nombre)}">${its.map((i) => `<option value="${i.id}" ${i.id === g.itemId ? "selected" : ""}>${i.emoji} ${padre(i) ? esc(padre(i).nombre) + " › " : ""}${esc(i.nombre)}</option>`).join("")}</optgroup>` : ""; }).join("")}</select>
    <p class="etq">Pagado con</p><select id="h-pago"><option value="">💵 Efectivo o débito</option><option value="tarjeta" ${g.tarjeta ? "selected" : ""}>💳 Tarjeta de crédito</option></select>
    <p class="etq">Moneda</p><select id="h-moneda"><option value="PEN" ${g.usd ? "" : "selected"}>S/ Soles</option><option value="USD" ${g.usd ? "selected" : ""}>$ Dólares</option></select>
    <p class="etq">Monto</p><input type="number" id="h-monto" inputmode="decimal" step="0.01" min="0" value="${((g.usd || g.monto) / 100).toFixed(2)}">
    <div id="h-tc-caja" ${g.usd ? "" : "hidden"}><p class="etq">Tipo de cambio (S/ por dólar)</p>
      <input type="number" id="h-tc" inputmode="decimal" step="0.001" min="0" value="${g.tc || datos.ingresos.tc ? tcTxt(g.tc || datos.ingresos.tc) : ""}">
      <p class="texto-ayuda" id="h-equiv" style="margin:6px 0 0;font-size:12px"></p></div>
    <p class="etq">Fecha</p><input type="date" id="h-fecha" value="${g.fecha}" max="${hoyISO()}">
    <p class="error" id="h-err"></p>
    <div class="acciones"><button class="boton peligro" id="h-borrar">Borrar</button><button class="boton" id="h-ok">Guardar</button></div>`);
  const leer = () => ({ usd: $("#h-moneda").value === "USD", c: Math.round(parseFloat($("#h-monto").value) * 100), tc: Math.round(parseFloat($("#h-tc").value) * 1000) });
  const verEquiv = () => {
    const v = leer();
    $("#h-tc-caja").hidden = !v.usd;
    $("#h-equiv").textContent = v.usd && v.c > 0 && v.tc > 0 ? "En soles: " + soles(aSoles(v.c, v.tc)) : "";
  };
  ["h-moneda", "h-monto", "h-tc"].forEach((id) => ($("#" + id).oninput = $("#" + id).onchange = verEquiv));
  verEquiv();
  $("#h-ok").onclick = () => {
    const v = leer();
    if (!v.c || v.c < 0) { $("#h-err").textContent = "Escribe un monto válido."; return; }
    if (v.usd && !(v.tc > 0)) { $("#h-err").textContent = "Escribe el tipo de cambio."; return; }
    const monto = v.usd ? aSoles(v.c, v.tc) : v.c;
    const f = $("#h-fecha").value;
    if (f > hoyISO()) { $("#h-err").textContent = "La fecha no puede ser después de hoy."; return; }
    const nuevo = item($("#h-item").value);
    if (nuevo && nuevo.id !== g.itemId) {
      const viejo = item(g.itemId); if (viejo) viejo.usos = Math.max(0, viejo.usos - 1);
      nuevo.usos++; g.itemId = nuevo.id; g.categoriaId = nuevo.categoriaId;
    }
    g.monto = monto; g.fecha = f || g.fecha;
    if (v.usd) Object.assign(g, { usd: v.c, tc: v.tc }); else { delete g.usd; delete g.tc; }
    if ($("#h-pago").value) g.tarjeta = true; else delete g.tarjeta;
    mesLista = claveMes(g.fecha);
    guardarDatos(); cerrarHoja(); pintar();
  };
  $("#h-borrar").onclick = () => {
    if (!confirm("¿Borrar este gasto?")) return;
    datos.gastos = datos.gastos.filter((x) => x.id !== id);
    const i = item(g.itemId); if (i) i.usos = Math.max(0, i.usos - 1);
    guardarDatos(); cerrarHoja(); pintar();
  };
}

// ───────── RESUMEN ─────────
let mesRes = mesActual(), catRes = null;
function porCategoria(lista) {
  const t = {};
  for (const g of lista) t[g.categoriaId] = (t[g.categoriaId] || 0) + g.monto;
  return Object.entries(t).sort((a, b) => b[1] - a[1]);
}
function pintarResumen() {
  const lista = gastosDe(mesRes), total = suma(lista);
  if (!lista.length) {
    $("#v-resumen").innerHTML = navMes(mesRes, "mesr") + `<div class="vacio-msj"><span class="em">📊</span>Todavía no hay gastos en ${nombreMes(mesRes)}.</div>` + graficoMeses();
    return;
  }
  const cats = porCategoria(lista);
  // Dona
  const R = 70, C = 2 * Math.PI * R;
  let acum = 0;
  const arcos = cats.map(([id, m]) => {
    const largo = (m / total) * C, c = cat(id);
    const s = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${c.color}" stroke-width="${catRes === id ? 34 : 26}"
      stroke-dasharray="${Math.max(largo - 1.5, 0.5)} ${C}" stroke-dashoffset="${-acum}" data-catr="${id}"
      opacity="${catRes && catRes !== id ? 0.35 : 1}"/>`;
    acum += largo; return s;
  }).join("");
  const sel = catRes && cats.find(([id]) => id === catRes);
  const centro = sel ? [cat(catRes).emoji + " " + cat(catRes).nombre, sel[1]] : ["Gastaste", total];

  $("#v-resumen").innerHTML = navMes(mesRes, "mesr") + `
    <div class="tarjeta dona-caja">
      <svg class="dona" viewBox="0 0 200 200" role="img" aria-label="Gasto por categoría">
        <g transform="rotate(-90 100 100)">${arcos}</g>
        <text x="100" y="94" text-anchor="middle" font-size="12" fill="var(--tenue)" font-family="Syne">${esc(centro[0])}</text>
        <text x="100" y="116" text-anchor="middle" font-size="21" font-weight="700" fill="var(--texto)" font-family="Manrope">${soles(centro[1])}</text>
      </svg>
      <div class="leyenda">${cats.map(([id, m]) => { const c = cat(id); return `<button class="ley ${catRes === id ? "si" : ""}" data-catr="${id}"><i style="background:${c.color}"></i>${c.emoji} ${esc(c.nombre)}<span class="monto">${Math.round((m / total) * 100)}%</span></button>`; }).join("")}</div>
      <p class="nota">${catRes ? "Toca otra vez para ver todo" : "Toca una categoría para ver qué hay adentro"}</p>
    </div>
    <h2>${catRes ? `Dentro de ${esc(cat(catRes).nombre)}` : "Tus items más gastados"}</h2>
    <div class="tarjeta">${graficoTorres(catRes ? lista.filter((g) => g.categoriaId === catRes) : lista)}</div>
    ${mesRes === mesActual() || presupuestoTotal() ? `<h2>Cómo vas en el mes</h2><div class="tarjeta">${graficoRitmo(lista)}</div>` : ""}
    ${graficoMeses()}
    ${comparacion(lista)}`;
}
$("#v-resumen").addEventListener("click", (e) => {
  const t = e.target.closest("[data-catr],[data-mesr]"); if (!t) return;
  if (t.dataset.mesr) { mesRes = moverMes(mesRes, +t.dataset.mesr); catRes = null; }
  else catRes = catRes === t.dataset.catr ? null : t.dataset.catr;
  pintarResumen();
});

function graficoTorres(lista) {
  const t = {};
  for (const g of lista) t[g.itemId] = (t[g.itemId] || 0) + g.monto;
  const top = Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 7);
  const max = top[0][1], W = 320, H = 170, ancho = W / top.length;
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gasto por item">${top.map(([id, m], i) => {
    const it = item(id) || { emoji: "❔", nombre: "?" }, h = Math.max(4, (m / max) * 110), x = i * ancho + ancho * 0.18, w = ancho * 0.64;
    return `<rect x="${x}" y="${130 - h}" width="${w}" height="${h}" rx="7" fill="${cat(it.categoriaId).color}"/>
      <text x="${x + w / 2}" y="${124 - h}" text-anchor="middle" font-size="10">${soles(m).replace("S/ ", "")}</text>
      <text x="${x + w / 2}" y="150" text-anchor="middle" font-size="17">${it.emoji}</text>
      <text x="${x + w / 2}" y="166" text-anchor="middle" font-size="8.5">${esc(it.nombre.length > 9 ? it.nombre.slice(0, 8) + "…" : it.nombre)}</text>`;
  }).join("")}</svg>`;
}

function graficoRitmo(lista) {
  const dias = diasDelMes(mesRes), esActual = mesRes === mesActual();
  const hasta = esActual ? Number(hoyISO().slice(8)) : dias;
  const porDia = Array(dias + 1).fill(0);
  for (const g of lista) porDia[Number(g.fecha.slice(8))] += g.monto;
  const acum = []; let s = 0;
  for (let d = 1; d <= hasta; d++) { s += porDia[d]; acum.push(s); }
  const pres = presupuestoTotal(), max = Math.max(pres, s, 1) * 1.08;
  const W = 320, H = 150, X = (d) => 14 + ((d - 1) / (dias - 1)) * (W - 28), Y = (v) => 128 - (v / max) * 116;
  const linea = acum.map((v, i) => `${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(" ");
  let msj = "";
  if (pres) {
    const esperado = (pres * hasta) / dias;
    msj = s > pres ? `<p class="mensaje sube">Ya gastaste más que tus ingresos por ${soles(s - pres)}.</p>`
      : s > esperado * 1.05 ? `<p class="mensaje" style="color:var(--alerta)">Vas un poco más rápido de lo planeado.</p>`
      : `<p class="mensaje baja">Vas bien: por debajo de tu ritmo planeado.</p>`;
  } else msj = `<p class="nota">Pon tus ingresos en Ajustes para ver si vas bien.</p>`;
  return `<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="Gasto acumulado del mes">
    ${pres ? `<line x1="${X(1)}" y1="${Y(0)}" x2="${X(dias)}" y2="${Y(pres)}" stroke="var(--tenue)" stroke-dasharray="4 4" opacity=".6"/>
      <text x="${X(dias)}" y="${Y(pres) - 6}" text-anchor="end" font-size="9">tus ingresos</text>` : ""}
    <polyline points="${linea}" fill="none" stroke="var(--rosa)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${X(hasta)}" cy="${Y(s)}" r="5" fill="var(--rosa)"/>
    <text x="${X(hasta) + (hasta > dias * 0.55 ? -8 : 8)}" y="${Y(s) - 8}" text-anchor="${hasta > dias * 0.55 ? "end" : "start"}" font-size="10" style="fill:var(--rosa-fuerte)">${esActual ? "hoy · " : ""}${soles(s)}</text>
    <text x="${X(1)}" y="146" text-anchor="middle" font-size="9">1</text><text x="${X(15)}" y="146" text-anchor="middle" font-size="9">15</text><text x="${X(dias)}" y="146" text-anchor="middle" font-size="9">${dias}</text>
  </svg>${msj}`;
}

function graficoMeses() {
  const meses = [5, 4, 3, 2, 1, 0].map((n) => moverMes(mesRes, -n));
  const tot = meses.map((m) => suma(gastosDe(m)));
  if (!tot.some(Boolean)) return "";
  const max = Math.max(...tot), W = 320, ancho = W / 6;
  return `<h2>Mes contra mes</h2><div class="tarjeta"><svg class="graf" viewBox="0 0 ${W} 160" role="img" aria-label="Gasto por mes">${meses.map((m, i) => {
    const h = tot[i] ? Math.max(4, (tot[i] / max) * 110) : 2, x = i * ancho + ancho * 0.16, w = ancho * 0.68;
    return `<rect x="${x}" y="${130 - h}" width="${w}" height="${h}" rx="8" fill="var(--lila)" opacity="${i === 5 ? 1 : 0.35}"/>
      ${tot[i] ? `<text x="${x + w / 2}" y="${124 - h}" text-anchor="middle" font-size="9">${Math.round(tot[i] / 100).toLocaleString("es-PE")}</text>` : ""}
      <text x="${x + w / 2}" y="150" text-anchor="middle" font-size="11" style="text-transform:capitalize">${nombreMes(m, true)}</text>`;
  }).join("")}</svg></div>`;
}

function comparacion(lista) {
  const ant = gastosDe(moverMes(mesRes, -1));
  if (!ant.length) return "";
  const a = Object.fromEntries(porCategoria(ant)), b = Object.fromEntries(porCategoria(lista));
  const filas = [...new Set([...Object.keys(a), ...Object.keys(b)])].map((id) => [id, (b[id] || 0) - (a[id] || 0)])
    .filter(([, d]) => d).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 6);
  // Item que más subió
  const cuenta = (l) => { const r = {}; for (const g of l) { r[g.itemId] ||= { n: 0, m: 0 }; r[g.itemId].n++; r[g.itemId].m += g.monto; } return r; };
  const ca = cuenta(ant), cb = cuenta(lista);
  let mejor = null;
  for (const [id, v] of Object.entries(cb)) { const d = v.m - (ca[id]?.m || 0); if (d > 0 && (!mejor || d > mejor.d)) mejor = { id, d, ...v, antes: ca[id]?.n || 0 }; }
  const mi = mejor && item(mejor.id), nomAnt = nombreMes(moverMes(mesRes, -1));
  return `<h2>Contra ${nomAnt}</h2><div class="tarjeta">${filas.map(([id, d]) => `<div class="comp"><span>${cat(id).emoji} ${esc(cat(id).nombre)}</span><span class="monto ${d > 0 ? "sube" : "baja"}">${d > 0 ? "▲" : "▼"} ${soles(Math.abs(d))}</span></div>`).join("")}</div>
    ${mi ? `<h2>Lo que más subió</h2><div class="destacado">${mi.emoji} <b>${esc(mi.nombre)}</b>: ${mejor.n} ${mejor.n === 1 ? "vez" : "veces"} este mes (${soles(mejor.m)}). En ${nomAnt} ${mejor.antes === 0 ? "no hubo" : mejor.antes === 1 ? "fue 1" : `fueron ${mejor.antes}`}.</div>` : ""}`;
}

// ───────── AJUSTES ─────────
function pintarAjustes() {
  const { soles: s, dolares: d, tc } = datos.ingresos, total = presupuestoTotal();
  $("#v-ajustes").innerHTML = `<p class="marca">Mis gastos</p><h1>Ajustes</h1>
    <h2>Tus ingresos del mes</h2>
    <p class="texto-ayuda" style="margin-top:0">Lo que ganas cada mes. Llena solo las monedas en las que te pagan.</p>
    <p class="etq">En soles</p>
    <div class="campo"><span class="monto moneda">S/</span><input type="number" id="a-soles" inputmode="decimal" step="0.01" min="0" placeholder="0" value="${s ? s / 100 : ""}"></div>
    <p class="etq">En dólares</p>
    <div class="campo"><span class="monto moneda">$</span><input type="number" id="a-dolares" inputmode="decimal" step="0.01" min="0" placeholder="0" value="${d ? d / 100 : ""}"></div>
    <p class="etq">Tipo de cambio de hoy (cuántos soles vale $1)</p>
    <div class="campo"><span class="monto moneda">S/</span><input type="number" id="a-tc" inputmode="decimal" step="0.001" min="0" placeholder="Se pone solo" value="${tc ? (tc / 1000).toFixed(3) : ""}"></div>
    <p class="texto-ayuda" id="a-tc-info" style="margin:6px 0 0;font-size:12px">${infoTC()}</p>
    <p class="error" id="a-err" style="text-align:left"></p>
    <div class="tarjeta" style="display:flex;justify-content:space-between;align-items:center;margin-top:4px"><span class="tenue">Total en soles</span><span class="monto" id="a-total">${soles(total)}</span></div>
    <button class="guardar" id="a-pres-ok">Guardar ingresos</button>
    <p class="texto-ayuda">El total se usa en la barra de Inicio y en «Cómo vas en el mes». El tipo de cambio se actualiza solo una vez al día.</p>

    <h2>Categorías e items</h2>
    <p class="texto-ayuda">Toca una categoría para cambiar su nombre o emoji, y para editar sus items.</p>
    <div class="lista-aj">${datos.categorias.map((c) => `<button class="fila" data-acat="${c.id}"><span class="em">${c.emoji}</span><span>${esc(c.nombre)}<small>${activos().filter((i) => i.categoriaId === c.id).length} items</small></span><span class="flecha">›</span></button>`).join("")}</div>
    <button class="chip mas" id="a-nueva-cat" style="margin-top:4px">+ Nueva categoría</button>

    <h2>Copia de seguridad</h2>
    <p class="texto-ayuda">Tus gastos se guardan solo en este teléfono. Descarga una copia de vez en cuando (por ejemplo, a tu Google Drive o iCloud) para no perderlos si cambias de celular.</p>
    <div class="acciones" style="margin-top:8px"><button class="boton sec" id="a-bajar">Descargar copia</button><button class="boton sec" id="a-subir">Cargar copia</button></div>
    <input type="file" id="a-archivo" accept="application/json,.json" hidden>

    <h2>Instalar en el celular</h2>
    <p class="texto-ayuda"><b>iPhone:</b> abre esta página en Safari, toca Compartir (el cuadrado con la flecha) y luego «Agregar a inicio».<br>
    <b>Android:</b> abre esta página en Chrome, toca los tres puntos y luego «Instalar app» o «Agregar a la pantalla principal».<br>
    Después funciona sin internet.</p>`;
}
$("#v-ajustes").addEventListener("click", (e) => {
  const t = e.target.closest("button"); if (!t) return;
  if (t.id === "a-pres-ok") {
    const v = leerIngresos();
    if (v.dolares && !v.tc) { $("#a-err").textContent = "Aún no hay tipo de cambio (¿sin internet?). Escríbelo tú para sumar tus dólares."; return; }
    datos.ingresos = { ...v, tcFecha: v.tc === datos.ingresos.tc ? datos.ingresos.tcFecha : null }; guardarDatos(); aviso("Ingresos guardados"); return;
  }
  if (t.dataset.acat) return editarCategoria(t.dataset.acat);
  if (t.id === "a-nueva-cat") return editarCategoria(null);
  if (t.id === "a-bajar") {
    const url = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 1)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `mis-gastos-${hoyISO()}.json` });
    a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000); return;
  }
  if (t.id === "a-subir") $("#a-archivo").click();
});
function leerIngresos() {
  const n = (id, x) => { const v = Math.round(parseFloat($(id).value) * x); return v > 0 ? v : null; };
  return { soles: n("#a-soles", 100), dolares: n("#a-dolares", 100), tc: n("#a-tc", 1000) };
}
// El total se recalcula mientras escribes.
$("#v-ajustes").addEventListener("input", (e) => {
  if (!["a-soles", "a-dolares", "a-tc"].includes(e.target.id)) return;
  const v = leerIngresos();
  $("#a-total").textContent = soles((v.soles || 0) + (v.dolares && v.tc ? Math.round((v.dolares * v.tc) / 1000) : 0));
  $("#a-err").textContent = "";
});
$("#v-ajustes").addEventListener("change", async (e) => {
  if (e.target.id !== "a-archivo" || !e.target.files[0]) return;
  try {
    const d = JSON.parse(await e.target.files[0].text());
    if (!Array.isArray(d.gastos) || !Array.isArray(d.items) || !Array.isArray(d.categorias)) throw 0;
    if (!confirm(`Esta copia tiene ${d.gastos.length} gastos. Reemplazará lo que hay ahora en la app. ¿Continuar?`)) return;
    datos = d; guardarDatos(); aviso("Copia cargada"); pintar();
  } catch { alert("Ese archivo no es una copia de Mis gastos."); }
  e.target.value = "";
});

// ───────── Hojas de edición ─────────
function selectorEmoji(actual) {
  return `<div class="emojis">${EMOJIS.map((em) => `<button type="button" data-em="${em}" class="${em === actual ? "si" : ""}">${em}</button>`).join("")}</div>
    <p class="texto-ayuda" style="margin:8px 0 0">¿Otro? Escríbelo o pégalo aquí:</p><input type="text" id="h-em" value="${actual || ""}" maxlength="8">`;
}
function activarEmojis() {
  $(".hoja .emojis").onclick = (e) => {
    const b = e.target.closest("[data-em]"); if (!b) return;
    document.querySelectorAll(".hoja .emojis button").forEach((x) => x.classList.toggle("si", x === b));
    $("#h-em").value = b.dataset.em;
  };
}

function editarItem(id, previo = {}) {
  const it = id ? item(id) : { nombre: previo.nombre ? previo.nombre[0].toUpperCase() + previo.nombre.slice(1) : "", emoji: previo.padreId && item(previo.padreId) ? item(previo.padreId).emoji : "⭐", categoriaId: previo.categoriaId || reg.catAbierta || "", padreId: previo.padreId || null };
  let catSel = it.categoriaId;
  const tieneHijos = id && hijos(id).length > 0;
  // Opciones de «Va dentro de»: items de primer nivel de la categoría elegida (no él mismo).
  const opcionesPadre = (c) => `<option value="">— Ninguno (va directo en la categoría) —</option>` +
    activos().filter((i) => i.categoriaId === c && !i.padreId && i.id !== id).map((i) => `<option value="${i.id}" ${i.id === it.padreId ? "selected" : ""}>${i.emoji} ${esc(i.nombre)}</option>`).join("");
  abrirHoja(`<h2>${id ? "Editar item" : "Nuevo item"}</h2>
    <p class="etq">Nombre</p><input type="text" id="h-nom" value="${esc(it.nombre)}" placeholder="Rappi">
    <p class="etq">¿En qué categoría va?</p>
    <div class="chips" id="h-cats">${datos.categorias.map((c) => `<button type="button" class="chip ${c.id === catSel ? "si" : ""}" data-c="${c.id}">${c.emoji} ${esc(c.nombre)}</button>`).join("")}</div>
    ${tieneHijos ? `<p class="texto-ayuda" style="font-size:12px">Tiene detalles adentro: ${hijos(id).map((h) => esc(h.nombre)).join(", ")}.</p>` : `<p class="etq">¿Va dentro de otro? (opcional)</p><select id="h-padre">${opcionesPadre(catSel)}</select>`}
    <p class="etq">Emoji</p>${selectorEmoji(it.emoji)}
    <p class="error" id="h-err"></p>
    <div class="acciones">${id ? `<button class="boton peligro" id="h-borrar">Borrar</button>` : `<button class="boton sec" id="h-no">Cancelar</button>`}<button class="boton" id="h-ok">${id ? "Guardar" : "Crear y elegir"}</button></div>`);
  activarEmojis();
  $("#h-cats").onclick = (e) => {
    const b = e.target.closest("[data-c]"); if (!b) return;
    catSel = b.dataset.c;
    document.querySelectorAll("#h-cats .chip").forEach((x) => x.classList.toggle("si", x === b));
    if ($("#h-padre")) { it.padreId = null; $("#h-padre").innerHTML = opcionesPadre(catSel); }
  };
  $("#h-no") && ($("#h-no").onclick = cerrarHoja);
  $("#h-ok").onclick = () => {
    const nombre = $("#h-nom").value.trim(), emoji = $("#h-em").value.trim() || "⭐";
    if (!nombre) { $("#h-err").textContent = "Escribe un nombre."; return; }
    if (!catSel) { $("#h-err").textContent = "Elige una categoría."; return; }
    const repetido = activos().find((x) => x.id !== id && normal(x.nombre) === normal(nombre));
    if (repetido) { $("#h-err").textContent = `Ya existe «${repetido.nombre}» en ${cat(repetido.categoriaId).nombre}.`; return; }
    const padreId = ($("#h-padre") && $("#h-padre").value) || null;
    if (id) { Object.assign(it, { nombre, emoji, categoriaId: catSel, padreId }); hijos(id).forEach((h) => (h.categoriaId = catSel)); }
    else { const n = { id: nuevoId(), nombre, emoji, categoriaId: catSel, padreId, usos: 0 }; datos.items.push(n); reg.itemId = n.id; reg.busqueda = ""; }
    guardarDatos(); cerrarHoja(); pintar();
  };
  if (id) $("#h-borrar").onclick = () => {

    if (hijos(id).length) { $("#h-err").textContent = `Primero borra o mueve sus detalles (${hijos(id).map((h) => h.nombre).join(", ")}).`; return; }
    const n = datos.gastos.filter((g) => g.itemId === id).length;
    if (!confirm(n ? `¿Borrar «${it.nombre}»? Ya no saldrá para elegir. Sus ${n} gasto${n === 1 ? "" : "s"} anotado${n === 1 ? "" : "s"} se mantienen en tu historial.` : `¿Borrar «${it.nombre}»?`)) return;
    if (n) it.oculto = true; else datos.items = datos.items.filter((x) => x.id !== id);
    if (reg.itemId === id) reg.itemId = null;
    guardarDatos(); cerrarHoja(); pintar(); aviso(`«${it.nombre}» borrado`);
  };
}

function editarCategoria(id) {
  const c = id ? cat(id) : { nombre: "", emoji: "⭐" };
  const items = id ? activos().filter((i) => i.categoriaId === id).sort((a, b) => ((padre(a) || a).nombre + (a.padreId ? "~" + a.nombre : "")).localeCompare((padre(b) || b).nombre + (b.padreId ? "~" + b.nombre : ""))) : [];
  abrirHoja(`<h2>${id ? `${c.emoji} ${esc(c.nombre)}` : "Nueva categoría"}</h2>
    <p class="etq">Nombre</p><input type="text" id="h-nom" value="${esc(c.nombre)}" placeholder="Mascotas">
    <p class="etq">Emoji</p>${selectorEmoji(c.emoji)}
    ${id ? `<p class="etq">Items (toca uno para editarlo)</p><div class="chips">${items.map((i) => `<button type="button" class="chip" data-ei="${i.id}">${i.emoji} ${padre(i) ? esc(padre(i).nombre) + " › " : ""}${esc(i.nombre)}</button>`).join("")}
      <button type="button" class="chip mas" data-nuevo>+ Nuevo item</button></div>` : ""}
    <p class="error" id="h-err"></p>
    <div class="acciones"><button class="boton sec" id="h-no">Cerrar</button><button class="boton" id="h-ok">Guardar</button></div>`);
  activarEmojis();
  $("#h-no").onclick = cerrarHoja;
  $(".hoja").onclick = (e) => {
    const b = e.target.closest("[data-ei],[data-nuevo]"); if (!b) return;
    if (b.dataset.ei) editarItem(b.dataset.ei); else editarItem(null, { categoriaId: id });
  };
  $("#h-ok").onclick = () => {
    const nombre = $("#h-nom").value.trim(), emoji = $("#h-em").value.trim() || "⭐";
    if (!nombre) { $("#h-err").textContent = "Escribe un nombre."; return; }
    if (id) Object.assign(c, { nombre, emoji });
    else datos.categorias.push({ id: nuevoId(), nombre, emoji, color: COLORES[datos.categorias.length % COLORES.length] });
    guardarDatos(); cerrarHoja(); pintar();
  };
}

function abrirHoja(html) { const h = $("#hoja"); $(".hoja", h).onclick = null; $(".hoja", h).innerHTML = html; h.hidden = false; }
function cerrarHoja() { $("#hoja").hidden = true; }
$("#hoja").addEventListener("click", (e) => { if (e.target.id === "hoja") cerrarHoja(); });

let tAviso;
function aviso(txt, deshacer) {
  const a = $("#aviso");
  a.innerHTML = `<span>${esc(txt)}</span>${deshacer ? "<button>Deshacer</button>" : ""}`;
  a.hidden = false;
  if (deshacer) a.querySelector("button").onclick = () => { deshacer(); a.hidden = true; };
  clearTimeout(tAviso); tAviso = setTimeout(() => (a.hidden = true), 4500);
}

// Funciona sin internet una vez instalada.
// Actualización automática: el navegador busca una versión nueva cada vez que abres o vuelves a la app,
// sin usar copias viejas guardadas. Cuando llega, la app se recarga sola (si no estás anotando un gasto).
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((r) => {
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") r.update().catch(() => {}); });
  });
  let habia = !!navigator.serviceWorker.controller, recargado = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!habia) { habia = true; return; } // primera instalación: no hace falta recargar
    if (recargado) return;
    if (reg.monto || reg.itemId) { aviso("Hay una versión nueva de la app: se verá la próxima vez que la abras"); return; }
    recargado = true; location.reload();
  });
}

// Vistas de ejemplo para revisar el diseño: ?demo#inicio, #buscar, #nuevo, #gastos, #resumen, #detalle, #ajustes
const pedido = DEMO ? location.hash.slice(1) : "";
if (pedido === "inicio") Object.assign(reg, { itemId: datos.items.find((i) => i.nombre === "Pollo a la brasa").id, monto: "25", catAbierta: "transporte" });
if (pedido === "buscar") reg.busqueda = "pol";
if (pedido === "detalle") catRes = "gustitos";
ir(["gastos", "resumen", "ajustes"].includes(pedido) ? pedido : pedido === "detalle" ? "resumen" : "inicio");
if (pedido === "nuevo") editarItem(null, { nombre: "rappi" });
if (DEMO) document.title = "Mis gastos (ejemplo)";
actualizarTC();

// Netlify (cuenta gratis) agrega su sello abajo a la derecha: se le deja espacio para que no tape la barra.
new MutationObserver(() => document.body.classList.toggle("con-sello", !!document.getElementById("nl-badge-frame")))
  .observe(document.body, { childList: true });
