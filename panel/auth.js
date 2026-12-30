'use strict';
// Sesiones del panel: cookie cifrada (AES-256-GCM) con el usuario y, en modo GitHub, su token.
// Mismo esquema que el panel de Anticipar Seguros.
const crypto = require('crypto');

const COOKIE_SESION = 'pdd_panel';
const COOKIE_OAUTH = 'pdd_panel_oauth';
const DURACION = 60 * 60 * 8; // 8 horas

// Sin SESSION_SECRET (solo en la computadora) se usa una clave al azar: las sesiones duran lo que dure el proceso.
const claveLocal = crypto.randomBytes(32);
function clave() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return crypto.createHash('sha256').update(s).digest();
  if (modoGithub()) throw new Error('SESSION_SECRET debe tener al menos 32 caracteres.');
  return claveLocal;
}

const b64 = (v) => Buffer.from(v).toString('base64url');

function sellar(datos) {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', clave(), iv);
  const cifrado = Buffer.concat([c.update(JSON.stringify(datos), 'utf8'), c.final()]);
  return [iv, cifrado, c.getAuthTag()].map(b64).join('.');
}

function abrir(valor) {
  try {
    const [iv, cifrado, tag] = String(valor || '').split('.');
    if (!iv || !cifrado || !tag) return null;
    const d = crypto.createDecipheriv('aes-256-gcm', clave(), Buffer.from(iv, 'base64url'));
    d.setAuthTag(Buffer.from(tag, 'base64url'));
    return JSON.parse(Buffer.concat([d.update(Buffer.from(cifrado, 'base64url')), d.final()]).toString('utf8'));
  } catch {
    return null;
  }
}

function leerCookies(req) {
  const out = {};
  for (const parte of String(req.headers.cookie || '').split(';')) {
    const i = parte.indexOf('=');
    if (i < 1) continue;
    try { out[parte.slice(0, i).trim()] = decodeURIComponent(parte.slice(i + 1).trim()); } catch { /* cookie rota */ }
  }
  return out;
}

function ponerCookie(res, nombre, valor, maxAge) {
  const partes = [`${nombre}=${encodeURIComponent(valor)}`, 'Path=/admin', `Max-Age=${maxAge}`, 'HttpOnly', 'SameSite=Lax'];
  if (modoGithub()) partes.push('Secure');
  const actual = res.getHeader('Set-Cookie');
  res.setHeader('Set-Cookie', actual ? [].concat(actual, partes.join('; ')) : partes.join('; '));
}

// ---------- modos ----------

// Modo GitHub: ingreso con GitHub y cada guardado es un commit (producción).
function modoGithub() {
  return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
}

// Modo local: solo con PANEL_LOCAL=1, sin GitHub configurado, entrando por localhost desde la misma computadora.
function esLoopback(req) {
  const ip = String(req.socket.remoteAddress || '');
  return ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
}
function modoLocal(req) {
  if (process.env.PANEL_LOCAL !== '1' || modoGithub()) return false;
  const host = String(req.headers.host || '').toLowerCase().replace(/:\d+$/, '');
  return esLoopback(req) && (host === 'localhost' || host === '127.0.0.1' || host === '[::1]') && !req.headers['x-forwarded-for'];
}

function usuariosPermitidos() {
  return String(process.env.GITHUB_ALLOWED_LOGINS || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
}

function appUrl() {
  const v = String(process.env.APP_URL || '').replace(/\/$/, '');
  if (!/^https:\/\//i.test(v) && !/^http:\/\/localhost(:\d+)?$/i.test(v)) throw new Error('APP_URL debe ser la dirección HTTPS del sitio (por ejemplo https://parquedeldescanso.com.ar).');
  return v;
}

function sesion(req) {
  const s = abrir(leerCookies(req)[COOKIE_SESION]);
  if (!s || !s.usuario || !s.vence || s.vence < Date.now()) return null;
  if (s.modo === 'local' && !modoLocal(req)) return null;
  if (s.modo === 'github' && (!modoGithub() || !s.token)) return null;
  return s;
}

function iniciarSesion(res, datos) {
  ponerCookie(res, COOKIE_SESION, sellar({ ...datos, vence: Date.now() + DURACION * 1000 }), DURACION);
}

function cerrarSesion(res) {
  ponerCookie(res, COOKIE_SESION, '', 0);
}

module.exports = {
  COOKIE_OAUTH, sellar, abrir, leerCookies, ponerCookie, modoGithub, modoLocal, usuariosPermitidos, appUrl,
  sesion, iniciarSesion, cerrarSesion,
};
