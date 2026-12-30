'use strict';
// Contenido del sitio en la computadora/servidor: leer, guardar con copia de seguridad,
// armar la vista previa con un borrador y revisar que el sitio se pueda generar.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const RAIZ = path.join(__dirname, '..');
const SRC = path.join(RAIZ, 'src');
const ARCHIVO = path.join(SRC, 'contenido.json');
const IMG = path.join(RAIZ, 'public', 'img');
const COPIAS = path.resolve(process.env.PANEL_COPIAS_DIR || path.join(RAIZ, '.panel-copias'));
const MAX_COPIAS = 60;

// Errores del usuario (se responden con 400)
const fallo = (mensaje) => Object.assign(new Error(mensaje), { status: 400 });

const huella = (texto) => crypto.createHash('sha1').update(texto).digest('hex');
const aTexto = (contenido) => JSON.stringify(contenido, null, 2) + '\n';

function leerLocal() {
  const texto = fs.readFileSync(ARCHIVO, 'utf8');
  return { contenido: JSON.parse(texto), version: huella(texto) };
}

function versionLocal() {
  return huella(fs.readFileSync(ARCHIVO, 'utf8'));
}

// ---------- copias de seguridad (modo local) ----------

const sello = () => new Date().toISOString().replace(/[:.]/g, '-');

function guardarCopia(texto, motivo) {
  fs.mkdirSync(COPIAS, { recursive: true });
  const nombre = `${sello()}.json`;
  fs.writeFileSync(path.join(COPIAS, nombre), JSON.stringify({ motivo, fecha: new Date().toISOString(), texto }));
  const todas = fs.readdirSync(COPIAS).filter((f) => f.endsWith('.json')).sort();
  for (const viejo of todas.slice(0, Math.max(0, todas.length - MAX_COPIAS))) fs.unlinkSync(path.join(COPIAS, viejo));
  return nombre;
}

function listarCopias() {
  if (!fs.existsSync(COPIAS)) return [];
  return fs.readdirSync(COPIAS).filter((f) => /^[\w-]+\.json$/.test(f)).sort().reverse().map((f) => {
    try {
      const c = JSON.parse(fs.readFileSync(path.join(COPIAS, f), 'utf8'));
      return { id: f, mensaje: c.motivo || 'Versión anterior', autor: 'Esta computadora', fecha: c.fecha };
    } catch { return null; }
  }).filter(Boolean);
}

function leerCopia(id) {
  if (!/^[\w-]+\.json$/.test(id)) throw fallo('Versión inválida.');
  if (!fs.existsSync(path.join(COPIAS, id))) throw fallo('Esa versión ya no está guardada.');
  const c = JSON.parse(fs.readFileSync(path.join(COPIAS, id), 'utf8'));
  return JSON.parse(c.texto);
}

// Escribe el contenido (guardando antes una copia de lo que había) y vuelve a generar /public
function escribirLocal(contenido, motivo) {
  const anterior = fs.readFileSync(ARCHIVO, 'utf8');
  const nuevo = aTexto(contenido);
  // La copia es cómo estaba antes de este guardado
  const etiqueta = /^Panel: restaurar /.test(motivo) ? motivo.replace(/^Panel: restaurar /, 'Antes de volver a ') : 'Antes de guardar: ' + String(motivo).replace(/^Panel: /, '');
  if (anterior !== nuevo) guardarCopia(anterior, etiqueta);
  fs.writeFileSync(ARCHIVO, nuevo);
  const { construir } = require('../build');
  construir();
  return huella(nuevo);
}

// ---------- vista previa y revisión ----------

function limpiarModulos() {
  for (const k of Object.keys(require.cache)) if (k.startsWith(SRC)) delete require.cache[k];
}

// Arma las páginas con un contenido que todavía no se guardó
function conContenido(contenido, fn) {
  limpiarModulos();
  global.__contenidoPDD = structuredClone(contenido);
  try {
    const P = require('../src/plantillas');
    const { todas } = require('../src/paginas');
    return fn(P, todas());
  } finally {
    delete global.__contenidoPDD;
    limpiarModulos();
  }
}

function vistaPrevia(contenido, ruta) {
  return conContenido(contenido, (P, paginas) => {
    const p = paginas.find((x) => x.ruta === ruta) || paginas.find((x) => x.ruta === '/');
    return { ruta: p.ruta, html: P.layout(p) };
  });
}

// Devuelve null si está todo bien, o el motivo por el que el sitio no se puede generar
function revisar(contenido) {
  try {
    conContenido(contenido, (P, paginas) => { for (const p of paginas) P.layout(p); });
    return null;
  } catch (e) {
    const m = String(e.message || e);
    const foto = m.match(/no such file or directory, open '.*[\\/]img[\\/]([^']+)'/);
    if (foto) return `Falta la foto "${foto[1].replace(/(-800)?\.jpg$/, '')}". Elegí otra o subila de nuevo.`;
    return `El sitio no se puede generar con estos cambios: ${m}`;
  }
}

// ---------- catálogos para el panel ----------

function fotos() {
  const archivos = new Set(fs.readdirSync(IMG));
  return [...archivos].filter((f) => f.endsWith('.jpg') && !f.endsWith('-800.jpg') && archivos.has(f.replace(/\.jpg$/, '-800.jpg')))
    .map((f) => f.replace(/\.jpg$/, '')).sort();
}

function iconos() {
  limpiarModulos();
  const { icono } = require('../src/iconos');
  const texto = fs.readFileSync(path.join(SRC, 'iconos.js'), 'utf8');
  const nombres = [...texto.matchAll(/^\s+([a-zA-Z]+): '/gm)].map((m) => m[1]);
  return Object.fromEntries(nombres.map((n) => [n, icono(n)]));
}

function rutas(contenido) {
  try { return conContenido(contenido, (P, paginas) => paginas.filter((p) => !p.noindex || p.ruta === '/').map((p) => ({ ruta: p.ruta, titulo: p.titulo }))); } catch { return [{ ruta: '/', titulo: 'Inicio' }]; }
}

// ---------- fotos subidas ----------

const NOMBRE_FOTO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const esJpg = (b) => b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;

function nombreLibre(base) {
  let n = String(base || 'foto').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'foto';
  if (/-800$/.test(n)) n = n.replace(/-800$/, '');
  let final = n; let i = 2;
  while (fs.existsSync(path.join(IMG, `${final}.jpg`))) final = `${n}-${i++}`;
  return final;
}

// Guarda <nombre>.jpg y <nombre>-800.jpg (ya achicadas en el navegador)
function guardarFoto(nombrePedido, grandeB64, chicaB64) {
  const grande = Buffer.from(String(grandeB64 || ''), 'base64');
  const chica = Buffer.from(String(chicaB64 || ''), 'base64');
  if (!esJpg(grande) || !esJpg(chica)) throw fallo('La foto tiene que ser JPG.');
  if (grande.length > 6 * 1024 * 1024 || chica.length > 2 * 1024 * 1024) throw fallo('La foto es demasiado pesada.');
  const nombre = nombreLibre(nombrePedido);
  if (!NOMBRE_FOTO.test(nombre)) throw fallo('Nombre de foto inválido.');
  fs.writeFileSync(path.join(IMG, `${nombre}.jpg`), grande);
  fs.writeFileSync(path.join(IMG, `${nombre}-800.jpg`), chica);
  return nombre;
}

function archivosDeFoto(nombre) {
  if (!NOMBRE_FOTO.test(nombre)) return [];
  return [`${nombre}.jpg`, `${nombre}-800.jpg`].filter((f) => fs.existsSync(path.join(IMG, f)))
    .map((f) => ({ ruta: `public/img/${f}`, base64: fs.readFileSync(path.join(IMG, f)).toString('base64') }));
}

module.exports = {
  ARCHIVO, aTexto, leerLocal, versionLocal, escribirLocal, guardarCopia, listarCopias, leerCopia,
  vistaPrevia, revisar, fotos, iconos, rutas, guardarFoto, archivosDeFoto,
};
