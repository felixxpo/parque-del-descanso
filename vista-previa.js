// Arma la vista previa para GitHub Pages (https://<usuario>.github.io/<repositorio>/) a partir de public/.
// El sitio usa rutas desde la raíz (/css/site.css). En Pages vive dentro de /<repositorio>/,
// así que se les agrega ese prefijo. Además, cada página lleva noindex para que los buscadores
// no indexen la vista previa. El sitio real se sigue subiendo desde public/: este script no lo toca.
// También arma el panel de modificaciones en /admin/, en la versión que funciona sin servidor:
// se ingresa con la contraseña del panel (panel/candado.json, ver npm run contrasena) o, si no hay,
// con una clave de GitHub propia. Cada guardado es un commit en el repositorio.
// Uso: node build.js && node vista-previa.js   (BASE=otro-nombre para cambiar el prefijo)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ORIGEN = path.join(__dirname, 'public');
const DESTINO = path.join(__dirname, '_vista-previa');
const [dueno, repo] = (process.env.GITHUB_REPOSITORY || 'felixxpo/parque-del-descanso').split('/');
const RAMA = process.env.GITHUB_REF_NAME || 'main';
const BASE = ('/' + (process.env.BASE || repo) + '/').replace(/\/+/g, '/');

// En Pages no hay PHP ni .htaccess, y el sitemap y robots apuntan al dominio real
const NO_COPIAR = new Set(['.htaccess', 'enviar.php', 'sitemap.xml', 'robots.txt']);

const raiz = /\/(?!\/)/.source; // "/" que no sea el comienzo de "//dominio"
const conBase = (texto) => texto
  .replace(new RegExp(`(\\s(?:href|src|action|data-lightbox)=")${raiz}`, 'g'), `$1${BASE}`)
  .replace(/(\ssrcset=")([^"]*)"/g, (_, a, v) => a + v.replace(new RegExp(`(^|,\\s*)${raiz}`, 'g'), `$1${BASE}`) + '"')
  .replace(new RegExp(`url\\((['"]?)${raiz}`, 'g'), `url($1${BASE}`)
  .replace(new RegExp(`(content="0; url=)${raiz}`, 'g'), `$1${BASE}`);

const sinIndexar = (html) => /<meta name="robots"[^>]*>/.test(html)
  ? html.replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex, nofollow">')
  : html.replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">');

function copiar(desde, hacia) {
  fs.mkdirSync(hacia, { recursive: true });
  for (const e of fs.readdirSync(desde, { withFileTypes: true })) {
    if (NO_COPIAR.has(e.name)) continue;
    const a = path.join(desde, e.name);
    const b = path.join(hacia, e.name);
    if (e.isDirectory()) copiar(a, b);
    else if (e.name.endsWith('.html')) fs.writeFileSync(b, sinIndexar(conBase(fs.readFileSync(a, 'utf8'))));
    else if (e.name.endsWith('.css')) fs.writeFileSync(b, conBase(fs.readFileSync(a, 'utf8')));
    else fs.copyFileSync(a, b);
  }
}

// ---------- panel de modificaciones sin servidor ----------

// La llave de GitHub del panel, cifrada con la contraseña (la arma panel/contrasena.js)
function leerCandado() {
  const archivo = path.join(__dirname, 'panel', 'candado.json');
  if (!fs.existsSync(archivo)) return null;
  const k = JSON.parse(fs.readFileSync(archivo, 'utf8'));
  const b64 = /^[A-Za-z0-9_-]+$/;
  if (k.version !== 1 || !Number.isInteger(k.iteraciones) || k.iteraciones < 100000 || ![k.sal, k.iv, k.cifrado].every((x) => b64.test(x || ''))) {
    throw new Error('panel/candado.json no es válido: volvé a armarlo con npm run contrasena');
  }
  return { version: 1, iteraciones: k.iteraciones, sal: k.sal, iv: k.iv, cifrado: k.cifrado };
}

function armarPanel() {
  const PANEL = path.join(__dirname, 'panel', 'public');
  const SRC = path.join(__dirname, 'src');
  const hacia = path.join(DESTINO, 'admin');
  fs.mkdirSync(hacia, { recursive: true });
  const escribir = (nombre, texto) => { fs.writeFileSync(path.join(hacia, nombre), texto); return crypto.createHash('sha1').update(texto).digest('hex').slice(0, 10); };

  // Medidas de las fotos publicadas (las plantillas las necesitan y en el navegador no hay archivos)
  const { medidas } = require('./src/plantillas');
  const tabla = {};
  for (const f of fs.readdirSync(path.join(ORIGEN, 'img'))) if (/\.(jpe?g|png)$/i.test(f)) tabla[f] = medidas(f);
  escribir('medidas.json', JSON.stringify(tabla));

  // Íconos que se pueden elegir
  const { icono } = require('./src/iconos');
  const nombres = [...fs.readFileSync(path.join(SRC, 'iconos.js'), 'utf8').matchAll(/^\s+([a-zA-Z]+): '/gm)].map((m) => m[1]);
  const iconos = Object.fromEntries(nombres.map((n) => [n, icono(n)]));

  // El generador del sitio (src/) empaquetado para el navegador, para la vista previa y la revisión
  const modulos = ['datos', 'iconos', 'plantillas', 'paginas'].map((n) =>
    `  './${n}': function (module, exports, require, global, __dirname) {\n${fs.readFileSync(path.join(SRC, n + '.js'), 'utf8')}\n  }`);
  const vGen = escribir('generador.js', `// Generado por vista-previa.js a partir de src/. No editar.
window.GeneradorPDD = (function () {
  var fuentes = {
${modulos.join(',\n')}
  };
  var iconos = ${JSON.stringify(iconos)};
  var fs = { readFileSync: function (f) { var e = new Error("ENOENT: no such file or directory, open '" + f + "'"); e.code = 'ENOENT'; throw e; } };
  var path = { join: function () { return [].slice.call(arguments).join('/'); } };
  // Carga los módulos de nuevo con el contenido y las medidas dados
  function cargar(contenido, medidas) {
    var cache = {};
    var global = { __contenidoPDD: contenido, __medidasPDD: medidas };
    function requerir(n) {
      if (n === 'fs') return fs;
      if (n === 'path') return path;
      var k = n.replace(/\\.js$/, '');
      if (cache[k]) return cache[k].exports;
      var m = cache[k] = { exports: {} };
      fuentes[k](m, m.exports, requerir, global, 'src');
      return m.exports;
    }
    return { P: requerir('./plantillas'), todas: requerir('./paginas').todas };
  }
  return { cargar: cargar, iconos: iconos };
})();
`);

  const vCss = escribir('panel.css', conBase(fs.readFileSync(path.join(PANEL, 'panel.css'), 'utf8')));
  const v = {};
  for (const n of ['esquema', 'estatico', 'panel']) v[n] = escribir(n + '.js', fs.readFileSync(path.join(PANEL, n + '.js'), 'utf8'));

  const cfg = {
    dueno, repo, rama: RAMA, base: BASE,
    api: process.env.PANEL_API || 'https://api.github.com',
    crudo: process.env.PANEL_CRUDO || 'https://raw.githubusercontent.com',
  };
  const candado = leerCandado();
  if (candado) cfg.candado = candado;
  let html = fs.readFileSync(path.join(PANEL, 'index.html'), 'utf8')
    .replace('href="/admin/panel.css"', `href="/admin/panel.css?v=${vCss}"`)
    .replace('<script src="/admin/esquema.js"></script>', `<script>window.PANEL_CFG = ${JSON.stringify(cfg)};</script>
<script src="/admin/generador.js?v=${vGen}"></script>
<script src="/admin/estatico.js?v=${v.estatico}"></script>
<script src="/admin/esquema.js?v=${v.esquema}"></script>`)
    .replace('<script src="/admin/panel.js"></script>', `<script src="/admin/panel.js?v=${v.panel}"></script>`);
  if (!html.includes('PANEL_CFG') || !html.includes('panel.js?v=')) throw new Error('No se pudo preparar admin/index.html');
  escribir('index.html', sinIndexar(conBase(html)));
}

fs.rmSync(DESTINO, { recursive: true, force: true });
copiar(ORIGEN, DESTINO);
armarPanel();
console.log(`Vista previa lista en _vista-previa/ con prefijo ${BASE} (panel en ${BASE}admin/)`);
