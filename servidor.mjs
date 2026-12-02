// Servidor mínimo para probar la app en esta PC: node servidor.mjs → http://127.0.0.1:3006
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";

const raiz = import.meta.dirname;
const tipos = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

createServer((req, res) => {
  let ruta = decodeURIComponent((req.url ?? "/").split("?")[0]);
  if (ruta.endsWith("/")) ruta += "index.html";
  const archivo = normalize(join(raiz, ruta));
  if (!archivo.startsWith(raiz) || !existsSync(archivo) || !statSync(archivo).isFile()) { res.writeHead(404); return res.end("No existe"); }
  res.writeHead(200, { "content-type": tipos[extname(archivo)] ?? "application/octet-stream", "cache-control": "no-cache" });
  res.end(readFileSync(archivo));
}).listen(3006, "127.0.0.1", () => console.log("Mis gastos en http://127.0.0.1:3006"));
