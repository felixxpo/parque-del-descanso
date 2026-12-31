#!/usr/bin/env node
// Arma (o cambia) la contraseña del panel de GitHub Pages.
// Pide una llave de GitHub nueva (fine-grained, solo para este repositorio, con permiso de escritura
// en "Contents") y la contraseña que van a usar todos. Guarda la llave cifrada con esa contraseña en
// panel/candado.json, que después se publica con commit y push. Ni la llave ni la contraseña quedan
// guardadas en ningún otro lado ni se muestran en pantalla.
// Uso: npm run contrasena
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const ARCHIVO = path.join(__dirname, 'candado.json');
const REPO = process.env.PANEL_REPO || 'felixxpo/parque-del-descanso';
const API = process.env.PANEL_API || 'https://api.github.com';
const ITERACIONES = 600000;
const MINIMO = 10;
const LINK = `https://github.com/settings/personal-access-tokens/new?name=${encodeURIComponent('Panel Parque del Descanso')}`
  + `&description=${encodeURIComponent('Llave del panel de modificaciones (GitHub Pages)')}`
  + `&target_name=${REPO.split('/')[0]}&expires_in=366&contents=write`;

const b64url = (buf) => buf.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const salir = (mensaje) => { console.error('\n' + mensaje + '\n'); process.exit(1); };

// Lectura sin mostrar lo que se escribe (muestra un * por letra)
let lineasEntrada = null;
async function oculto(pregunta) {
  process.stdout.write(pregunta);
  const stdin = process.stdin;
  if (!stdin.isTTY) {
    // Sin terminal (pruebas): una respuesta por línea
    if (!lineasEntrada) {
      const partes = [];
      for await (const p of stdin) partes.push(p);
      lineasEntrada = Buffer.concat(partes).toString('utf8').split(/\r?\n/);
    }
    process.stdout.write('\n');
    return lineasEntrada.shift() || '';
  }
  return new Promise((ok) => {
    let valor = '';
    stdin.setRawMode(true); stdin.setEncoding('utf8'); stdin.resume();
    const alLeer = (texto) => {
      // Saca las marcas que agregan algunas terminales al pegar
      for (const ch of texto.replace(/\x1b\[[0-9;]*[~A-Za-z]/g, '')) {
        if (ch === '\r' || ch === '\n') { fin(); return; }
        if (ch === '\u0003') { stdin.setRawMode(false); process.stdout.write('\n'); process.exit(130); }
        if (ch === '\u007f' || ch === '\b') { if (valor) { valor = valor.slice(0, -1); process.stdout.write('\b \b'); } continue; }
        if (ch < ' ') continue;
        valor += ch; process.stdout.write('*');
      }
    };
    const fin = () => { stdin.removeListener('data', alLeer); stdin.setRawMode(false); stdin.pause(); process.stdout.write('\n'); ok(valor); };
    stdin.on('data', alLeer);
  });
}

async function gh(llave, ruta, opciones = {}) {
  let r;
  try {
    r = await fetch(API + ruta, {
      method: opciones.method || 'GET',
      headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + llave, 'Content-Type': 'application/json' },
      body: opciones.body ? JSON.stringify(opciones.body) : undefined,
    });
  } catch (e) { salir('No hay conexión con GitHub. Revisá internet y probá de nuevo.'); }
  return { status: r.status, datos: await r.json().catch(() => ({})) };
}

function cifrar(llave, contrasena) {
  const sal = crypto.randomBytes(16);
  const iv = crypto.randomBytes(12);
  const clave = crypto.pbkdf2Sync(Buffer.from(contrasena.normalize('NFC'), 'utf8'), sal, ITERACIONES, 32, 'sha256');
  const c = crypto.createCipheriv('aes-256-gcm', clave, iv);
  const cifrado = Buffer.concat([c.update(JSON.stringify({ clave: llave }), 'utf8'), c.final(), c.getAuthTag()]);
  return { version: 1, kdf: 'PBKDF2-SHA256', iteraciones: ITERACIONES, sal: b64url(sal), iv: b64url(iv), cifrado: b64url(cifrado), creado: new Date().toISOString().slice(0, 10) };
}

function abrir(k, contrasena) {
  const deB = (s) => Buffer.from(s.replace(/-/g, '+').replace(/_/g, '/'), 'base64');
  const clave = crypto.pbkdf2Sync(Buffer.from(contrasena.normalize('NFC'), 'utf8'), deB(k.sal), k.iteraciones, 32, 'sha256');
  const todo = deB(k.cifrado);
  const d = crypto.createDecipheriv('aes-256-gcm', clave, deB(k.iv));
  d.setAuthTag(todo.subarray(todo.length - 16));
  return JSON.parse(Buffer.concat([d.update(todo.subarray(0, todo.length - 16)), d.final()]).toString('utf8')).clave;
}

(async () => {
  console.log(`
Contraseña del panel de Parque del Descanso
-------------------------------------------
1. Creá una llave nueva en GitHub con este link:
   ${LINK}
   En «Repository access» elegí «Only select repositories» y marcá ${REPO}.
   En «Permissions», «Contents» tiene que quedar en «Read and write».
   Tocá «Generate token» y copiala.
2. Pegala acá abajo. No se ve al escribir.
`);
  const llave = (await oculto('Llave de GitHub: ')).trim();
  if (/^gh[pousr]_/.test(llave)) salir('Esa es una clave clásica: sirve para todos tus repositorios. Creá una nueva con el link de arriba, que sirve solo para este.');
  if (!/^github_pat_[A-Za-z0-9_]{20,}$/.test(llave)) salir('Eso no parece una llave de GitHub. Tiene que empezar con github_pat_. Copiala completa.');

  process.stdout.write('Revisando la llave con GitHub… ');
  const repo = await gh(llave, `/repos/${REPO}`);
  if (repo.status === 401) salir('GitHub no aceptó la llave. Revisá que esté completa.');
  if (repo.status !== 200) salir(`La llave no tiene acceso a ${REPO}. En «Repository access» tiene que estar ese repositorio.`);
  // Prueba de escritura que no cambia el sitio: crea un dato suelto que GitHub descarta solo
  const prueba = await gh(llave, `/repos/${REPO}/git/blobs`, { method: 'POST', body: { content: 'prueba de la llave del panel', encoding: 'utf-8' } });
  if (prueba.status !== 201) salir(`La llave no puede guardar en ${REPO}. Revisá que en «Repository access» esté ese repositorio y que «Contents» esté en «Read and write».`);
  console.log('bien.\n');

  console.log(`3. Elegí la contraseña del panel: la van a usar todos los que editen el sitio.
   Mínimo ${MINIMO} caracteres. Conviene una frase de varias palabras: es lo único que protege el sitio.
`);
  const contrasena = await oculto('Contraseña: ');
  if (contrasena.length < MINIMO) salir(`La contraseña tiene que tener al menos ${MINIMO} caracteres.`);
  const repetida = await oculto('Repetila: ');
  if (repetida !== contrasena) salir('Las dos contraseñas no coinciden. Volvé a empezar.');

  const candado = cifrar(llave, contrasena);
  if (abrir(candado, contrasena) !== llave) salir('No se pudo armar el candado. Probá de nuevo.');
  fs.writeFileSync(ARCHIVO, JSON.stringify(candado, null, 2) + '\n');
  console.log(`
Listo: quedó armado panel/candado.json.
Falta publicarlo (commit y push a main). Hasta entonces el panel publicado no cambia.
Si cambiás la contraseña para sacarle el acceso a alguien, borrá también la llave vieja en
https://github.com/settings/personal-access-tokens: la contraseña vieja sigue abriendo las versiones anteriores del archivo.
`);
})();
