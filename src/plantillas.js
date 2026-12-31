// Plantillas HTML del sitio. Cada función de página devuelve { ruta, titulo, descripcion, cuerpo, ... }
const fs = require('fs');
const path = require('path');
const D = require('./datos');
const { icono } = require('./iconos');

const { sitio } = D;
const VERSION = Date.now().toString(36);
const IMG_DIR = path.join(__dirname, '..', 'public', 'img');

// ---------- utilidades ----------

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// "Texto con *acento*" -> Texto con <em>acento</em>
const t = (s) => esc(s).replace(/\*(.+?)\*/g, '<em>$1</em>');
const plano = (s) => String(s).replace(/\*/g, '');

const wa = (texto) => `https://api.whatsapp.com/send?phone=${sitio.whatsapp}${texto ? '&text=' + encodeURIComponent(texto) : ''}`;
const mapsBusqueda = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const telHref = (tel) => { const d = tel.replace(/[^\d]/g, ''); return 'tel:' + (d.startsWith('0800') ? d : d.replace(/^0/, '+54')); };

// En el panel de GitHub Pages no hay archivos: las medidas llegan ya calculadas (vista-previa.js)
const medidasCache = Object.assign({}, global.__medidasPDD);
function medidas(archivo) {
  if (medidasCache[archivo]) return medidasCache[archivo];
  const b = fs.readFileSync(path.join(IMG_DIR, archivo));
  let r;
  if (b[0] === 0x89) r = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  else {
    let i = 2;
    while (i < b.length) {
      const marca = b[i + 1]; const largo = b.readUInt16BE(i + 2);
      if (marca >= 0xc0 && marca <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marca)) { r = { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) }; break; }
      i += 2 + largo;
    }
  }
  if (!r) throw new Error('No se pudo leer el tamaño de ' + archivo);
  return (medidasCache[archivo] = r);
}

function foto(nombre, alt, { sizes = '(max-width: 760px) 100vw, 50vw', clase = '', eager = false } = {}) {
  const g = medidas(`${nombre}.jpg`); const c = medidas(`${nombre}-800.jpg`);
  return `<img${clase ? ` class="${clase}"` : ''} src="/img/${nombre}-800.jpg" srcset="/img/${nombre}-800.jpg ${c.w}w, /img/${nombre}.jpg ${g.w}w" sizes="${sizes}" width="${g.w}" height="${g.h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
}

const chip = (texto, clase = '') => `<span class="chip${clase ? ' ' + clase : ''}"><span class="chip__punto" aria-hidden="true"></span>${esc(texto)}</span>`;

function boton(texto, href, { variante = 'oscuro', ico = null, externo = false, chico = false, clase = '', attrs = '' } = {}) {
  const ext = externo ? ' target="_blank" rel="noopener"' : '';
  return `<a class="boton boton--${variante}${chico ? ' boton--chico' : ''}${clase ? ' ' + clase : ''}" href="${esc(href)}"${ext}${attrs ? ' ' + attrs : ''}>${ico ? icono(ico) : ''}<span>${esc(texto)}</span></a>`;
}

const precioNumero = (v) => Number(String(v).replace(/[^\d]/g, ''));
function precioDesde(precios) {
  if (!precios || !precios.length) return '';
  const min = precios.reduce((a, p) => (precioNumero(p.valor) < precioNumero(a.valor) ? p : a));
  return (precios.length > 1 || min.desde ? 'desde ' : '') + min.valor;
}

// Precio de una categoría: el más bajo de sus productos ("desde" si no son todos iguales)
function precioGrupo(slugs) {
  const precios = slugs.flatMap((s) => (D.productos[s] && D.productos[s].precios) || []).filter((p) => precioNumero(p.valor));
  if (!precios.length) return '';
  const min = precios.reduce((a, p) => (precioNumero(p.valor) < precioNumero(a.valor) ? p : a));
  return (precios.some((p) => precioNumero(p.valor) !== precioNumero(min.valor)) || min.desde ? 'desde ' : '') + min.valor;
}

// Ficha genérica de cualquier producto/servicio por slug
function ficha(slug) {
  if (slug === 'cremacion') { const c = D.cremacion; return { ...c, ruta: c.ruta, precio: precioDesde(c.precios) }; }
  if (slug === 'parque-cinerario') { const p = D.parqueCinerario; return { ...p, slug, precio: precioGrupo(p.grupos.flatMap((g) => g.productos)) }; }
  if (slug === 'salas-velatorias') { const s = D.salasVelatorias; return { ...s, slug, precio: precioGrupo(s.productos) }; }
  const p = D.productos[slug];
  if (!p) throw new Error('Producto inexistente: ' + slug);
  return { ...p, slug, ruta: `/${p.padre}/${slug}/`, precio: precioDesde(p.precios) };
}

// ---------- layout ----------

function cabecera() {
  const linkMega = (slug) => { const f = ficha(slug); return `<li><a class="mega__link" href="${f.ruta}"><span class="mega__ico tono-${f.tono}">${icono(f.icono)}</span><span>${esc(f.nombreCorto || f.nombre)}</span></a></li>`; };
  const pc = D.parqueCinerario; const sv = D.salasVelatorias; const cr = ficha('cremacion');
  // Servicios (cremación y salas velatorias) separados de los productos (parque cinerario)
  const mega = `
  <div class="mega" id="mega-productos" data-mega hidden>
    <div class="mega__fila mega__fila--servicios">
      <div class="mega__bloque">
        <p class="mega__titulo mega__titulo--grupo">Servicios</p>
        <div class="mega__servicios">
          <a class="mega__destacado tono-${cr.tono}" href="${cr.ruta}">
            <span class="mega__ico mega__ico--grande">${icono(cr.icono)}</span>
            <span class="mega__destacado-nombre">Cremación</span>
            <span class="mega__destacado-texto">${esc(cr.resumen)}</span>
            <span class="mega__destacado-precio">Desde ${esc(D.cremacion.precios[0].valor)}</span>
          </a>
          <a class="mega__destacado tono-${sv.tono}" href="${sv.ruta}">
            <span class="mega__ico mega__ico--grande">${icono(sv.icono)}</span>
            <span class="mega__destacado-nombre">Salas velatorias</span>
            <span class="mega__destacado-texto">${esc(sv.resumen)} ${sv.productos.map((s) => esc(ficha(s).nombreCorto)).join(' y ')}.</span>
          </a>
        </div>
      </div>
      <a class="mega__contratar" href="/como-contratar/#servicios">
        <span><strong>¿Cómo contratar nuestros servicios?</strong><br>Te enseñamos cómo acceder a nuestros servicios</span>${icono('flecha')}
      </a>
    </div>
    <div class="mega__fila mega__fila--productos">
      <div class="mega__bloque">
        <p class="mega__titulo mega__titulo--grupo">Productos</p>
        <a class="mega__titulo mega__titulo--link" href="${pc.ruta}">Parque cinerario ${icono('flecha')}</a>
        <div class="mega__grupos">
          ${pc.grupos.map((g) => `<div class="mega__grupo mega__grupo--${g.id}"><p class="mega__subtitulo">${esc(g.nombre)}</p><ul class="mega__lista">${g.productos.map(linkMega).join('')}</ul></div>`).join('')}
        </div>
      </div>
      <div class="mega__lateral">
        <a class="mega__contratar mega__contratar--productos" href="/como-contratar/#productos">
          <span><strong>¿Cómo contratar nuestros productos?</strong><br>Te enseñamos cómo acceder a nuestros productos</span>${icono('flecha')}
        </a>
        <a class="mega__todo" href="/productos-y-servicios/">Ver todos los productos y servicios ${icono('flecha')}</a>
      </div>
    </div>
  </div>`;

  const movil = `
  <div class="menu-movil" id="menu-movil" data-menu hidden>
    <nav aria-label="Menú">
      <details class="menu-movil__grupo">
        <summary>Productos y Servicios ${icono('chevron')}</summary>
        <div class="menu-movil__sub">
          <p class="menu-movil__titulo">Servicios</p>
          <a href="/cremacion/">Cremación</a>
          <a href="/salas-velatorias/">Salas velatorias</a>
          ${sv.productos.map((s) => { const f = ficha(s); return `<a class="menu-movil__sublink" href="${f.ruta}">${esc(f.nombre)}</a>`; }).join('')}
          <p class="menu-movil__titulo">Productos: parque cinerario</p>
          <a href="/parque-cinerario/">Ver parque cinerario</a>
          ${pc.grupos.map((g) => g.productos.map((s) => { const f = ficha(s); return `<a class="menu-movil__sublink" href="${f.ruta}">${esc(f.nombre)}</a>`; }).join('')).join('')}
          <a href="/productos-y-servicios/">Ver todos los productos y servicios</a>
        </div>
      </details>
      <a class="menu-movil__link" href="/puntos-de-venta/">Puntos de venta</a>
      <a class="menu-movil__link" href="/contacto/">Contacto</a>
      <a class="menu-movil__link" href="/parque-virtual/">Parque virtual</a>
    </nav>
    <div class="menu-movil__acciones">
      ${boton('Autogestión empresas', sitio.autogestion, { variante: 'oscuro', ico: 'edificio', externo: true })}
      ${boton('Llamar ' + sitio.telefono.texto, sitio.telefono.href, { variante: 'borde', ico: 'telefono' })}
      ${boton('WhatsApp', wa(), { variante: 'wa', ico: 'whatsapp', externo: true })}
    </div>
  </div>`;

  return `
<header class="cabecera" data-cabecera>
  <div class="contenedor cabecera__contenedor">
    <div class="cabecera__barra">
      <a class="cabecera__logo" href="/" aria-label="Parque del Descanso, ir al inicio"><img src="/img/logo.png" alt="Parque del Descanso, crematorio y parque cinerario" width="951" height="270"></a>
      <nav class="nav" aria-label="Principal">
        <ul class="nav__lista">
          <li><button class="nav__link" type="button" aria-expanded="false" aria-controls="mega-productos" data-mega-boton>Productos y Servicios ${icono('chevron')}</button></li>
          <li><a class="nav__link" href="/puntos-de-venta/">Puntos de venta</a></li>
          <li><a class="nav__link" href="/contacto/">Contacto</a></li>
          <li><a class="nav__link" href="/parque-virtual/">Parque virtual</a></li>
        </ul>
      </nav>
      ${boton('Autogestión empresas', sitio.autogestion, { variante: 'oscuro', ico: 'edificio', externo: true, chico: true, clase: 'cabecera__autogestion' })}
      <button class="cabecera__menu" type="button" aria-expanded="false" aria-controls="menu-movil" aria-label="Abrir menú" data-menu-boton>${icono('menu', 'ico-abrir')}${icono('cerrar', 'ico-cerrar')}</button>
    </div>
    ${mega}
  </div>
  ${movil}
</header>`;
}

function pie() {
  const links = [
    ['Términos y condiciones', '/terminos-y-condiciones/'],
    ['Preguntas frecuentes', '/preguntas-frecuentes/'],
    ['Quiénes somos', '/quienes-somos/'],
    ['Contacto', '/contacto/'],
    ['Reclamos', '/reclamos/'],
    ['Instalaciones', '/instalaciones/'],
    ['Servicios', '/productos-y-servicios/'],
  ];
  return `
<footer class="pie">
  <div class="pie__marco">
    <div class="contenedor">
      <div class="pie__arriba">
        <div class="pie__marca">
          <img src="/img/logo-blanco.png" alt="Parque del Descanso" width="952" height="271" loading="lazy">
          <p class="pie__lema">Crematorio y parque cinerario</p>
          <p>Primero en el NOA, único en Tucumán.</p>
          <div class="pie__redes">
            <a href="${sitio.redes.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icono('facebook')}</a>
            <a href="${sitio.redes.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icono('instagram')}</a>
            <a href="${sitio.redes.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${icono('youtube')}</a>
          </div>
        </div>
        <nav class="pie__col" aria-label="Información">
          <h2 class="pie__titulo">Información</h2>
          <ul>${links.map(([n, h]) => `<li><a href="${h}">${n}</a></li>`).join('')}</ul>
        </nav>
        <div class="pie__col">
          <h2 class="pie__titulo">Contacto</h2>
          <ul class="pie__datos">
            <li><a href="${sitio.telefono.href}">${icono('telefono')}${esc(sitio.telefono.texto)}</a></li>
            <li><a href="${wa()}" target="_blank" rel="noopener">${icono('whatsapp')}WhatsApp</a></li>
            <li><a href="mailto:${sitio.email}">${icono('mail')}${esc(sitio.email)}</a></li>
            <li><a href="${sitio.mapaLink}" target="_blank" rel="noopener">${icono('pin')}${esc(sitio.direccion)}, ${esc(sitio.region)}</a></li>
            <li><span>${icono('reloj')}${esc(sitio.horario)}</span></li>
          </ul>
        </div>
      </div>
      <div class="pie__abajo">
        <p>© ${new Date().getFullYear()} Parque del Descanso. Todos los derechos reservados.</p>
        <p><a href="/terminos-y-condiciones/">Términos y condiciones</a> · <a href="/reclamos/">Reclamos</a></p>
      </div>
    </div>
  </div>
</footer>`;
}

function migasHtml(migas) {
  if (!migas || !migas.length) return '';
  return `<nav class="migas" aria-label="Estás en"><ol><li><a href="/">Inicio</a></li>${migas.map((m, i) => (i === migas.length - 1 ? `<li aria-current="page">${esc(m[0])}</li>` : `<li><a href="${m[1]}">${esc(m[0])}</a></li>`)).join('')}</ol></nav>`;
}

function jsonLdMigas(migas) {
  if (!migas || !migas.length) return null;
  const items = [['Inicio', '/'], ...migas];
  return {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: items.map((m, i) => ({ '@type': 'ListItem', position: i + 1, name: m[0], item: sitio.dominio + (m[1] || '') })),
  };
}

function layout(p) {
  const titulo = p.ruta === '/' ? `${sitio.nombre} | Crematorio y parque cinerario en Tucumán` : `${plano(p.titulo)} | ${sitio.nombre}`;
  const url = sitio.dominio + p.ruta;
  const og = sitio.dominio + `/img/${p.ogImg || 'parque-montanas'}.jpg`;
  const ld = [p.ruta === '/' ? jsonLdNegocio() : null, jsonLdMigas(p.migas), ...(p.jsonld || [])].filter(Boolean);
  return `<!DOCTYPE html>
<html lang="es-AR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(p.descripcion)}">
<link rel="canonical" href="${url}">
${p.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="es_AR">
<meta property="og:site_name" content="${sitio.nombre}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(p.descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f5f2ec">
<link rel="icon" type="image/png" sizes="64x64" href="/img/isotipo-64.png">
<link rel="apple-touch-icon" href="/img/isotipo-180.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Manrope:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/css/site.css?v=${VERSION}">
<script>document.documentElement.classList.add('js')</script>
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('\n')}
</head>
<body class="${p.claseBody || ''}">
<a class="saltar" href="#contenido">Saltar al contenido</a>
${cabecera()}
<main id="contenido">
${p.cuerpo}
</main>
${pie()}
<a class="wa-flotante" href="${wa(p.waTexto || 'Hola, quiero hacer una consulta.')}" target="_blank" rel="noopener" aria-label="Atención 24 horas por WhatsApp">${icono('whatsapp')}<span>Atención 24 h</span></a>
<script src="/js/site.js?v=${VERSION}" defer></script>
</body>
</html>
`;
}

function jsonLdNegocio() {
  return {
    '@context': 'https://schema.org', '@type': 'LocalBusiness', '@id': sitio.dominio + '/#negocio',
    name: sitio.nombre, description: sitio.descripcion, url: sitio.dominio + '/',
    logo: sitio.dominio + '/img/logo.png', image: sitio.dominio + '/img/parque-montanas.jpg',
    telephone: '+54 381 546-8227', email: sitio.email,
    address: { '@type': 'PostalAddress', streetAddress: 'Ruta Nacional 9 Km 1326', addressLocality: 'Tapia', addressRegion: 'Tucumán', addressCountry: 'AR' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '00:00', closes: '23:59' }],
    sameAs: Object.values(sitio.redes),
  };
}

// ---------- componentes ----------

function cabezaPagina({ migas, eyebrow, titulo, lead, acciones = '', img, imgAlt, extraFoto = '', clase = '' }) {
  return `
<section class="cabeza${img ? '' : ' cabeza--sin-foto'}${clase ? ' ' + clase : ''}">
  <div class="contenedor">
    ${migasHtml(migas)}
    <div class="cabeza__grid">
      <div class="cabeza__texto" data-revelar>
        ${eyebrow ? chip(eyebrow) : ''}
        <h1 class="titulo-xl">${t(titulo)}</h1>
        ${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
        ${acciones ? `<div class="acciones">${acciones}</div>` : ''}
      </div>
      ${img ? `<figure class="cabeza__foto" data-revelar>${foto(img, imgAlt || '', { sizes: '(max-width: 900px) 100vw, 46vw', eager: true })}${extraFoto}</figure>` : ''}
    </div>
  </div>
</section>`;
}

function seccionCabeza({ eyebrow, titulo, texto, link, id, centro = false, partir = false }) {
  const enlace = link ? `<a class="link-flecha" href="${esc(link[1])}"${link[2] ? ' target="_blank" rel="noopener"' : ''}>${esc(link[0])} ${icono('flecha')}</a>` : '';
  return `
<div class="seccion__cabeza${centro ? ' seccion__cabeza--centro' : ''}" data-revelar>
  <div>
    ${eyebrow ? chip(eyebrow) : ''}
    <h2 class="titulo-l${partir ? ' titulo-partido' : ''}"${id ? ` id="${id}"` : ''}>${t(titulo)}</h2>
  </div>
  ${texto || link ? `<div class="seccion__bajada">${texto ? `<p>${esc(texto)}</p>` : ''}${enlace}</div>` : ''}
</div>`;
}

// Botón grande con ícono (Home: categorías destacadas)
function tarjetaCategoria(slug) {
  const f = ficha(slug);
  return `
<a class="categoria tono-${f.tono}" href="${f.ruta}" data-revelar>
  <span class="categoria__ico">${icono(f.icono)}</span>
  <span class="categoria__etiqueta">${esc(f.categoria || '')}</span>
  <span class="categoria__nombre">${esc(f.nombre)}</span>
  <span class="categoria__texto">${esc(f.resumen)}</span>
  <span class="categoria__flecha" aria-hidden="true">${icono('flechaDiag')}</span>
</a>`;
}

// Tarjeta con foto (productos)
function tarjetaProducto(slug, { grande = false, texto = false, sizes = '(max-width: 760px) 100vw, 33vw' } = {}) {
  const f = ficha(slug);
  return `
<a class="producto${grande ? ' producto--grande' : ''}" href="${f.ruta}" data-revelar>
  <span class="producto__foto">${foto(f.img, '', { sizes })}</span>
  <span class="producto__velo" aria-hidden="true"></span>
  <span class="producto__ico tono-${f.tono}">${icono(f.icono)}</span>
  <span class="producto__info">
    <span class="producto__grupo">${esc(f.grupo || f.categoria || '')}</span>
    <span class="producto__nombre">${esc(f.nombre)}</span>
    ${grande || texto ? `<span class="producto__texto">${esc(f.resumen)}</span>` : ''}
    ${f.precio ? `<span class="producto__precio">Precio de referencia: <span class="sin-corte">${esc(f.precio)}</span></span>` : ''}
  </span>
  <span class="producto__flecha" aria-hidden="true">${icono('flechaDiag')}</span>
</a>`;
}

// Tarjeta clara con foto arriba (listados de parque y salas)
function tarjetaOpcion(slug) {
  const f = ficha(slug);
  return `
<article class="opcion" data-revelar>
  <a class="opcion__foto" href="${f.ruta}" tabindex="-1" aria-hidden="true">${foto(f.img, '', { sizes: '(max-width: 760px) 100vw, 30vw' })}<span class="opcion__ico tono-${f.tono}">${icono(f.icono)}</span></a>
  <div class="opcion__cuerpo">
    <p class="opcion__sector">${icono('pin')}${esc(f.sector || '')}</p>
    <h3 class="opcion__nombre"><a href="${f.ruta}">${esc(f.nombre)}</a></h3>
    <p class="opcion__texto">${esc(f.resumen)}</p>
    <div class="opcion__pie">
      <span class="opcion__precio"><small>Precio de referencia</small>${esc(f.precio)}</span>
      <a class="circulo" href="${f.ruta}" aria-label="Ver ${esc(f.nombre)}">${icono('flecha')}</a>
    </div>
  </div>
</article>`;
}

function cajaPrecio(precios, { titulo = 'Precio de referencia', waTexto, nombre, textoWa = 'Consultar por WhatsApp' }) {
  return `
<aside class="precio" aria-label="Precio de referencia" data-revelar>
  <p class="precio__titulo">${esc(titulo)}</p>
  <ul class="precio__lista">
    ${precios.map((p) => `<li><span>${esc(p.etiqueta)}</span><strong>${p.desde ? '<small>desde</small> ' : ''}${esc(p.valor)}</strong></li>`).join('')}
  </ul>
  <div class="precio__acciones">
    ${boton(textoWa, wa(waTexto), { variante: 'wa', ico: 'whatsapp', externo: true })}
    ${boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'borde', ico: 'pin' })}
  </div>
  <a class="precio__tel" href="${sitio.telefono.href}">${icono('telefono')}<span>Atención 24 h · <strong>${esc(sitio.telefono.texto)}</strong></span></a>
</aside>`;
}

function bandaContacto({ titulo = 'Te ayudamos con *las dudas que tengas*', texto = 'Te atendemos las 24 horas, los 365 días del año, por teléfono o WhatsApp. Para contratar, acercate a cualquiera de nuestros puntos de venta.', waTexto, conChip = true, angosta = false } = {}) {
  return `
<section class="seccion seccion--banda${angosta ? ' seccion--banda-angosta' : ''}">
  <div class="contenedor">
    <div class="banda" data-revelar>
      <div class="banda__texto">
        ${conChip ? chip('Atención 24 h', 'chip--oscuro') : ''}
        <h2 class="titulo-l">${t(titulo)}</h2>
        <p>${esc(texto)}</p>
      </div>
      <div class="banda__acciones">
        ${boton('Escribinos por WhatsApp', wa(waTexto), { variante: 'wa', ico: 'whatsapp', externo: true })}
        ${boton('Llamar al ' + sitio.telefono.texto, sitio.telefono.href, { variante: 'claro', ico: 'telefono' })}
        ${boton('Ver puntos de venta', '/puntos-de-venta/', { variante: 'contorno-claro', ico: 'pin' })}
      </div>
    </div>
  </div>
</section>`;
}

const logoGoogle = '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

const parrafos = (arr) => arr.map((x) => (typeof x === 'string' ? `<p>${esc(x)}</p>` : `<ul class="lista-puntos">${x.lista.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>`)).join('');

function formulario({ tipo, titulo, campos, boton: textoBoton = 'Enviar' }) {
  return `
<form class="formulario" action="/enviar.php" method="post" data-formulario novalidate>
  <input type="hidden" name="tipo" value="${tipo}">
  <div class="formulario__trampa" aria-hidden="true"><label>No completar <input type="text" name="sitio_web" tabindex="-1" autocomplete="off"></label></div>
  ${titulo ? `<h2 class="formulario__titulo">${t(titulo)}</h2>` : ''}
  ${campos.map((c) => `
  <div class="campo${c.ancho ? ' campo--ancho' : ''}">
    <label for="${tipo}-${c.nombre}">${esc(c.etiqueta)}${c.requerido ? ' <span class="campo__req" aria-hidden="true">*</span>' : ''}</label>
    ${c.tipo === 'textarea'
      ? `<textarea id="${tipo}-${c.nombre}" name="${c.nombre}" rows="5"${c.requerido ? ' required' : ''} maxlength="4000"></textarea>`
      : c.tipo === 'select'
        ? `<select id="${tipo}-${c.nombre}" name="${c.nombre}"${c.requerido ? ' required' : ''}><option value="">Elegí una opción</option>${c.opciones.map((o) => `<option>${esc(o)}</option>`).join('')}</select>`
        : `<input id="${tipo}-${c.nombre}" name="${c.nombre}" type="${c.tipo || 'text'}"${c.autocomplete ? ` autocomplete="${c.autocomplete}"` : ''}${c.requerido ? ' required' : ''} maxlength="160">`}
    <p class="campo__error" data-error></p>
  </div>`).join('')}
  <p class="formulario__nota">Los campos con <span class="campo__req">*</span> son obligatorios.</p>
  <button class="boton boton--oscuro" type="submit">${icono('mensaje')}<span>${esc(textoBoton)}</span></button>
  <div class="formulario__estado" data-estado role="status" aria-live="polite"></div>
</form>`;
}

module.exports = {
  medidas, D, sitio, esc, t, plano, wa, mapsBusqueda, telHref, foto, chip, boton, icono, ficha, precioDesde,
  layout, cabezaPagina, seccionCabeza, tarjetaCategoria, tarjetaProducto, tarjetaOpcion, cajaPrecio, bandaContacto, parrafos, formulario, logoGoogle,
};
