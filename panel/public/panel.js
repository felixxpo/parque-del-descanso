/* Panel de modificaciones · Parque del Descanso
   Los cambios quedan como borrador en este navegador hasta tocar "Guardar y publicar". */
(function () {
  'use strict';

  var E = window.ESQUEMA;
  var $ = function (s, r) { return (r || document).querySelector(s); };

  var estado = {
    usuario: null, modo: null,
    original: null, borrador: null, version: null,
    fotos: [], iconos: {}, rutas: [], fotosNuevas: [],
    secciones: [], seccion: null, abiertos: {}, restaurando: null,
    vista: { abierta: false, ruta: '/', ancla: '', tamano: 'compu', contenidoFijo: null, titulo: '' },
  };

  // ---------- utilidades ----------

  var clonar = function (v) { return v === undefined ? undefined : JSON.parse(JSON.stringify(v)); };
  var igual = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var partes = function (ruta) { return typeof ruta === 'string' ? ruta.split('.') : ruta; };

  function leer(obj, ruta) {
    return partes(ruta).reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function escribir(obj, ruta, valor) {
    var p = partes(ruta); var o = obj;
    for (var i = 0; i < p.length - 1; i++) o = o[p[i]];
    o[p[p.length - 1]] = valor;
  }

  function h(tag, props) {
    var el = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
      else el.setAttribute(k, v === true ? '' : v);
    });
    for (var i = 2; i < arguments.length; i++) agregar(el, arguments[i]);
    return el;
  }
  function agregar(el, hijo) {
    if (hijo == null || hijo === false) return;
    if (Array.isArray(hijo)) { hijo.forEach(function (x) { agregar(el, x); }); return; }
    el.append(hijo instanceof Node ? hijo : String(hijo));
  }

  var ICO = {
    arriba: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 15 6-6 6 6"/></svg>',
    abajo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
    borrar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 7h14M10 11v6M14 11v6M6.5 7l1 12.5h9L17.5 7M9.5 7V4.5h5V7"/></svg>',
  };

  function humanizar(k) {
    var s = String(k).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[-_]/g, ' ').toLowerCase();
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function fecha(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  var tiempoToast;
  function avisar(texto, error) {
    var t = $('#toast');
    t.textContent = texto;
    t.classList.toggle('error', !!error);
    t.hidden = false;
    clearTimeout(tiempoToast);
    tiempoToast = setTimeout(function () { t.hidden = true; }, error ? 7000 : 5000);
  }

  // Diálogo: devuelve el valor del botón elegido ('' si se cierra)
  function preguntar(titulo, cuerpo, botones, ancho) {
    return new Promise(function (resolver) {
      var d = $('#dialogo');
      d.classList.toggle('dialogo--ancho', !!ancho);
      $('#dialogo-titulo').textContent = titulo;
      var c = $('#dialogo-cuerpo');
      c.replaceChildren();
      if (typeof cuerpo === 'string') c.innerHTML = cuerpo; else agregar(c, cuerpo);
      $('#dialogo-acciones').replaceChildren.apply($('#dialogo-acciones'), botones.map(function (b) {
        return h('button', { class: 'btn ' + (b.clase || 'btn--borde'), value: b.v || '', type: 'submit' }, b.t);
      }));
      d.returnValue = '';
      d.onclose = function () { resolver(d.returnValue); };
      d.showModal();
    });
  }

  // ---------- servidor ----------

  // En GitHub Pages no hay servidor: los pedidos los responde estatico.js en el navegador
  var ESTATICO = window.PANEL_ESTATICO || null;
  var BASE = ESTATICO ? ESTATICO.base : '/';
  var urlFoto = function (n) { return ESTATICO ? ESTATICO.urlFoto(n) : '/img/' + encodeURIComponent(n) + '-800.jpg'; };

  async function pedir(ruta, opciones) {
    opciones = opciones || {};
    var r; var datos;
    if (ESTATICO) {
      var x = await ESTATICO.pedir(ruta, opciones.body);
      r = { status: x.status, ok: x.status < 400 }; datos = x.datos;
    } else {
      var o = { method: opciones.method || 'GET', credentials: 'same-origin', headers: {} };
      if (opciones.body !== undefined) {
        o.method = 'POST';
        o.headers['Content-Type'] = 'application/json';
        o.headers['X-Panel'] = '1';
        o.body = JSON.stringify(opciones.body);
      }
      r = await fetch(ruta, o);
      datos = await r.json().catch(function () { return {}; });
    }
    if (r.status === 401 && ruta !== '/admin/api/estado' && ruta.indexOf('/admin/api/ingresar-') !== 0) {
      guardarLocalYa();
      mostrarIngreso(datos.error || 'Tu sesión venció. Volvé a ingresar: tus cambios sin guardar siguen acá.');
    }
    if (!r.ok) { var e = new Error(datos.error || 'Algo salió mal. Probá de nuevo.'); e.status = r.status; throw e; }
    return datos;
  }

  // ---------- borrador en el navegador ----------

  var CLAVE = 'pdd-panel-borrador';
  var tiempoLocal;
  function guardarLocal() { clearTimeout(tiempoLocal); tiempoLocal = setTimeout(guardarLocalYa, 300); }
  function guardarLocalYa() {
    clearTimeout(tiempoLocal);
    if (!estado.borrador) return;
    try {
      if (!hayCambios() && !estado.fotosNuevas.length) { localStorage.removeItem(CLAVE); return; }
      localStorage.setItem(CLAVE, JSON.stringify({ version: estado.version, base: estado.original, borrador: estado.borrador, fotosNuevas: estado.fotosNuevas, restaurando: estado.restaurando }));
    } catch (e) { /* sin espacio: el borrador sigue en la página */ }
  }

  function recuperarBorrador() {
    var g;
    try { g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch (e) { g = null; }
    if (!g || !g.borrador) return;
    estado.fotosNuevas = Array.isArray(g.fotosNuevas) ? g.fotosNuevas : [];
    if (g.version === estado.version) {
      estado.borrador = g.borrador;
      estado.restaurando = g.restaurando || null;
      if (hayCambios()) avisar('Recuperamos tus cambios sin guardar.');
      return;
    }
    // Mientras tanto se guardó otra versión: se recuperan solo las secciones que habías cambiado
    var n = 0;
    estado.secciones.forEach(function (s) {
      s.campos.forEach(function (p) {
        if (!igual(leer(g.base, p), leer(g.borrador, p)) && leer(g.borrador, p) !== undefined) { escribir(estado.borrador, p, clonar(leer(g.borrador, p))); n++; }
      });
    });
    if (n) avisar('Recuperamos tus cambios sin guardar. Mientras tanto se guardó otra versión del sitio: revisalos antes de publicar.');
    guardarLocalYa();
  }

  // ---------- secciones ----------

  function armarSecciones() {
    var D = estado.original; var lista = [];
    E.grupos.forEach(function (g) {
      g.secciones.forEach(function (s) {
        lista.push(Object.assign({ grupo: g.titulo }, s));
        if (s.id === 'salas') {
          D.salasVelatorias.productos.forEach(function (slug) { lista.push(seccionProducto(slug, g.titulo)); });
        }
        if (s.id === 'parque') {
          D.parqueCinerario.grupos.forEach(function (gr) {
            gr.productos.forEach(function (slug, i) { lista.push(Object.assign(seccionProducto(slug, g.titulo), i === 0 ? { sub: gr.nombre } : {})); });
          });
        }
      });
    });
    estado.secciones = lista;
  }

  function seccionProducto(slug, grupo) {
    var p = estado.original.productos[slug];
    return { id: 'p-' + slug, titulo: p.nombre, ruta: '/' + p.padre + '/' + slug + '/', campos: ['productos.' + slug], grupo: grupo, hijo: true, ayuda: 'Página de ' + p.nombre + '.' };
  }

  var cambiada = function (s) { return s.campos.some(function (p) { return !igual(leer(estado.original, p), leer(estado.borrador, p)); }); };
  var seccionesCambiadas = function () { return estado.secciones.filter(cambiada); };
  var hayCambios = function () { return !igual(estado.original, estado.borrador); };

  function pintarLateral() {
    var nav = $('#lateral'); nav.replaceChildren();
    var grupo = null; var caja;
    estado.secciones.forEach(function (s) {
      if (s.grupo !== grupo) {
        grupo = s.grupo;
        caja = h('div', { class: 'lateral__grupo' }, h('div', { class: 'lateral__titulo' }, grupo));
        nav.append(caja);
      }
      if (s.sub) caja.append(h('div', { class: 'lateral__sub' }, s.sub));
      caja.append(enlaceSeccion(s.id, s.titulo, s.hijo, cambiada(s)));
    });
    nav.append(h('div', { class: 'lateral__grupo lateral__pie' }, enlaceSeccion('historial', 'Historial de versiones', false, false)));
  }

  function enlaceSeccion(id, titulo, hijo, marca) {
    return h('a', {
      href: '#/' + id, class: hijo ? 'es-hijo' : null, 'aria-current': estado.seccion === id ? 'page' : null, 'data-id': id,
      onclick: function (e) { e.preventDefault(); irA(id); },
    }, h('span', null, titulo), marca ? h('span', { class: 'punto', title: 'Cambios sin guardar' }) : null);
  }

  function marcasLateral() {
    document.querySelectorAll('#lateral a[data-id]').forEach(function (a) {
      var s = estado.secciones.find(function (x) { return x.id === a.dataset.id; });
      var tiene = s && cambiada(s);
      var p = a.querySelector('.punto');
      if (tiene && !p) a.append(h('span', { class: 'punto', title: 'Cambios sin guardar' }));
      if (!tiene && p) p.remove();
    });
  }

  function actualizarBarra() {
    var n = seccionesCambiadas().length;
    var c = $('#contador');
    c.hidden = !n;
    c.textContent = n === 1 ? '1 sección con cambios sin guardar' : n + ' secciones con cambios sin guardar';
    $('#btn-guardar').disabled = !n;
    $('#btn-descartar').disabled = !n;
  }

  function irA(id) {
    if (id !== 'historial' && !estado.secciones.some(function (s) { return s.id === id; })) id = estado.secciones[0].id;
    estado.seccion = id;
    history.replaceState(null, '', '#/' + id);
    document.querySelectorAll('#lateral a[data-id]').forEach(function (a) { a.setAttribute('aria-current', a.dataset.id === id ? 'page' : 'false'); });
    $('#lateral').classList.remove('abierto');
    $('#abrir-menu').setAttribute('aria-expanded', 'false');
    pintarEditor();
    $('#editor').scrollTop = 0;
    var s = seccionActual();
    if (estado.vista.abierta && s && !estado.vista.contenidoFijo) mostrarRuta(s.ruta);
  }

  var seccionActual = function () { return estado.secciones.find(function (s) { return s.id === estado.seccion; }); };

  // ---------- editor ----------

  function pintarEditor() {
    var ed = $('#editor'); ed.replaceChildren();
    if (estado.seccion === 'historial') { pintarHistorial(ed); return; }
    var s = seccionActual();
    var interior = h('div', { class: 'editor__interior' });
    interior.append(h('div', { class: 'editor__cabeza' },
      h('div', null, h('h1', null, s.titulo), s.ayuda ? h('p', { class: 'editor__ayuda' }, s.ayuda) : null),
      h('div', { class: 'editor__acciones' }, h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { abrirVista(s.ruta); } }, 'Ver en la vista previa'))));
    interior.append(h('div', { id: 'estado-seccion' }));
    s.campos.forEach(function (p, i) {
      var cfg = configDe(partes(p));
      if (s.campos.length > 1) {
        if (i > 0) interior.append(h('hr', { class: 'editor__separador' }));
        interior.append(h('h2', { class: 'titulo-parte' }, cfg.etiqueta || humanizar(p)));
        if (cfg.ayuda) interior.append(h('p', { class: 'campo__ayuda' }, cfg.ayuda));
      } else if (cfg.ayuda && Array.isArray(leer(estado.borrador, p))) {
        interior.append(h('p', { class: 'campo__ayuda' }, cfg.ayuda));
      }
      interior.append(control(partes(p), true));
    });
    ed.append(interior);
    pintarEstadoSeccion();
  }

  function pintarEstadoSeccion() {
    var caja = $('#estado-seccion'); if (!caja) return;
    var s = seccionActual(); caja.replaceChildren();
    if (!s || !cambiada(s)) return;
    caja.append(h('div', { class: 'editor__estado' },
      h('span', null, h('strong', null, 'Cambios sin guardar'), ' en esta sección.'),
      h('button', { class: 'enlace', type: 'button', onclick: deshacerSeccion }, 'Deshacer los cambios de esta sección')));
  }

  function deshacerSeccion() {
    var s = seccionActual();
    s.campos.forEach(function (p) { escribir(estado.borrador, p, clonar(leer(estado.original, p))); });
    huboCambio(true);
  }

  // Configuración de un campo: primero por su ruta (con * en los números y en el producto), después por su nombre
  function configDe(ruta) {
    var patron = ruta.map(function (k, i) { return typeof k === 'number' || /^\d+$/.test(k) || (ruta[0] === 'productos' && i === 1) ? '*' : k; }).join('.');
    var ultimo = ruta[ruta.length - 1];
    var porNombre = typeof ultimo === 'number' || /^\d+$/.test(ultimo) ? {} : (E.nombres[ultimo] || {});
    return Object.assign({}, porNombre, E.campos[patron] || {});
  }

  // Después de cada cambio: marcas, contador, borrador local y vista previa
  function huboCambio(repintar) {
    guardarLocal();
    actualizarBarra();
    marcasLateral();
    if (repintar) { var y = $('#editor').scrollTop; pintarEditor(); $('#editor').scrollTop = y; } else pintarEstadoSeccion();
    programarVista();
  }

  function cambiar(ruta, valor, el) {
    escribir(estado.borrador, ruta, valor);
    // El teléfono para marcar sigue al que se muestra
    if (ruta.join('.') === 'sitio.telefono.texto') {
      var dig = String(valor).replace(/\D/g, '').replace(/^0/, '');
      if (dig.length >= 10) {
        escribir(estado.borrador, ['sitio', 'telefono', 'href'], 'tel:+54' + dig);
        var otro = document.querySelector('[data-ruta="sitio.telefono.href"] .entrada');
        if (otro) otro.value = 'tel:+54' + dig;
      }
    }
    if (el) {
      var campo = el.closest('.campo');
      if (campo && campo.dataset.ruta) campo.classList.toggle('cambiado', !igual(leer(estado.original, campo.dataset.ruta), leer(estado.borrador, campo.dataset.ruta)));
      var t = el.closest('.tarjeta');
      while (t) { var tit = t.querySelector(':scope > summary .tarjeta__titulo'); var v = leer(estado.borrador, t.dataset.ruta); ponerTituloTarjeta(tit, v); t = t.parentElement.closest('.tarjeta'); }
    }
    huboCambio(false);
  }

  function control(ruta, raiz) {
    var valor = leer(estado.borrador, ruta);
    var cfg = configDe(ruta);
    if (cfg.oculto) return null;
    if (Array.isArray(valor)) return campoLista(ruta, valor, cfg, raiz);
    if (valor && typeof valor === 'object') return grupoObjeto(ruta, valor, cfg, raiz);
    return campoSimple(ruta, valor, cfg);
  }

  function envolver(ruta, cfg, contenido, sinEtiqueta) {
    var id = 'c-' + ruta.join('-');
    var cambio = !igual(leer(estado.original, ruta), leer(estado.borrador, ruta));
    return h('div', { class: 'campo' + (cambio ? ' cambiado' : ''), 'data-ruta': ruta.join('.') },
      sinEtiqueta ? null : h('label', { class: 'campo__etiqueta', for: id }, cfg.etiqueta || humanizar(ruta[ruta.length - 1])),
      !sinEtiqueta && cfg.ayuda ? h('span', { class: 'campo__ayuda' }, cfg.ayuda) : null,
      contenido);
  }

  function campoSimple(ruta, valor, cfg, sinEtiqueta) {
    var id = 'c-' + ruta.join('-');
    var ro = !!cfg.soloLectura;
    if (typeof valor === 'boolean') {
      return h('div', { class: 'campo', 'data-ruta': ruta.join('.') },
        h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: valor, onchange: function (e) { cambiar(ruta, e.target.checked, e.target); } }), cfg.etiqueta || humanizar(ruta[ruta.length - 1])));
    }
    var el;
    var tipo = cfg.tipo;
    if (tipo === 'foto') el = campoFoto(ruta, valor);
    else if (tipo === 'icono') el = campoIcono(ruta, valor);
    else if (tipo === 'tono') el = campoTono(ruta, valor);
    else if (tipo === 'color') el = campoColor(ruta, valor, id);
    else if (tipo === 'producto') el = campoProducto(ruta, valor, id, ro);
    else {
      var texto = String(valor == null ? '' : valor);
      var largo = tipo === 'largo' || texto.length > 80 || texto.indexOf('\n') > -1;
      var al = function (e) { cambiar(ruta, typeof valor === 'number' ? Number(e.target.value) : e.target.value, e.target); };
      el = largo
        ? h('textarea', { class: 'entrada', id: id, rows: Math.min(10, Math.max(2, Math.ceil(texto.length / 78) + 1)), value: texto, disabled: ro, oninput: al })
        : h('input', { class: 'entrada', id: id, type: typeof valor === 'number' ? 'number' : 'text', value: texto, disabled: ro, oninput: al, list: tipo === 'enlace' ? 'lista-rutas' : null, autocomplete: 'off', spellcheck: tipo === 'enlace' ? 'false' : null });
    }
    return envolver(ruta, cfg, el, sinEtiqueta);
  }

  function grupoObjeto(ruta, valor, cfg, raiz) {
    var claves = Object.keys(valor);
    // los campos que no se editan, al final
    claves.sort(function (a, b) { return (configDe(ruta.concat(a)).soloLectura ? 1 : 0) - (configDe(ruta.concat(b)).soloLectura ? 1 : 0); });
    var hijos = claves.map(function (k) { return control(ruta.concat(k)); });
    if (raiz) return h('div', null, hijos);
    return h('fieldset', { class: 'bloque' }, h('legend', null, cfg.etiqueta || humanizar(ruta[ruta.length - 1])), hijos);
  }

  // ---------- listas ----------

  function nuevoDe(ruta, valor, cfg) {
    if (typeof cfg.nuevo === 'function') return cfg.nuevo();
    if (cfg.nuevo !== undefined) return clonar(cfg.nuevo);
    var modelo = valor.find(function (x) { return typeof x !== 'object' || !x.lista; });
    return modelo === undefined ? '' : vaciar(modelo);
  }

  function vaciar(v, clave) {
    if (Array.isArray(v)) return v.length ? [vaciar(v[0])] : [];
    if (v && typeof v === 'object') { var o = {}; Object.keys(v).forEach(function (k) { o[k] = vaciar(v[k], k); }); return o; }
    if (typeof v === 'boolean') return false;
    if (typeof v === 'number') return 0;
    if (clave === 'img' || clave === 'icono' || clave === 'tono' || clave === 'padre' || clave === 'grupo') return v;
    return '';
  }

  function campoLista(ruta, valor, cfg, raiz) {
    var cont = h('div', { class: 'lista' });
    if (!valor.length) cont.append(h('div', { class: 'lista__vacia' }, 'Todavía no hay ninguno.'));
    valor.forEach(function (item, i) {
      cont.append(typeof item !== 'object' || item === null ? filaSimple(ruta, valor, i, cfg) : (Array.isArray(item.lista) ? filaLista(ruta, valor, i, cfg) : tarjeta(ruta, valor, i, cfg)));
    });
    var botones = h('div', { class: 'lista__agregar' });
    if (!cfg.fijo) {
      botones.append(h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { agregarItem(ruta, nuevoDe(ruta, valor, cfg)); } }, '+ ' + (cfg.textoAgregar || 'Agregar')));
      if (cfg.conListas) botones.append(h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { agregarItem(ruta, { lista: [''] }); } }, '+ Lista con viñetas'));
    }
    var id = 'c-' + ruta.join('-');
    var cambio = !igual(leer(estado.original, ruta), leer(estado.borrador, ruta));
    return h('div', { class: 'campo' + (cambio ? ' cambiado' : ''), 'data-ruta': ruta.join('.') },
      raiz ? null : h('span', { class: 'campo__etiqueta', id: id }, cfg.etiqueta || humanizar(ruta[ruta.length - 1])),
      !raiz && cfg.ayuda ? h('span', { class: 'campo__ayuda' }, cfg.ayuda) : null,
      cont, botones.children.length ? botones : null);
  }

  function agregarItem(ruta, item) {
    var lista = leer(estado.borrador, ruta);
    lista.push(item);
    estado.abiertos[ruta.concat(lista.length - 1).join('.')] = true;
    huboCambio(true);
    setTimeout(function () {
      var ult = document.querySelector('[data-ruta="' + ruta.join('.') + '"] .lista > :last-child');
      if (ult) { ult.scrollIntoView({ block: 'center', behavior: 'smooth' }); var f = ult.querySelector('input:not([type=checkbox]):not([disabled]), textarea'); if (f) f.focus({ preventScroll: true }); }
    }, 30);
  }

  function mover(ruta, i, d) {
    var lista = leer(estado.borrador, ruta); var j = i + d;
    if (j < 0 || j >= lista.length) return;
    var x = lista[i]; lista[i] = lista[j]; lista[j] = x;
    var a = ruta.concat(i).join('.'); var b = ruta.concat(j).join('.');
    var ab = estado.abiertos[a]; estado.abiertos[a] = estado.abiertos[b]; estado.abiertos[b] = ab;
    huboCambio(true);
  }

  async function quitar(ruta, i, titulo) {
    var lista = leer(estado.borrador, ruta);
    if (titulo !== undefined) {
      var r = await preguntar('¿Borrar este elemento?', '<p>Se va a borrar <strong>' + esc(titulo || 'este elemento') + '</strong>. Si te arrepentís, podés usar «Deshacer los cambios de esta sección» antes de guardar.</p>',
        [{ t: 'Cancelar' }, { t: 'Borrar', v: 'si', clase: 'btn--peligro' }]);
      if (r !== 'si') return;
    }
    lista.splice(i, 1);
    huboCambio(true);
  }

  function mini(ruta, valor, i, cfg, titulo) {
    var min = cfg.min || 0;
    return h('div', { class: 'mini' },
      h('button', { type: 'button', title: 'Subir', 'aria-label': 'Subir', html: ICO.arriba, disabled: i === 0, onclick: function (e) { e.preventDefault(); mover(ruta, i, -1); } }),
      h('button', { type: 'button', title: 'Bajar', 'aria-label': 'Bajar', html: ICO.abajo, disabled: i === valor.length - 1, onclick: function (e) { e.preventDefault(); mover(ruta, i, 1); } }),
      cfg.fijo ? null : h('button', { type: 'button', class: 'borrar', title: 'Borrar', 'aria-label': 'Borrar', html: ICO.borrar, disabled: valor.length <= min, onclick: function (e) { e.preventDefault(); quitar(ruta, i, titulo); } }));
  }

  function filaSimple(ruta, valor, i, cfg) {
    var r = ruta.concat(i);
    var c = configDe(r);
    var campo = campoSimple(r, valor[i], c, true);
    return h('div', { class: 'lista__fila' }, campo, mini(ruta, valor, i, cfg));
  }

  function filaLista(ruta, valor, i, cfg) {
    var r = ruta.concat(i, 'lista');
    return h('div', { class: 'lista__fila' },
      h('fieldset', { class: 'bloque' }, h('legend', null, 'Lista con viñetas'), campoLista(r, valor[i].lista, Object.assign({}, configDe(r), { etiqueta: 'Puntos', nuevo: '' }))),
      mini(ruta, valor, i, cfg, 'esta lista'));
  }

  function tituloDe(v) {
    if (typeof v === 'string') return v;
    if (!v || typeof v !== 'object') return '';
    var limpio = function (s) { return String(s || '').replace(/\*/g, '').trim(); };
    if (v.etiqueta !== undefined && v.valor !== undefined) return [limpio(v.etiqueta), limpio(v.valor)].filter(Boolean).join(' — ');
    if (v.titulo !== undefined && v.acento) return limpio(v.titulo + ' ' + v.acento);
    var claves = ['nombre', 'titulo', 'tema', 'p', 'corto', 'texto', 'alt', 'img'];
    for (var i = 0; i < claves.length; i++) {
      var x = v[claves[i]];
      if (Array.isArray(x)) x = x.find(function (y) { return typeof y === 'string'; });
      if (typeof x === 'string' && limpio(x)) return limpio(x);
    }
    return '';
  }

  function ponerTituloTarjeta(el, v) {
    if (!el) return;
    var t = tituloDe(v);
    el.textContent = t ? (t.length > 90 ? t.slice(0, 88) + '…' : t) : '(sin completar)';
    el.classList.toggle('vacio', !t);
  }

  function tarjeta(ruta, valor, i, cfg) {
    var r = ruta.concat(i);
    var clave = r.join('.');
    var tit = h('span', { class: 'tarjeta__titulo' });
    ponerTituloTarjeta(tit, valor[i]);
    var abierta = estado.abiertos[clave] !== undefined ? estado.abiertos[clave] : valor.length <= 1;
    var cuerpo = h('div', { class: 'tarjeta__cuerpo' });
    var det = h('details', { class: 'tarjeta', 'data-ruta': clave, open: abierta },
      h('summary', null, h('span', { class: 'tarjeta__num' }, i + 1), tit, mini(ruta, valor, i, cfg, tituloDe(valor[i]))),
      cuerpo);
    // el contenido se arma al abrir (las listas largas cargan más rápido)
    var armar = function () { if (!cuerpo.childElementCount) { var c = control(r, true); if (c) cuerpo.append(c); } };
    if (abierta) armar();
    det.addEventListener('toggle', function () { estado.abiertos[clave] = det.open; if (det.open) armar(); });
    return det;
  }

  // ---------- campos especiales ----------

  function campoFoto(ruta, valor) {
    var img = h('img', { class: 'foto__img', alt: '', src: valor ? urlFoto(valor) : null });
    var nombre = h('span', { class: 'foto__nombre' }, valor || 'Sin foto');
    var caja = h('div', { class: 'foto' }, img, h('div', { class: 'foto__datos' }, nombre, h('div', { class: 'foto__botones' },
      h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { elegirFoto(leer(estado.borrador, ruta)).then(poner); } }, 'Elegir otra'),
      h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { subirFoto().then(poner); } }, 'Subir una foto'))));
    function poner(n) {
      if (!n) return;
      img.src = urlFoto(n);
      nombre.textContent = n;
      cambiar(ruta, n, caja);
    }
    return caja;
  }

  function elegirFoto(actual) {
    var g = h('div', { class: 'galeria' }, estado.fotos.map(function (f) {
      return h('button', { type: 'submit', value: f, 'aria-pressed': f === actual ? 'true' : 'false' },
        h('img', { src: urlFoto(f), alt: '', loading: 'lazy' }), h('span', null, f));
    }));
    return preguntar('Elegí una foto', g, [{ t: 'Cancelar' }], true);
  }

  var archivoEsperando = null;
  function subirFoto() {
    return new Promise(function (resolver) {
      var input = $('#archivo-foto');
      input.value = '';
      archivoEsperando = resolver;
      input.click();
    });
  }

  async function procesarArchivo(file) {
    var resolver = archivoEsperando; archivoEsperando = null;
    if (!file || !resolver) return;
    if (!/^image\//.test(file.type)) { avisar('El archivo tiene que ser una foto (JPG, PNG o WebP).', true); return resolver(null); }
    avisar('Preparando la foto…');
    try {
      var bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      var grande = await achicar(bmp, Math.min(1, 2000 / Math.max(bmp.width, bmp.height)), 0.86);
      var chica = await achicar(bmp, Math.min(1, 800 / bmp.width), 0.8);
      var r = await pedir('/admin/api/foto', { body: { nombre: file.name.replace(/\.[^.]+$/, ''), grande: grande, chica: chica } });
      estado.fotos = r.fotos;
      estado.fotosNuevas.push(r.nombre);
      guardarLocal();
      avisar(r.aviso || 'Foto subida. Se publica junto con los cambios.');
      resolver(r.nombre);
    } catch (e) {
      avisar(e.message || 'No se pudo subir la foto.', true);
      resolver(null);
    }
  }

  function achicar(bmp, escala, calidad) {
    var c = document.createElement('canvas');
    c.width = Math.round(bmp.width * escala); c.height = Math.round(bmp.height * escala);
    var x = c.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = 'high';
    x.drawImage(bmp, 0, 0, c.width, c.height);
    return new Promise(function (ok, mal) {
      c.toBlob(function (b) {
        if (!b) return mal(new Error('No se pudo procesar la foto.'));
        var fr = new FileReader();
        fr.onload = function () { ok(String(fr.result).split(',')[1]); };
        fr.onerror = mal;
        fr.readAsDataURL(b);
      }, 'image/jpeg', calidad);
    });
  }

  var ICONOS_FUERA = ['flecha', 'flechaDiag', 'flechaIzq', 'chevron', 'buscar', 'menu', 'cerrar', 'play', 'pausa', 'facebook', 'instagram', 'youtube'];
  var NOMBRE_ICONO = { cremacion: 'cremación', sala: 'sala', nido: 'nido', colibri: 'colibrí', simplicidad: 'simplicidad', economia: 'economía', calendario: 'calendario', telefono: 'teléfono', camara: 'cámara', edificio: 'edificio' };

  function campoIcono(ruta, valor) {
    var muestra = h('span', { class: 'icono-muestra', html: estado.iconos[valor] || '' });
    var nombre = h('span', null, NOMBRE_ICONO[valor] || valor || '—');
    var caja = h('div', { class: 'icono-campo' }, muestra, nombre, h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () {
      var actual = leer(estado.borrador, ruta);
      var g = h('div', { class: 'iconos' }, Object.keys(estado.iconos).filter(function (n) { return ICONOS_FUERA.indexOf(n) < 0; }).map(function (n) {
        return h('button', { type: 'submit', value: n, 'aria-pressed': n === actual ? 'true' : 'false' }, h('span', { html: estado.iconos[n] }), NOMBRE_ICONO[n] || n);
      }));
      preguntar('Elegí un ícono', g, [{ t: 'Cancelar' }], true).then(function (n) {
        if (!n) return;
        muestra.innerHTML = estado.iconos[n]; nombre.textContent = NOMBRE_ICONO[n] || n;
        cambiar(ruta, n, caja);
      });
    } }, 'Cambiar'));
    return caja;
  }

  var unico = 0;
  function campoTono(ruta, valor) {
    var nombre = 'tono-' + (++unico);
    return h('div', { class: 'tonos', role: 'radiogroup' }, Object.keys(E.tonos).map(function (t) {
      return h('label', null,
        h('input', { type: 'radio', name: nombre, value: t, checked: t === valor, onchange: function (e) { cambiar(ruta, t, e.target); } }),
        h('span', { class: 'muestra', style: 'background:' + E.tonos[t].color }), E.tonos[t].nombre);
    }));
  }

  function campoColor(ruta, valor, id) {
    var texto = h('input', { class: 'entrada', id: id, value: valor, spellcheck: 'false', oninput: function (e) { if (/^#[0-9a-f]{6}$/i.test(e.target.value)) { selector.value = e.target.value; cambiar(ruta, e.target.value, e.target); } } });
    var selector = h('input', { type: 'color', value: /^#[0-9a-f]{6}$/i.test(valor) ? valor : '#1c2620', 'aria-label': 'Elegir color', oninput: function (e) { texto.value = e.target.value; cambiar(ruta, e.target.value, e.target); } });
    return h('div', { class: 'color-campo' }, selector, texto);
  }

  function opcionesProducto() {
    var D = estado.borrador; var serv = [['cremacion', D.cremacion.nombre], ['salas-velatorias', D.salasVelatorias.nombre]]; var prod = [['parque-cinerario', D.parqueCinerario.nombre]];
    Object.keys(D.productos).forEach(function (s) { (D.productos[s].padre === 'salas-velatorias' ? serv : prod).push([s, D.productos[s].nombre]); });
    return [['Servicios', serv], ['Productos', prod]];
  }

  function campoProducto(ruta, valor, id, ro) {
    return h('select', { class: 'entrada', id: id, disabled: ro, onchange: function (e) { cambiar(ruta, e.target.value, e.target); } },
      opcionesProducto().map(function (g) {
        return h('optgroup', { label: g[0] }, g[1].map(function (o) { var op = h('option', { value: o[0] }, o[1]); op.selected = o[0] === valor; return op; }));
      }));
  }

  function listaRutas() {
    var dl = h('datalist', { id: 'lista-rutas' });
    var extra = ['/parque-cinerario/#parcelas', '/parque-cinerario/#cinerarios', '/parque-cinerario/#columbarios', '/productos-y-servicios/#servicios', '/productos-y-servicios/#productos', '/como-contratar/#servicios', '/como-contratar/#productos'];
    estado.rutas.map(function (r) { return [r.ruta, r.titulo]; }).concat(extra.map(function (r) { return [r, '']; })).forEach(function (r) { dl.append(h('option', { value: r[0] }, r[1])); });
    var viejo = $('#lista-rutas'); if (viejo) viejo.remove();
    document.body.append(dl);
  }

  // ---------- historial ----------

  async function pintarHistorial(ed) {
    var interior = h('div', { class: 'editor__interior' },
      h('div', { class: 'editor__cabeza' }, h('div', null, h('h1', null, 'Historial de versiones'),
        h('p', { class: 'editor__ayuda' }, estado.modo === 'github'
          ? 'Cada vez que se guarda desde el panel queda una versión. Podés verla y, si hace falta, volver a publicarla.'
          : 'Cada vez que se guarda queda una copia de cómo estaba el sitio antes. Podés verla y, si hace falta, volver a publicarla.'))));
    var lista = h('div', { class: 'historial' }, h('p', { class: 'campo__ayuda' }, 'Cargando…'));
    interior.append(lista); ed.append(interior);
    try {
      var r = await pedir('/admin/api/historial');
      lista.replaceChildren();
      if (!r.versiones.length) { lista.append(h('div', { class: 'lista__vacia' }, 'Todavía no hay versiones anteriores.')); return; }
      r.versiones.forEach(function (v, i) {
        var actual = r.modo === 'github' && i === 0;
        lista.append(h('div', { class: 'version' },
          h('div', { class: 'version__datos' }, h('div', { class: 'version__msj' }, v.mensaje || 'Cambios'), h('div', { class: 'version__meta' }, fecha(v.fecha) + ' · ' + v.autor + (actual ? ' · versión publicada' : ''))),
          h('div', { class: 'version__botones' },
            h('button', { class: 'btn btn--borde btn--chico', type: 'button', onclick: function () { verVersion(v); } }, 'Ver'),
            actual ? null : h('button', { class: 'btn btn--oscuro btn--chico', type: 'button', onclick: function () { restaurarVersion(v); } }, 'Volver a esta versión'))));
      });
    } catch (e) {
      lista.replaceChildren(h('p', { class: 'aviso aviso--error' }, e.message));
    }
  }

  async function verVersion(v) {
    try {
      var r = await pedir('/admin/api/version?id=' + encodeURIComponent(v.id));
      estado.vista.contenidoFijo = r.contenido;
      estado.vista.titulo = 'Versión del ' + fecha(v.fecha);
      abrirVista('/');
    } catch (e) { avisar(e.message, true); }
  }

  async function restaurarVersion(v) {
    if (hayCambios()) {
      var r = await preguntar('Tenés cambios sin guardar', '<p>Si cargás esta versión, se reemplazan tus cambios sin guardar.</p>', [{ t: 'Cancelar' }, { t: 'Cargar igual', v: 'si', clase: 'btn--oscuro' }]);
      if (r !== 'si') return;
    }
    try {
      var d = await pedir('/admin/api/version?id=' + encodeURIComponent(v.id));
      estado.borrador = d.contenido;
      estado.restaurando = fecha(v.fecha);
      huboCambio(false);
      pintarLateral();
      await preguntar('Versión cargada', '<p>Se cargó la versión del <strong>' + esc(fecha(v.fecha)) + '</strong> como cambios sin guardar. Revisala en la vista previa y, si está bien, tocá <strong>Guardar y publicar</strong>.</p>', [{ t: 'Entendido', v: 'ok', clase: 'btn--oscuro' }]);
    } catch (e) { avisar(e.message, true); }
  }

  // ---------- vista previa ----------

  function abrirVista(ruta) {
    estado.vista.abierta = true;
    $('#vista').hidden = false;
    $('#btn-vista').setAttribute('aria-pressed', 'true');
    mostrarRuta(ruta || (seccionActual() ? seccionActual().ruta : '/'));
  }

  function cerrarVista() {
    estado.vista.abierta = false;
    estado.vista.contenidoFijo = null;
    $('#vista').hidden = true;
    $('#btn-vista').setAttribute('aria-pressed', 'false');
  }

  function mostrarRuta(ruta) {
    var p = String(ruta || '/').split('#');
    estado.vista.ruta = p[0] || '/';
    estado.vista.ancla = p[1] || '';
    estado.vista.scroll = 0;
    var sel = $('#vista-ruta');
    if (![].some.call(sel.options, function (o) { return o.value === estado.vista.ruta; })) sel.append(h('option', { value: estado.vista.ruta }, estado.vista.ruta));
    sel.value = estado.vista.ruta;
    refrescarVista();
  }

  var tiempoVista;
  function programarVista() {
    if (!estado.vista.abierta || estado.vista.contenidoFijo) return;
    clearTimeout(tiempoVista);
    tiempoVista = setTimeout(refrescarVista, 700);
  }

  var pedidoVista = 0;
  async function refrescarVista() {
    if (!estado.vista.abierta) return;
    var n = ++pedidoVista;
    var aviso = $('#vista-aviso');
    var fijo = estado.vista.contenidoFijo;
    try {
      var r = await pedir('/admin/api/vista', { body: { contenido: fijo || estado.borrador, ruta: estado.vista.ruta } });
      if (n !== pedidoVista) return;
      aviso.classList.remove('error');
      aviso.replaceChildren(fijo ? estado.vista.titulo.replace(/\.$/, '') + '. ' : (hayCambios() ? 'Vista previa con tus cambios sin guardar.' : 'Vista previa del sitio.'));
      if (fijo) aviso.append(h('button', { class: 'enlace', type: 'button', onclick: function () { estado.vista.contenidoFijo = null; refrescarVista(); } }, 'Volver a la vista con tus cambios'));
      var iframe = $('#vista-iframe');
      try { var w = iframe.contentWindow; if (w && w.document && w.document.body && !estado.vista.ancla) estado.vista.scroll = w.scrollY; } catch (e) { /* nada */ }
      var html = r.html.replace('</head>', '<style>[data-revelar]{opacity:1!important;transform:none!important;transition:none!important}html{scroll-behavior:auto!important}</style></head>');
      iframe.onload = function () { prepararIframe(iframe); };
      iframe.srcdoc = html;
    } catch (e) {
      if (n !== pedidoVista || e.status === 401) return;
      aviso.classList.add('error');
      aviso.textContent = e.message;
    }
  }

  function prepararIframe(iframe) {
    var w = iframe.contentWindow; var d = w.document;
    if (estado.vista.ancla) { var a = d.getElementById(estado.vista.ancla); if (a) a.scrollIntoView(); estado.vista.ancla = ''; }
    else if (estado.vista.scroll) w.scrollTo(0, estado.vista.scroll);
    d.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href]');
      if (!link) return;
      var href = link.getAttribute('href');
      e.preventDefault();
      if (BASE !== '/' && href.indexOf(BASE) === 0) href = '/' + href.slice(BASE.length);
      if (href.charAt(0) === '#') { var x = d.getElementById(href.slice(1)); if (x) x.scrollIntoView({ behavior: 'smooth' }); return; }
      if (href.charAt(0) === '/' && href.charAt(1) !== '/' && href.indexOf('/admin') !== 0) { mostrarRuta(href); return; }
      if (/^https?:/i.test(href)) window.open(link.href, '_blank', 'noopener');
    }, true);
    d.addEventListener('submit', function (e) { e.preventDefault(); }, true);
  }

  function prepararVista() {
    var sel = $('#vista-ruta');
    sel.replaceChildren.apply(sel, estado.rutas.map(function (r) { return h('option', { value: r.ruta }, r.titulo + '  ·  ' + r.ruta); }));
    sel.onchange = function () { mostrarRuta(sel.value); };
    document.querySelectorAll('.vista__tamanos button').forEach(function (b) {
      b.onclick = function () {
        estado.vista.tamano = b.dataset.tamano;
        document.querySelectorAll('.vista__tamanos button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        $('#vista-marco').classList.toggle('celu', b.dataset.tamano === 'celu');
      };
    });
    $('#vista-cerrar').onclick = cerrarVista;
    $('#btn-vista').onclick = function () { if (estado.vista.abierta) cerrarVista(); else abrirVista(); };
  }

  // ---------- guardar / descartar ----------

  async function guardar() {
    var cambiadas = seccionesCambiadas();
    if (!cambiadas.length) return;
    var r = await preguntar('Guardar y publicar',
      '<p>Se van a publicar los cambios de:</p><ul>' + cambiadas.map(function (s) { return '<li>' + esc(s.titulo) + '</li>'; }).join('') + '</ul>' +
      '<p>' + (estado.modo === 'github' ? 'El sitio se actualiza solo en uno o dos minutos.' : 'Se guardan en el sitio de esta computadora.') + '</p>',
      [{ t: 'Cancelar' }, { t: 'Guardar y publicar', v: 'si', clase: 'btn--oscuro' }]);
    if (r !== 'si') return;
    var btn = $('#btn-guardar');
    btn.disabled = true; btn.textContent = 'Publicando…';
    try {
      var texto = JSON.stringify(estado.borrador);
      var fotos = estado.fotosNuevas.filter(function (f) { return texto.indexOf('"' + f + '"') > -1; });
      var res = await pedir('/admin/api/guardar', { body: {
        contenido: estado.borrador, version: estado.version, fotos: fotos, restaurar: estado.restaurando,
        secciones: cambiadas.map(function (s) { return s.titulo; }),
      } });
      estado.original = clonar(estado.borrador);
      estado.version = res.version;
      estado.fotosNuevas = []; estado.restaurando = null;
      try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
      armarSecciones(); pintarLateral(); huboCambio(true);
      avisar(res.modo === 'github' ? 'Listo: los cambios se publicaron. El sitio se actualiza en uno o dos minutos.' : 'Listo: los cambios ya están en el sitio.');
    } catch (e) {
      if (e.status !== 401) await preguntar('No se pudo guardar', '<p>' + esc(e.message) + '</p><p>Tus cambios siguen acá, sin guardar.</p>', [{ t: 'Entendido', v: 'ok', clase: 'btn--oscuro' }]);
    } finally {
      btn.textContent = 'Guardar y publicar';
      actualizarBarra();
    }
  }

  async function descartar() {
    var r = await preguntar('¿Descartar los cambios?', '<p>Se pierden todos los cambios sin guardar y el panel vuelve a mostrar lo que está publicado.</p>', [{ t: 'Cancelar' }, { t: 'Descartar', v: 'si', clase: 'btn--peligro' }]);
    if (r !== 'si') return;
    estado.borrador = clonar(estado.original);
    estado.restaurando = null;
    huboCambio(true);
    avisar('Se descartaron los cambios.');
  }

  // ---------- ingreso ----------

  async function mostrarIngreso(mensaje, est) {
    $('#app').hidden = true;
    $('#cargando').hidden = true;
    $('#ingreso').hidden = false;
    if (!est) { try { est = await pedir('/admin/api/estado'); } catch (e) { est = {}; } }
    var err = $('#ingreso-error');
    err.hidden = !mensaje; err.textContent = mensaje || '';
    $('#ingreso-github').hidden = !est.github;
    $('#ingreso-local').hidden = !est.local;
    $('#ingreso-clave').hidden = !est.clave;
    $('#ingreso-contrasena').hidden = !est.contrasena;
    $('#ingreso-nota').textContent = est.contrasena ? 'Si no tenés la contraseña, pedísela a quien administra el sitio.'
      : est.clave ? 'Tu cuenta de GitHub tiene que tener permiso para editar el repositorio del sitio.'
        : est.github ? 'Solo pueden ingresar las cuentas de GitHub autorizadas.'
          : est.local ? 'Modo local: los cambios se guardan en el sitio de esta computadora.'
            : 'El panel todavía no está configurado. Las instrucciones están en el README del sitio.';
    if (est.contrasena) $('#contrasena-panel').focus();
    else if (est.clave) $('#clave-github').focus();
  }

  // Ingreso en la versión de GitHub Pages: con la contraseña del panel o con una clave de GitHub
  async function entrarCon(e, ruta, campo, recordar, nombre) {
    e.preventDefault();
    var btn = e.target.querySelector('button[type=submit]');
    btn.disabled = true; btn.textContent = 'Ingresando…';
    try {
      var cuerpo = { recordar: $(recordar).checked };
      cuerpo[nombre] = $(campo).value;
      await pedir(ruta, { body: cuerpo });
      $(campo).value = '';
      location.reload();
    } catch (err) {
      btn.disabled = false; btn.textContent = 'Ingresar';
      var caja = $('#ingreso-error'); caja.hidden = false; caja.textContent = err.message;
      $(campo).select();
    }
  }

  async function entrarLocal() {
    try { await pedir('/admin/api/ingresar-local', { body: {} }); location.reload(); } catch (e) { mostrarIngreso(e.message); }
  }

  async function salir() {
    if (hayCambios()) {
      var r = await preguntar('¿Salir del panel?', '<p>Tus cambios sin guardar quedan en este navegador y los vas a ver la próxima vez que entres.</p>', [{ t: 'Cancelar' }, { t: 'Salir', v: 'si', clase: 'btn--oscuro' }]);
      if (r !== 'si') return;
    }
    guardarLocalYa();
    await pedir('/admin/api/salir', { body: {} }).catch(function () {});
    location.href = BASE + 'admin/';
  }

  // ---------- inicio ----------

  async function iniciar() {
    $('#ingreso-local').onclick = entrarLocal;
    $('#ingreso-clave').onsubmit = function (e) { entrarCon(e, '/admin/api/ingresar-clave', '#clave-github', '#clave-recordar', 'clave'); };
    $('#ingreso-contrasena').onsubmit = function (e) { entrarCon(e, '/admin/api/ingresar-contrasena', '#contrasena-panel', '#contrasena-recordar', 'contrasena'); };
    $('#archivo-foto').onchange = function (e) { procesarArchivo(e.target.files[0]); };
    window.addEventListener('focus', function () { if (archivoEsperando && !$('#archivo-foto').files.length) setTimeout(function () { if (archivoEsperando && !$('#archivo-foto').files.length) { archivoEsperando(null); archivoEsperando = null; } }, 800); });
    var params = new URLSearchParams(location.search);
    var errorUrl = params.get('error');
    if (errorUrl) history.replaceState(null, '', location.pathname + location.hash);

    var est;
    try { est = await pedir('/admin/api/estado'); } catch (e) { return mostrarIngreso(e.message, {}); }
    if (!est.usuario) return mostrarIngreso(errorUrl || est.error, est);
    estado.usuario = est.usuario; estado.modo = est.modo;

    try {
      var d = await pedir('/admin/api/contenido');
      estado.original = d.contenido; estado.version = d.version;
      estado.fotos = d.fotos; estado.iconos = d.iconos; estado.rutas = d.rutas;
      estado.borrador = clonar(d.contenido);
    } catch (e) {
      if (e.status !== 401) mostrarIngreso('No se pudo cargar el contenido: ' + e.message);
      return;
    }
    armarSecciones();
    recuperarBorrador();

    $('#usuario-nombre').textContent = est.usuario.nombre;
    if (est.usuario.avatar) { $('#usuario-foto').src = est.usuario.avatar; $('#usuario-foto').hidden = false; }
    $('#btn-salir').onclick = salir;
    $('#btn-guardar').onclick = guardar;
    $('#btn-descartar').onclick = descartar;
    $('#abrir-menu').onclick = function () { var l = $('#lateral'); var a = !l.classList.contains('abierto'); l.classList.toggle('abierto', a); this.setAttribute('aria-expanded', a ? 'true' : 'false'); };
    window.addEventListener('pagehide', guardarLocalYa);
    listaRutas();
    prepararVista();

    $('#cargando').hidden = true;
    $('#ingreso').hidden = true;
    $('#app').hidden = false;
    pintarLateral();
    actualizarBarra();
    irA((location.hash.match(/^#\/([\w-]+)/) || [])[1] || estado.secciones[0].id);
  }

  iniciar();
})();
