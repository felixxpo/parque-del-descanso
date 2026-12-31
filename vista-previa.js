// Arma la vista previa para GitHub Pages (https://<usuario>.github.io/<repositorio>/) a partir de public/.
// El sitio usa rutas desde la raíz (/css/site.css). En Pages vive dentro de /<repositorio>/,
// así que se les agrega ese prefijo. Además, cada página lleva noindex para que los buscadores
// no indexen la vista previa. El sitio real se sigue subiendo desde public/: este script no lo toca.
// Uso: node build.js && node vista-previa.js   (BASE=otro-nombre para cambiar el prefijo)
const fs = require('fs');
const path = require('path');

const ORIGEN = path.join(__dirname, 'public');
const DESTINO = path.join(__dirname, '_vista-previa');
const repo = (process.env.GITHUB_REPOSITORY || '').split('/')[1] || 'parque-del-descanso';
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

fs.rmSync(DESTINO, { recursive: true, force: true });
copiar(ORIGEN, DESTINO);
console.log(`Vista previa lista en _vista-previa/ con prefijo ${BASE}`);
