// Genera el sitio estático en /public a partir de /src.
// Uso: node build.js
const fs = require('fs');
const path = require('path');

const RAIZ = __dirname;
const PUBLIC = path.join(RAIZ, 'public');
const MANIFIESTO = path.join(RAIZ, '.generado.json');

function construir() {
  // Recarga los módulos para que el servidor local pueda reconstruir sin reiniciarse
  for (const k of Object.keys(require.cache)) if (k.startsWith(path.join(RAIZ, 'src'))) delete require.cache[k];
  const { layout, sitio } = require('./src/plantillas');
  const { todas } = require('./src/paginas');

  // Borra lo generado la vez anterior (no toca imágenes, CSS ni JS)
  if (fs.existsSync(MANIFIESTO)) {
    for (const rel of JSON.parse(fs.readFileSync(MANIFIESTO, 'utf8'))) {
      const f = path.join(PUBLIC, rel);
      if (fs.existsSync(f)) fs.unlinkSync(f);
    }
  }

  const generados = [];
  const escribir = (rel, contenido) => {
    const f = path.join(PUBLIC, rel);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, contenido);
    generados.push(rel.replace(/\\/g, '/'));
  };

  const paginas = todas();
  for (const p of paginas) {
    const rel = p.archivo || path.join(p.ruta, 'index.html').replace(/^[\\/]/, '');
    escribir(rel, layout(p));
  }

  // Redirecciones de direcciones del sitio anterior (también están en .htaccess con 301)
  const redirecciones = { '/mas-info/': '/contacto/' };
  for (const [desde, hacia] of Object.entries(redirecciones)) {
    escribir(path.join(desde, 'index.html').replace(/^[\\/]/, ''), `<!DOCTYPE html>
<html lang="es-AR"><head><meta charset="utf-8"><title>Parque del Descanso</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${sitio.dominio}${hacia}">
<meta http-equiv="refresh" content="0; url=${hacia}"></head>
<body><p><a href="${hacia}">Continuar</a></p></body></html>
`);
  }

  const hoy = new Date().toISOString().slice(0, 10);
  const indexables = paginas.filter((p) => !p.noindex);
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexables.map((p) => `  <url><loc>${sitio.dominio}${p.ruta}</loc><lastmod>${hoy}</lastmod><priority>${p.ruta === '/' ? '1.0' : p.ruta.split('/').length > 3 ? '0.6' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`);

  escribir('robots.txt', `User-agent: *
Allow: /

Sitemap: ${sitio.dominio}/sitemap.xml
`);

  escribir('.htaccess', `# Parque del Descanso - generado por build.js
DirectoryIndex index.html
ErrorDocument 404 /404.html
Options -Indexes

<IfModule mod_rewrite.c>
RewriteEngine On

# Forzar https y quitar www. Activar cuando el certificado SSL esté instalado en el hosting.
# RewriteCond %{HTTPS} off [OR]
# RewriteCond %{HTTP_HOST} ^www\\. [NC]
# RewriteRule ^ ${sitio.dominio}%{REQUEST_URI} [L,R=301]

# Direcciones del sitio anterior
${Object.entries(redirecciones).map(([d, h]) => `RewriteRule ^${d.replace(/^\//, '').replace(/\/$/, '')}/?$ ${h} [L,R=301]`).join('\n')}
RewriteRule ^politica-privacidad/?$ /terminos-y-condiciones/ [L,R=301]
RewriteRule ^(wp-admin|wp-login\\.php|feed)(/.*)?$ / [L,R=301]
</IfModule>

<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript image/svg+xml application/xml text/plain
</IfModule>

<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType image/jpeg "access plus 1 year"
ExpiresByType image/png "access plus 1 year"
ExpiresByType text/css "access plus 1 year"
ExpiresByType application/javascript "access plus 1 year"
ExpiresByType text/html "access plus 0 seconds"
</IfModule>
`);

  fs.writeFileSync(MANIFIESTO, JSON.stringify(generados, null, 2));
  return generados.length;
}

if (require.main === module) {
  const t0 = Date.now();
  const n = construir();
  console.log(`Sitio generado: ${n} archivos en ${Date.now() - t0} ms`);
}

module.exports = { construir };
