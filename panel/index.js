'use strict';
/*
  Panel de modificaciones de Parque del Descanso (/admin).
  Misma idea que los paneles de AMG y Anticipar: se edita por secciones, los cambios quedan como
  borrador en el navegador ("cambios sin guardar"), se pueden ver en la vista previa y recién con
  "Guardar y publicar" pasan al sitio.

  - Modo GitHub (producción): ingreso con GitHub (solo las cuentas de GITHUB_ALLOWED_LOGINS) y cada
    guardado es un commit en el repositorio; el push publica el sitio. También se aplica en este servidor.
  - Modo local (PANEL_LOCAL=1, entrando por localhost): se guarda directo en src/contenido.json,
    con copia de seguridad de cada versión en .panel-copias/.
*/
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const A = require('./auth');
const C = require('./contenido');
const G = require('./github');

const PUBLICO = path.join(__dirname, 'public');
const MAX_CUERPO = 12 * 1024 * 1024;
const ESTATICOS = { '/admin/panel.css': 'panel.css', '/admin/panel.js': 'panel.js', '/admin/esquema.js': 'esquema.js' };
const TIPOS = { '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };

function json(res, estado, datos) {
  res.writeHead(estado, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(datos));
}

function redirigir(res, destino) {
  res.writeHead(302, { Location: destino, 'Cache-Control': 'no-store' });
  res.end();
}

function leerCuerpo(req) {
  return new Promise((resolve, reject) => {
    let total = 0; const partes = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > MAX_CUERPO) { reject(Object.assign(new Error('El envío es demasiado grande.'), { status: 413 })); req.destroy(); return; }
      partes.push(c);
    });
    req.on('end', () => {
      try { resolve(partes.length ? JSON.parse(Buffer.concat(partes).toString('utf8')) : {}); }
      catch { reject(Object.assign(new Error('Datos inválidos.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function enviarEstatico(res, archivo) {
  const f = path.join(PUBLICO, archivo);
  res.writeHead(200, {
    'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
  });
  fs.createReadStream(f).pipe(res);
}

const esContenido = (c) => c && typeof c === 'object' && !Array.isArray(c) && c.sitio && c.productos && c.inicio;
const lista = (v) => (Array.isArray(v) ? v : []).map(String).filter(Boolean).slice(0, 20);

// ---------- contenido según el modo ----------

async function leer(s) {
  return s.modo === 'github' ? G.leerContenido(s.token) : C.leerLocal();
}

async function versionVigente(s) {
  return s.modo === 'github' ? G.versionActual(s.token) : C.versionLocal();
}

async function publicar(s, contenido, mensaje, fotos = []) {
  if (s.modo === 'github') {
    const archivos = [{ ruta: G.RUTA_CONTENIDO, texto: C.aTexto(contenido) }];
    for (const f of fotos) archivos.push(...C.archivosDeFoto(f));
    const r = await G.commit(s.token, mensaje, archivos);
    // Si este servidor también sirve el sitio, queda actualizado sin esperar la publicación
    try { C.escribirLocal(contenido, mensaje); } catch (e) { console.error('Panel: no se pudo aplicar en este servidor:', e.message); }
    return { version: await G.versionActual(s.token), commit: r.sha };
  }
  return { version: C.escribirLocal(contenido, mensaje) };
}

function mensajeGuardado(secciones) {
  const s = lista(secciones);
  return s.length ? `Panel: ${s.join(', ')}`.slice(0, 120) : 'Panel: cambios en el contenido';
}

// ---------- rutas ----------

async function api(req, res, ruta, url) {
  // Ingreso con GitHub
  if (ruta === '/admin/ingresar' && req.method === 'GET') {
    if (!A.modoGithub()) return redirigir(res, '/admin/');
    const estado = crypto.randomBytes(24).toString('hex');
    A.ponerCookie(res, A.COOKIE_OAUTH, A.sellar({ estado, creado: Date.now() }), 600);
    const params = new URLSearchParams({
      client_id: process.env.GITHUB_CLIENT_ID,
      redirect_uri: `${A.appUrl()}/admin/api/callback`,
      scope: process.env.GITHUB_OAUTH_SCOPE || 'public_repo read:user',
      state: estado,
    });
    return redirigir(res, `https://github.com/login/oauth/authorize?${params}`);
  }

  if (ruta === '/admin/api/callback' && req.method === 'GET') {
    const oauth = A.abrir(A.leerCookies(req)[A.COOKIE_OAUTH]);
    const volver = (error) => redirigir(res, `/admin/${error ? `?error=${encodeURIComponent(error)}` : ''}`);
    A.ponerCookie(res, A.COOKIE_OAUTH, '', 0);
    const codigo = url.searchParams.get('code');
    if (!oauth || oauth.estado !== url.searchParams.get('state') || Date.now() - oauth.creado > 600000 || !codigo) {
      return volver('La autorización de GitHub no es válida o venció. Probá ingresar de nuevo.');
    }
    try {
      const r = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ client_id: process.env.GITHUB_CLIENT_ID, client_secret: process.env.GITHUB_CLIENT_SECRET, code: codigo, redirect_uri: `${A.appUrl()}/admin/api/callback` }),
      });
      const t = await r.json();
      if (!t.access_token) throw new Error(t.error_description || 'GitHub no devolvió el acceso.');
      const u = await fetch('https://api.github.com/user', { headers: { Authorization: `Bearer ${t.access_token}`, Accept: 'application/vnd.github+json', 'User-Agent': 'panel-parque-del-descanso' } }).then((x) => x.json());
      if (!u.login) throw new Error('No se pudo leer el usuario de GitHub.');
      if (!A.usuariosPermitidos().includes(u.login.toLowerCase())) {
        return volver(`La cuenta @${u.login} no tiene permiso para editar el sitio. Hay que agregarla en GITHUB_ALLOWED_LOGINS.`);
      }
      A.iniciarSesion(res, { modo: 'github', token: t.access_token, usuario: { login: u.login, nombre: u.name || u.login, avatar: u.avatar_url || '' } });
      return volver();
    } catch (e) {
      return volver(`No se pudo ingresar con GitHub: ${e.message}`);
    }
  }

  if (ruta === '/admin/api/estado' && req.method === 'GET') {
    const s = A.sesion(req);
    let repo = null;
    if (A.modoGithub()) { try { const r = G.repo(); repo = `${r.owner}/${r.name}`; } catch { /* mal configurado */ } }
    return json(res, 200, {
      usuario: s ? s.usuario : null,
      modo: s ? s.modo : null,
      github: A.modoGithub(),
      local: A.modoLocal(req),
      repo,
    });
  }

  // Todo lo que modifica algo: solo POST JSON desde el mismo panel (evita envíos desde otros sitios)
  if (req.method === 'POST' && (req.headers['x-panel'] !== '1' || !/^application\/json/.test(req.headers['content-type'] || ''))) {
    return json(res, 403, { error: 'Pedido no permitido.' });
  }

  if (ruta === '/admin/api/ingresar-local' && req.method === 'POST') {
    if (!A.modoLocal(req)) return json(res, 403, { error: 'El ingreso local solo funciona en la computadora, con PANEL_LOCAL=1.' });
    A.iniciarSesion(res, { modo: 'local', usuario: { login: 'local', nombre: 'Modo local', avatar: '' } });
    return json(res, 200, { ok: true });
  }

  if (ruta === '/admin/api/salir' && req.method === 'POST') {
    A.cerrarSesion(res);
    return json(res, 200, { ok: true });
  }

  const s = A.sesion(req);
  if (!s) return json(res, 401, { error: 'Tu sesión venció. Volvé a ingresar.' });

  if (ruta === '/admin/api/contenido' && req.method === 'GET') {
    const { contenido, version } = await leer(s);
    return json(res, 200, { contenido, version, fotos: C.fotos(), iconos: C.iconos(), rutas: C.rutas(contenido) });
  }

  if (ruta === '/admin/api/version' && req.method === 'GET') {
    const id = String(url.searchParams.get('id') || '');
    if (s.modo === 'github') {
      if (!/^[a-f0-9]{40}$/i.test(id)) return json(res, 400, { error: 'Versión inválida.' });
      return json(res, 200, { contenido: (await G.leerContenido(s.token, id)).contenido });
    }
    return json(res, 200, { contenido: C.leerCopia(id) });
  }

  if (ruta === '/admin/api/historial' && req.method === 'GET') {
    return json(res, 200, { versiones: s.modo === 'github' ? await G.historial(s.token) : C.listarCopias(), modo: s.modo });
  }

  if (ruta === '/admin/api/vista' && req.method === 'POST') {
    const b = await leerCuerpo(req);
    if (!esContenido(b.contenido)) return json(res, 400, { error: 'Contenido inválido.' });
    try {
      return json(res, 200, C.vistaPrevia(b.contenido, String(b.ruta || '/')));
    } catch (e) {
      return json(res, 422, { error: C.revisar(b.contenido) || e.message });
    }
  }

  if (ruta === '/admin/api/foto' && req.method === 'POST') {
    const b = await leerCuerpo(req);
    const nombre = C.guardarFoto(b.nombre, b.grande, b.chica);
    return json(res, 200, { nombre, fotos: C.fotos() });
  }

  if (ruta === '/admin/api/guardar' && req.method === 'POST') {
    const b = await leerCuerpo(req);
    if (!esContenido(b.contenido)) return json(res, 400, { error: 'Contenido inválido.' });
    const vigente = await versionVigente(s);
    if (b.version && b.version !== vigente) {
      return json(res, 409, { error: 'Alguien guardó cambios en el sitio mientras editabas. Copiá lo que necesites, descartá tus cambios y volvé a cargar para seguir desde la versión nueva.' });
    }
    const problema = C.revisar(b.contenido);
    if (problema) return json(res, 422, { error: problema });
    const mensaje = b.restaurar ? `Panel: restaurar la versión del ${String(b.restaurar).slice(0, 40)}` : mensajeGuardado(b.secciones);
    const r = await publicar(s, b.contenido, mensaje, lista(b.fotos));
    return json(res, 200, { ok: true, mensaje, ...r, modo: s.modo });
  }

  return json(res, 404, { error: 'No encontrado.' });
}

// Devuelve true si el pedido era del panel
async function manejar(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const ruta = url.pathname;
  if (ruta !== '/admin' && !ruta.startsWith('/admin/')) return false;
  if (ruta === '/admin') { redirigir(res, '/admin/'); return true; }
  if (ruta === '/admin/' && req.method === 'GET') { enviarEstatico(res, 'index.html'); return true; }
  if (ESTATICOS[ruta] && req.method === 'GET') { enviarEstatico(res, ESTATICOS[ruta]); return true; }
  try {
    await api(req, res, ruta, url);
  } catch (e) {
    if (!res.headersSent) json(res, e.status && e.status < 500 ? (e.status === 401 ? 401 : 400) : 500, { error: e.status === 401 ? 'GitHub rechazó el acceso: volvé a ingresar.' : e.message });
    if (!e.status || e.status >= 500) console.error('Panel:', e);
  }
  return true;
}

module.exports = { manejar };
