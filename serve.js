// Servidor del sitio y del panel de modificaciones: node serve.js  ->  http://localhost:4800 (panel en /admin)
// Reconstruye las páginas cuando cambia algo en /src.
// Si el hosting es solo estático, se sube /public y el panel corre aparte (ver README).
const http = require('http');
const fs = require('fs');
const path = require('path');

// Variables de entorno desde .env (si existe). Las que ya estén definidas no se pisan.
const ENV = path.join(__dirname, '.env');
if (fs.existsSync(ENV)) {
  for (const linea of fs.readFileSync(ENV, 'utf8').split(/\r?\n/)) {
    const m = linea.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}

// node serve.js --local: panel en modo local (guarda en esta computadora)
if (process.argv.includes('--local')) process.env.PANEL_LOCAL = '1';

const { construir } = require('./build');
const panel = require('./panel');

const PUERTO = Number(process.env.PORT) || 4800;
const PUBLIC = path.join(__dirname, 'public');
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

function compilar() {
  try { console.log(`Generado: ${construir()} archivos`); } catch (e) { console.error('Error al generar:', e.message); }
}
compilar();

let espera;
try {
  fs.watch(path.join(__dirname, 'src'), { recursive: true }, () => {
    clearTimeout(espera);
    espera = setTimeout(compilar, 150);
  });
} catch (e) { console.warn('Sin recarga automática de /src:', e.message); }

function enviarArchivo(res, archivo, estado = 200) {
  res.writeHead(estado, { 'Content-Type': TIPOS[path.extname(archivo).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
  fs.createReadStream(archivo).pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  let ruta;
  try { ruta = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end(); }

  // Panel de modificaciones
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return void panel.manejar(req, res);

  // El formulario usa enviar.php, que solo funciona en el hosting (PHP). Acá el sitio muestra las alternativas.
  if (ruta === '/enviar.php') {
    req.resume();
    res.writeHead(501, { 'Content-Type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ ok: false, error: 'PHP no disponible en el servidor local' }));
  }

  let archivo = path.normalize(path.join(PUBLIC, ruta));
  if (!archivo.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  if (path.basename(archivo).startsWith('.') || archivo.endsWith('.php')) return noEncontrado(res);

  fs.stat(archivo, (err, st) => {
    if (!err && st.isDirectory()) {
      if (!ruta.endsWith('/')) { res.writeHead(301, { Location: ruta + '/' + url.search }); return res.end(); }
      archivo = path.join(archivo, 'index.html');
      return fs.stat(archivo, (e2, st2) => (!e2 && st2.isFile() ? enviarArchivo(res, archivo) : noEncontrado(res)));
    }
    if (!err && st.isFile()) return enviarArchivo(res, archivo);
    noEncontrado(res);
  });
}).listen(PUERTO, () => console.log(`Parque del Descanso en http://localhost:${PUERTO}`));

function noEncontrado(res) {
  const f = path.join(PUBLIC, '404.html');
  if (fs.existsSync(f)) return enviarArchivo(res, f, 404);
  res.writeHead(404); res.end('No encontrado');
}
