/*
  Panel en GitHub Pages, sin servidor. Solo lo usa la copia del panel que arma vista-previa.js.
  Hace en el navegador lo mismo que panel/index.js en el servidor:
  - se ingresa con la contraseña del panel: abre la llave de GitHub guardada y cifrada en panel/candado.json
    (la arma npm run contrasena). Si no hay candado, cada persona ingresa con su propia clave de GitHub;
  - el contenido se lee del repositorio y cada guardado es un commit en la rama principal,
    que vuelve a publicar el sitio (GitHub Actions);
  - la vista previa y la revisión antes de guardar usan el generador del sitio (admin/generador.js).
  panel.js le hace los mismos pedidos que al servidor (/admin/api/...) y este archivo los responde.
*/
(function () {
  'use strict';
  var CFG = window.PANEL_CFG;
  var G = window.GeneradorPDD;
  if (!CFG || !G) return;

  var BASE = CFG.base;
  var REPO = '/repos/' + CFG.dueno + '/' + CFG.repo;
  var RUTA_CONTENIDO = 'src/contenido.json';
  var CLAVE = 'pdd-panel-clave';
  var NOMBRE_FOTO = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

  var medidas = {};        // archivo de public/img -> { w, h }
  var enRepo = null;       // archivos de public/img en el repositorio
  var locales = {};        // fotos subidas en esta sesión: archivo -> data URL
  var sinPublicar = {};    // fotos que están en el repositorio pero todavía no en el sitio publicado

  // ---------- utilidades ----------

  function falla(status, mensaje) { var e = new Error(mensaje); e.status = status; return e; }

  function bytes(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var u = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  var deBase64 = function (b64) { return new TextDecoder().decode(bytes(b64)); };
  var esJpg = function (b) { return b.length > 4 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff; };

  function medidasJpg(b) {
    var i = 2;
    while (i + 8 < b.length) {
      var marca = b[i + 1]; var largo = (b[i + 2] << 8) | b[i + 3];
      if (marca >= 0xc0 && marca <= 0xcf && [0xc4, 0xc8, 0xcc].indexOf(marca) < 0) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
      i += 2 + largo;
    }
    throw falla(400, 'No se pudo leer la foto.');
  }

  // Las mismas rutas que en la vista previa publicada (ver conBase en vista-previa.js)
  var raiz = /\/(?!\/)/.source;
  function conBase(texto) {
    return texto
      .replace(new RegExp('(\\s(?:href|src|action|data-lightbox)=")' + raiz, 'g'), '$1' + BASE)
      .replace(/(\ssrcset=")([^"]*)"/g, function (_, a, v) { return a + v.replace(new RegExp('(^|,\\s*)' + raiz, 'g'), '$1' + BASE) + '"'; })
      .replace(new RegExp('url\\(([\'"]?)' + raiz, 'g'), 'url($1' + BASE)
      .replace(new RegExp('(content="0; url=)' + raiz, 'g'), '$1' + BASE);
  }

  // ---------- clave de acceso ----------

  var MODO = 'pdd-panel-modo';
  function leerClave() { try { return sessionStorage.getItem(CLAVE) || localStorage.getItem(CLAVE) || ''; } catch (e) { return ''; } }
  function leerModo() { try { return sessionStorage.getItem(MODO) || localStorage.getItem(MODO) || ''; } catch (e) { return ''; } }
  function borrarClave() { try { [sessionStorage, localStorage].forEach(function (s) { s.removeItem(CLAVE); s.removeItem(MODO); }); } catch (e) { /* nada */ } }
  function ponerClave(c, recordar, modo) {
    borrarClave();
    try { var s = recordar ? localStorage : sessionStorage; s.setItem(CLAVE, c); s.setItem(MODO, modo); } catch (e) { /* nada */ }
  }

  // ---------- contraseña del panel ----------
  // panel/candado.json tiene la llave de GitHub cifrada con AES-256-GCM; la clave de cifrado sale
  // de la contraseña con PBKDF2-SHA256 (ver panel/contrasena.js, que lo arma igual).

  function deBase64url(s) {
    s = String(s || '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return bytes(s);
  }

  async function abrirCandado(contrasena) {
    var k = CFG.candado;
    if (!window.crypto || !crypto.subtle) throw falla(400, 'Este navegador no puede abrir el panel. Probá con Chrome, Edge, Firefox o Safari actualizados.');
    var base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(contrasena).normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
    var llave = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: deBase64url(k.sal), iterations: k.iteraciones, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var plano;
    try { plano = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deBase64url(k.iv) }, llave, deBase64url(k.cifrado)); } catch (e) { throw falla(400, 'La contraseña no es correcta.'); }
    return JSON.parse(new TextDecoder().decode(plano)).clave;
  }

  // ---------- GitHub ----------

  async function gh(ruta, opciones) {
    opciones = opciones || {};
    var clave = opciones.clave || leerClave();
    if (!clave) throw falla(401, 'Volvé a ingresar al panel.');
    var pedido = { method: opciones.method || 'GET', cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + clave } };
    if (opciones.body) { pedido.headers['Content-Type'] = 'application/json'; pedido.body = JSON.stringify(opciones.body); }
    var r;
    try { r = await fetch(CFG.api + ruta, pedido); } catch (e) { throw falla(503, 'No hay conexión con GitHub. Revisá internet y probá de nuevo.'); }
    var datos = await r.json().catch(function () { return {}; });
    if (r.status === 401) {
      if (!opciones.clave && leerModo() === 'contrasena') throw falla(401, 'Tu sesión venció. Volvé a ingresar con la contraseña: tus cambios sin guardar siguen acá.');
      throw falla(401, 'GitHub no aceptó la clave: puede que haya vencido o que no esté completa. Ingresá de nuevo.');
    }
    if (!r.ok) {
      if ((r.status === 403 || r.status === 404) && opciones.method && opciones.method !== 'GET') throw falla(403, 'Tu cuenta de GitHub no tiene permiso para guardar en el sitio.');
      throw falla(r.status === 409 || r.status === 422 ? r.status : 502, datos.message ? 'GitHub: ' + datos.message : 'GitHub respondió ' + r.status + '.');
    }
    if (opciones.encabezados) return { datos: datos, encabezados: r.headers };
    return datos;
  }

  var rutaApi = function (p) { return p.split('/').map(encodeURIComponent).join('/'); };

  async function leerContenido(ref) {
    var d = await gh(REPO + '/contents/' + rutaApi(RUTA_CONTENIDO) + '?ref=' + encodeURIComponent(ref || CFG.rama));
    var texto = d.content ? deBase64(d.content) : deBase64((await gh(REPO + '/git/blobs/' + d.sha)).content);
    return { contenido: JSON.parse(texto), version: d.sha };
  }

  // Un solo commit con todos los archivos. Si la rama avanzó en el medio, se reintenta una vez.
  async function commit(mensaje, archivos, intento) {
    var ref = await gh(REPO + '/git/ref/heads/' + rutaApi(CFG.rama));
    var ultimo = await gh(REPO + '/git/commits/' + ref.object.sha);
    var arbol = []; var blobs = {};
    for (var i = 0; i < archivos.length; i++) {
      var a = archivos[i];
      var blob = await gh(REPO + '/git/blobs', { method: 'POST', body: a.base64 ? { content: a.base64, encoding: 'base64' } : { content: a.texto, encoding: 'utf-8' } });
      blobs[a.ruta] = blob.sha;
      arbol.push({ path: a.ruta, mode: '100644', type: 'blob', sha: blob.sha });
    }
    var tree = await gh(REPO + '/git/trees', { method: 'POST', body: { base_tree: ultimo.tree.sha, tree: arbol } });
    var nuevo = await gh(REPO + '/git/commits', { method: 'POST', body: { message: mensaje, tree: tree.sha, parents: [ultimo.sha] } });
    try {
      // Sin "force": si alguien guardó mientras tanto, GitHub lo rechaza y no se pisa nada
      await gh(REPO + '/git/refs/heads/' + rutaApi(CFG.rama), { method: 'PATCH', body: { sha: nuevo.sha, force: false } });
    } catch (e) {
      if ((e.status === 409 || e.status === 422) && !intento) return commit(mensaje, archivos, true);
      throw e;
    }
    return { sha: nuevo.sha, blobs: blobs };
  }

  // ---------- fotos ----------

  var urlCruda = function (archivo) { return CFG.crudo + '/' + CFG.dueno + '/' + CFG.repo + '/' + encodeURIComponent(CFG.rama) + '/public/img/' + encodeURIComponent(archivo); };

  function medirImagen(url) {
    return new Promise(function (ok) {
      var img = new Image();
      img.onload = function () { ok({ w: img.naturalWidth, h: img.naturalHeight }); };
      img.onerror = function () { ok(null); };
      img.src = url;
    });
  }

  async function prepararFotos() {
    var lista = await gh(REPO + '/contents/public/img?ref=' + encodeURIComponent(CFG.rama));
    enRepo = new Set(lista.filter(function (x) { return x.type === 'file'; }).map(function (x) { return x.name; }));
    try {
      var r = await fetch(BASE + 'admin/medidas.json', { cache: 'no-store' });
      if (r.ok) Object.assign(medidas, await r.json());
    } catch (e) { /* se miden abajo */ }
    // Las que se subieron después de la última publicación todavía no están en el sitio: se toman del repositorio
    var faltan = [].concat.apply([], fotos().map(function (n) { return [n + '.jpg', n + '-800.jpg']; }))
      .filter(function (f) { return !medidas[f] && !locales[f]; });
    await Promise.all(faltan.map(async function (f) {
      var m = await medirImagen(urlCruda(f));
      if (m) { medidas[f] = m; sinPublicar[f] = true; }
    }));
  }

  function fotos() {
    if (!enRepo) return [];
    return Array.from(enRepo).filter(function (f) { return /\.jpg$/.test(f) && !/-800\.jpg$/.test(f) && enRepo.has(f.replace(/\.jpg$/, '-800.jpg')); })
      .map(function (f) { return f.replace(/\.jpg$/, ''); }).sort();
  }

  function urlArchivo(f) {
    if (locales[f]) return locales[f];
    if (sinPublicar[f]) return urlCruda(f);
    return BASE + 'img/' + encodeURIComponent(f);
  }

  function nombreLibre(base) {
    var n = String(base || 'foto').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'foto';
    n = n.replace(/-800$/, '') || 'foto';
    var final = n; var i = 2;
    while (enRepo.has(final + '.jpg') || enRepo.has(final + '-800.jpg')) final = n + '-' + i++;
    return final;
  }

  async function subirFoto(b) {
    var grande = bytes(b.grande); var chica = bytes(b.chica);
    if (!esJpg(grande) || !esJpg(chica)) throw falla(400, 'La foto tiene que ser JPG.');
    if (grande.length > 6 * 1024 * 1024 || chica.length > 2 * 1024 * 1024) throw falla(400, 'La foto es demasiado pesada.');
    if (!enRepo) await prepararFotos();
    var nombre = nombreLibre(b.nombre);
    if (!NOMBRE_FOTO.test(nombre)) throw falla(400, 'Nombre de foto inválido.');
    await commit('Panel: foto nueva "' + nombre + '"', [
      { ruta: 'public/img/' + nombre + '.jpg', base64: b.grande },
      { ruta: 'public/img/' + nombre + '-800.jpg', base64: b.chica },
    ]);
    medidas[nombre + '.jpg'] = medidasJpg(grande);
    medidas[nombre + '-800.jpg'] = medidasJpg(chica);
    locales[nombre + '.jpg'] = 'data:image/jpeg;base64,' + b.grande;
    locales[nombre + '-800.jpg'] = 'data:image/jpeg;base64,' + b.chica;
    enRepo.add(nombre + '.jpg'); enRepo.add(nombre + '-800.jpg');
    return { nombre: nombre, fotos: fotos(), aviso: 'Foto subida.' };
  }

  // ---------- páginas ----------

  function generar(contenido) { return G.cargar(JSON.parse(JSON.stringify(contenido)), medidas); }

  function vistaPrevia(contenido, ruta) {
    var g = generar(contenido); var paginas = g.todas();
    var p = paginas.find(function (x) { return x.ruta === ruta; }) || paginas.find(function (x) { return x.ruta === '/'; });
    var html = conBase(g.P.layout(p));
    // Fotos que todavía no están en el sitio publicado
    Object.keys(locales).concat(Object.keys(sinPublicar)).forEach(function (f) { html = html.split(BASE + 'img/' + f).join(urlArchivo(f)); });
    return { ruta: p.ruta, html: html };
  }

  function revisar(contenido) {
    try {
      var g = generar(contenido);
      g.todas().forEach(function (p) { g.P.layout(p); });
      return null;
    } catch (e) {
      var m = String(e.message || e);
      var foto = m.match(/no such file or directory, open '.*[\\/]img[\\/]([^']+)'/);
      if (foto) return 'Falta la foto "' + foto[1].replace(/(-800)?\.jpg$/, '') + '". Elegí otra o subila de nuevo.';
      return 'El sitio no se puede generar con estos cambios: ' + m;
    }
  }

  function rutas(contenido) {
    try {
      return generar(contenido).todas().filter(function (p) { return !p.noindex || p.ruta === '/'; }).map(function (p) { return { ruta: p.ruta, titulo: p.titulo }; });
    } catch (e) { return [{ ruta: '/', titulo: 'Inicio' }]; }
  }

  var esContenido = function (c) { return c && typeof c === 'object' && !Array.isArray(c) && c.sitio && c.productos && c.inicio; };

  // ---------- pedidos del panel ----------

  async function atender(ruta, params, b) {
    if (ruta === '/admin/api/estado') {
      var est = { github: false, local: false, clave: !CFG.candado, contrasena: !!CFG.candado, repo: CFG.dueno + '/' + CFG.repo, usuario: null, modo: null };
      if (!leerClave()) return est;
      var compartida = leerModo() === 'contrasena';
      try {
        if (compartida) {
          // La llave es una sola para todos: no se muestra de qué cuenta es
          await gh(REPO);
          est.usuario = { login: 'equipo', nombre: 'Equipo', avatar: '' };
        } else {
          var u = await gh('/user');
          est.usuario = { login: u.login, nombre: u.name || u.login, avatar: u.avatar_url || '' };
        }
        est.modo = 'github';
      } catch (e) {
        if (e.status !== 401) throw e;
        borrarClave();
        // Con la contraseña no se muestra error: si la llave cambió, alcanza con volver a ingresar
        if (!compartida) est.error = e.message;
      }
      return est;
    }

    if (ruta === '/admin/api/ingresar-contrasena') {
      if (!CFG.candado) throw falla(400, 'El panel no tiene contraseña configurada.');
      var contrasena = String((b && b.contrasena) || '');
      if (!contrasena) throw falla(400, 'Escribí la contraseña.');
      var llave = await abrirCandado(contrasena);
      try {
        await gh(REPO, { clave: llave });
      } catch (e) {
        if (e.status === 401) throw falla(403, 'El acceso del panel venció. Avisale a quien administra el sitio.');
        throw e;
      }
      ponerClave(llave, !!b.recordar, 'contrasena');
      return { ok: true };
    }

    if (ruta === '/admin/api/ingresar-clave') {
      var clave = String((b && b.clave) || '').trim();
      if (!/^[\w-]{20,255}$/.test(clave)) throw falla(400, 'La clave no parece válida. Copiala completa desde GitHub.');
      var r = await gh('/user', { clave: clave, encabezados: true });
      var alcances = r.encabezados.get('X-OAuth-Scopes');
      if (alcances !== null && !/(^|[\s,])(public_)?repo([\s,]|$)/.test(alcances)) throw falla(400, 'A la clave le falta el permiso «public_repo». Creala de nuevo con ese permiso marcado.');
      var repo = await gh(REPO, { clave: clave });
      if (!repo.permissions || !repo.permissions.push) throw falla(403, 'La cuenta @' + r.datos.login + ' no tiene permiso para editar el sitio. Hay que agregarla como colaboradora del repositorio ' + CFG.dueno + '/' + CFG.repo + '.');
      ponerClave(clave, !!b.recordar, 'clave');
      return { ok: true };
    }

    if (ruta === '/admin/api/salir') { borrarClave(); return { ok: true }; }

    if (!leerClave()) throw falla(401, 'Volvé a ingresar al panel.');

    if (ruta === '/admin/api/contenido') {
      var c = await leerContenido();
      await prepararFotos();
      return { contenido: c.contenido, version: c.version, fotos: fotos(), iconos: G.iconos, rutas: rutas(c.contenido) };
    }

    if (ruta === '/admin/api/version') {
      var id = String(params.get('id') || '');
      if (!/^[a-f0-9]{40}$/i.test(id)) throw falla(400, 'Versión inválida.');
      return { contenido: (await leerContenido(id)).contenido };
    }

    if (ruta === '/admin/api/historial') {
      var lista = await gh(REPO + '/commits?sha=' + encodeURIComponent(CFG.rama) + '&path=' + encodeURIComponent(RUTA_CONTENIDO) + '&per_page=30');
      return {
        modo: 'github',
        versiones: lista.map(function (x) {
          return { id: x.sha, corto: x.sha.slice(0, 7), mensaje: String((x.commit && x.commit.message) || '').split('\n')[0], autor: (x.author && x.author.login) || (x.commit && x.commit.author && x.commit.author.name) || 'GitHub', fecha: (x.commit && x.commit.author && x.commit.author.date) || '' };
        }),
      };
    }

    if (ruta === '/admin/api/vista') {
      if (!esContenido(b.contenido)) throw falla(400, 'Contenido inválido.');
      try { return vistaPrevia(b.contenido, String(b.ruta || '/')); } catch (e) { throw falla(422, revisar(b.contenido) || e.message); }
    }

    if (ruta === '/admin/api/foto') return subirFoto(b || {});

    if (ruta === '/admin/api/guardar') {
      if (!esContenido(b.contenido)) throw falla(400, 'Contenido inválido.');
      var vigente = (await leerContenido()).version;
      if (b.version && b.version !== vigente) throw falla(409, 'Alguien guardó cambios en el sitio mientras editabas. Copiá lo que necesites, descartá tus cambios y volvé a cargar para seguir desde la versión nueva.');
      var problema = revisar(b.contenido);
      if (problema) throw falla(422, problema);
      var secciones = (Array.isArray(b.secciones) ? b.secciones : []).map(String).filter(Boolean).slice(0, 20);
      var mensaje = b.restaurar ? ('Panel: restaurar la versión del ' + String(b.restaurar).slice(0, 40))
        : (secciones.length ? ('Panel: ' + secciones.join(', ')).slice(0, 120) : 'Panel: cambios en el contenido');
      var hecho = await commit(mensaje, [{ ruta: RUTA_CONTENIDO, texto: JSON.stringify(b.contenido, null, 2) + '\n' }]);
      return { ok: true, mensaje: mensaje, version: hecho.blobs[RUTA_CONTENIDO], commit: hecho.sha, modo: 'github' };
    }

    throw falla(404, 'No encontrado.');
  }

  async function pedir(ruta, cuerpo) {
    var partes = String(ruta).split('?');
    try {
      return { status: 200, datos: await atender(partes[0], new URLSearchParams(partes[1] || ''), cuerpo || {}) };
    } catch (e) {
      if (e.status === 401 && partes[0].indexOf('/admin/api/ingresar-') !== 0) borrarClave();
      if (!e.status) console.error('Panel:', e);
      return { status: e.status || 500, datos: { error: e.status ? e.message : 'Algo salió mal: ' + e.message } };
    }
  }

  window.PANEL_ESTATICO = {
    base: BASE,
    pedir: pedir,
    urlFoto: function (nombre) { return urlArchivo(nombre + '-800.jpg'); },
  };
})();
