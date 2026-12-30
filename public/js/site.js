/* Parque del Descanso — interacción del sitio (sin dependencias) */
(function () {
  'use strict';

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
  var menosMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var normalizar = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim(); };

  /* ---------- cabecera ---------- */

  var cabecera = $('[data-cabecera]');
  if (cabecera) {
    var alScroll = function () { cabecera.classList.toggle('is-scroll', window.scrollY > 8); };
    alScroll();
    window.addEventListener('scroll', alScroll, { passive: true });

    // Marca la sección actual en el menú
    var ruta = location.pathname;
    $$('.nav__link[href]', cabecera).forEach(function (a) {
      if (ruta.indexOf(a.getAttribute('href')) === 0) a.setAttribute('aria-current', 'page');
    });
    var esProducto = /^\/(productos-y-servicios|cremacion|parque-cinerario|salas-velatorias)\//.test(ruta);
    var botonMega = $('[data-mega-boton]', cabecera);
    if (botonMega && esProducto) botonMega.setAttribute('aria-current', 'page');
  }

  // Mega menú de Productos y servicios
  var mega = $('[data-mega]');
  if (botonMega && mega) {
    var cierreDemorado;
    var abrirMega = function () {
      clearTimeout(cierreDemorado);
      mega.hidden = false;
      botonMega.setAttribute('aria-expanded', 'true');
      cabecera.classList.add('is-abierta');
    };
    var cerrarMega = function (devolverFoco) {
      clearTimeout(cierreDemorado);
      if (mega.hidden) return;
      mega.hidden = true;
      botonMega.setAttribute('aria-expanded', 'false');
      cabecera.classList.remove('is-abierta');
      if (devolverFoco) botonMega.focus();
    };
    botonMega.addEventListener('click', function () { mega.hidden ? abrirMega() : cerrarMega(); });

    // Con mouse se abre al pasar por encima
    var conMouse = function (e) { return e.pointerType === 'mouse'; };
    botonMega.addEventListener('pointerenter', function (e) { if (conMouse(e)) abrirMega(); });
    var zona = $('.cabecera__contenedor', cabecera);
    zona.addEventListener('pointerenter', function (e) { if (conMouse(e)) clearTimeout(cierreDemorado); });
    zona.addEventListener('pointerleave', function (e) { if (conMouse(e)) cierreDemorado = setTimeout(cerrarMega, 280); });
    mega.addEventListener('pointerenter', function () { clearTimeout(cierreDemorado); });

    document.addEventListener('click', function (e) { if (!mega.hidden && !mega.contains(e.target) && !botonMega.contains(e.target)) cerrarMega(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mega.hidden) cerrarMega(true); });
    mega.addEventListener('focusout', function (e) { if (e.relatedTarget && !mega.contains(e.relatedTarget) && e.relatedTarget !== botonMega) cerrarMega(); });
  }

  // Menú en celular
  var botonMenu = $('[data-menu-boton]');
  var menu = $('[data-menu]');
  if (botonMenu && menu) {
    var cerrarMenu = function (devolverFoco) {
      menu.hidden = true;
      botonMenu.setAttribute('aria-expanded', 'false');
      botonMenu.setAttribute('aria-label', 'Abrir menú');
      document.body.classList.remove('menu-abierto');
      cabecera.classList.remove('is-abierta');
      if (devolverFoco) botonMenu.focus();
    };
    botonMenu.addEventListener('click', function () {
      if (!menu.hidden) return cerrarMenu();
      menu.hidden = false;
      botonMenu.setAttribute('aria-expanded', 'true');
      botonMenu.setAttribute('aria-label', 'Cerrar menú');
      document.body.classList.add('menu-abierto');
      cabecera.classList.add('is-abierta');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) cerrarMenu(true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) cerrarMenu(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 1080 && !menu.hidden) cerrarMenu(); });
  }

  /* ---------- carrusel de la home: se desliza, con parallax ---------- */

  $$('[data-carrusel]').forEach(function (car) {
    var slides = $$('[data-slide]', car);
    var puntos = $$('[data-punto]', car);
    var botonPausa = $('[data-pausa]', car);
    var DURACION = 8000;   // tiempo que queda cada diapositiva
    var MOVIMIENTO = 1200; // duración del deslizamiento
    var CURVA = 'cubic-bezier(.65, .05, .25, 1)';
    var actual = 0;
    var timer = null;
    var moviendo = false;
    var pausado = menosMovimiento;
    if (slides.length < 2) return;
    car.style.setProperty('--duracion', DURACION + 'ms');

    function imagen(s) { return $('[data-slide-img]', s) || s; }
    function estado(s, activo) {
      s.classList.toggle('is-activo', activo);
      s.setAttribute('aria-hidden', activo ? 'false' : 'true');
      $$('a, button', s).forEach(function (el) { activo ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1'); });
      var v = $('video', s);
      if (v) { activo ? v.play().catch(function () {}) : v.pause(); }
    }
    function marcarPuntos() {
      puntos.forEach(function (p, j) {
        p.classList.remove('is-activo');
        p.removeAttribute('aria-current');
        if (j === actual) {
          void p.offsetWidth; // reinicia la barra de progreso
          p.classList.add('is-activo');
          p.setAttribute('aria-current', 'true');
        }
      });
    }
    function mover(el, x) { el.style.transform = 'translate3d(' + x + '%, 0, 0)'; }
    function limpiar(els) { els.forEach(function (el) { el.style.transition = ''; el.style.transform = ''; el.style.visibility = ''; el.style.zIndex = ''; }); }

    // dir: 1 = la nueva entra desde la derecha, -1 = desde la izquierda
    function mostrar(i, dir) {
      var nuevo = (i + slides.length) % slides.length;
      if (moviendo) return;
      if (nuevo === actual) { programar(); return; }
      if (!dir) dir = nuevo > actual ? 1 : -1;
      var sale = slides[actual];
      var entra = slides[nuevo];
      actual = nuevo;
      marcarPuntos();
      programar();
      if (menosMovimiento) { estado(sale, false); estado(entra, true); return; }

      moviendo = true;
      var imgEntra = imagen(entra);
      var imgSale = imagen(sale);
      var todos = [entra, imgEntra, sale, imgSale];
      // Punto de partida: la que entra queda fuera de cuadro y su foto corrida al revés (efecto parallax)
      todos.forEach(function (el) { el.style.transition = 'none'; });
      mover(entra, dir * 100); mover(imgEntra, -dir * 50);
      entra.style.zIndex = 2; sale.style.zIndex = 1;
      sale.style.visibility = 'visible';
      estado(entra, true);
      estado(sale, false);
      void entra.offsetWidth;
      todos.forEach(function (el) { el.style.transition = 'transform ' + MOVIMIENTO + 'ms ' + CURVA; });
      mover(entra, 0); mover(imgEntra, 0);
      mover(sale, -dir * 100); mover(imgSale, dir * 50);
      setTimeout(function () { limpiar(todos); moviendo = false; }, MOVIMIENTO + 40);
    }
    function programar() {
      clearTimeout(timer);
      if (!pausado && !document.hidden) timer = setTimeout(function () { mostrar(actual + 1, 1); }, DURACION);
    }
    function pausar(valor) {
      pausado = valor;
      car.classList.toggle('is-pausado', pausado);
      if (botonPausa) botonPausa.setAttribute('aria-label', pausado ? 'Reproducir el carrusel' : 'Pausar el carrusel');
      if (pausado) clearTimeout(timer); else programar();
    }

    $('[data-siguiente]', car).addEventListener('click', function () { mostrar(actual + 1, 1); });
    $('[data-anterior]', car).addEventListener('click', function () { mostrar(actual - 1, -1); });
    puntos.forEach(function (p) { p.addEventListener('click', function () { mostrar(Number(p.getAttribute('data-punto'))); }); });
    if (botonPausa) botonPausa.addEventListener('click', function () { pausar(!pausado); });
    document.addEventListener('visibilitychange', programar);

    // Deslizar con el dedo
    var x0 = null;
    car.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    car.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) mostrar(actual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      x0 = null;
    });
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') mostrar(actual + 1, 1);
      if (e.key === 'ArrowLeft') mostrar(actual - 1, -1);
    });

    // Parallax: al bajar, la foto se mueve más lento que la página y el texto se desvanece
    if (!menosMovimiento && $('[data-parallax]', car)) {
      var pendiente = false;
      var parallax = function () {
        pendiente = false;
        car.style.setProperty('--py', Math.min(window.scrollY, car.offsetHeight).toFixed(1));
      };
      window.addEventListener('scroll', function () {
        if (!pendiente) { pendiente = true; requestAnimationFrame(parallax); }
      }, { passive: true });
      parallax();
    }

    pausar(pausado);
    requestAnimationFrame(function () { car.classList.add('is-listo'); marcarPuntos(); programar(); });
  });

  /* ---------- filtros: puntos de venta y preguntas ---------- */

  $$('[data-filtro]').forEach(function (caja) {
    var input = $('[data-filtro-texto]', caja);
    var chips = $$('[data-filtro-localidad]', caja);
    var items = $$('[data-item]', caja);
    var grupos = $$('[data-grupo]', caja);
    var conteo = $('[data-filtro-conteo]', caja);
    var vacio = $('[data-filtro-vacio]', caja);
    var localidad = '';

    function aplicar() {
      var q = normalizar(input ? input.value : '');
      var palabras = q ? q.split(/\s+/) : [];
      var visibles = 0;
      items.forEach(function (it) {
        var texto = normalizar(it.getAttribute('data-buscar'));
        var ok = palabras.every(function (p) { return texto.indexOf(p) !== -1; }) &&
          (!localidad || it.getAttribute('data-localidad') === localidad);
        it.hidden = !ok;
        if (ok) visibles++;
        // En preguntas: abre las que coinciden mientras se busca
        if (it.tagName === 'DETAILS') {
          if (ok && q.length >= 3 && !it.open) { it.open = true; it.setAttribute('data-abierta-por-filtro', ''); }
          if ((!ok || q.length < 3) && it.hasAttribute('data-abierta-por-filtro')) { it.open = false; it.removeAttribute('data-abierta-por-filtro'); }
        }
      });
      grupos.forEach(function (g) { g.hidden = !$$('[data-item]', g).some(function (it) { return !it.hidden; }); });
      if (conteo) conteo.textContent = visibles === 1 ? '1 punto de venta' : visibles + ' puntos de venta';
      if (vacio) vacio.hidden = visibles > 0;
    }

    if (input) input.addEventListener('input', aplicar);
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        localidad = c.getAttribute('data-filtro-localidad');
        chips.forEach(function (o) { var act = o === c; o.classList.toggle('is-activo', act); o.setAttribute('aria-pressed', act ? 'true' : 'false'); });
        aplicar();
      });
    });
  });

  /* ---------- formularios (contacto y reclamos) ---------- */

  var waBase = (function () { var a = $('.wa-flotante'); return a ? a.href.split('&')[0] : ''; })();
  var mailDestino = (function () { var a = $('.pie a[href^="mailto:"]'); return a ? a.getAttribute('href').replace('mailto:', '') : ''; })();

  $$('[data-formulario]').forEach(function (form) {
    var estado = $('[data-estado]', form);
    var boton = $('button[type="submit"]', form);

    function error(campo, msj) {
      var cont = campo.closest('.campo');
      cont.classList.toggle('is-error', !!msj);
      $('[data-error]', cont).textContent = msj || '';
      if (msj) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
    }
    function validar() {
      var primero = null;
      $$('input:not([type="hidden"]):not([name="sitio_web"]), select, textarea', form).forEach(function (c) {
        var v = c.value.trim();
        var msj = '';
        if (c.required && !v) msj = 'Completá este campo.';
        else if (c.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msj = 'Revisá el e-mail (ej.: nombre@correo.com).';
        error(c, msj);
        if (msj && !primero) primero = c;
      });
      if (primero) primero.focus();
      return !primero;
    }
    $$('input, select, textarea', form).forEach(function (c) {
      c.addEventListener('input', function () { if (c.closest('.campo') && c.closest('.campo').classList.contains('is-error')) error(c, ''); });
    });

    function textoMensaje() {
      var d = new FormData(form);
      var tipo = d.get('tipo');
      var partes = [tipo === 'reclamo' ? 'Hola, quiero dejar un reclamo.' : 'Hola, quiero hacer una consulta.'];
      if (d.get('nombre')) partes.push('Nombre: ' + d.get('nombre'));
      if (d.get('telefono')) partes.push('Teléfono: ' + d.get('telefono'));
      if (d.get('email')) partes.push('E-mail: ' + d.get('email'));
      if (d.get('servicio')) partes.push('Servicio: ' + d.get('servicio'));
      partes.push('', String(d.get('mensaje') || ''));
      return partes.join('\n');
    }
    function aviso(html, esError) {
      estado.innerHTML = '<div class="aviso' + (esError ? ' aviso--error' : '') + '">' + html + '</div>';
    }
    function alternativas() {
      var texto = textoMensaje();
      var tipo = form.querySelector('[name="tipo"]').value;
      var asunto = tipo === 'reclamo' ? 'Reclamo desde el sitio' : 'Consulta desde el sitio';
      aviso('<strong>No pudimos enviar el formulario.</strong><p>Podés mandarnos el mismo mensaje por WhatsApp o por e-mail con un clic:</p>' +
        '<div class="acciones">' +
        '<a class="boton boton--wa boton--chico" target="_blank" rel="noopener" href="' + waBase + '&text=' + encodeURIComponent(texto) + '">Enviar por WhatsApp</a>' +
        (mailDestino ? '<a class="boton boton--borde boton--chico" href="mailto:' + mailDestino + '?subject=' + encodeURIComponent(asunto) + '&body=' + encodeURIComponent(texto) + '">Enviar por e-mail</a>' : '') +
        '</div>', true);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      estado.innerHTML = '';
      if (!validar()) return;
      boton.disabled = true;
      var textoBoton = boton.querySelector('span').textContent;
      boton.querySelector('span').textContent = 'Enviando…';
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j && j.ok }; }); })
        .catch(function () { return { ok: false }; })
        .then(function (res) {
          boton.disabled = false;
          boton.querySelector('span').textContent = textoBoton;
          if (res.ok) {
            form.reset();
            aviso('<strong>¡Gracias! Recibimos tu mensaje.</strong><p>Te vamos a responder a la brevedad. Si es urgente, llamanos: atendemos las 24 horas.</p>');
          } else {
            alternativas();
          }
          estado.setAttribute('tabindex', '-1');
          estado.focus();
        });
    });
  });

  /* ---------- galería con visor ---------- */

  var modal = $('[data-lightbox-modal]');
  if (modal) {
    var fotos = $$('[data-lightbox]');
    var img = $('[data-lightbox-img]', modal);
    var leyenda = $('[data-lightbox-texto]', modal);
    var indice = 0;
    var origen = null;

    var verFoto = function (i) {
      indice = (i + fotos.length) % fotos.length;
      var f = fotos[indice];
      img.src = f.getAttribute('data-lightbox');
      img.alt = f.getAttribute('data-alt');
      leyenda.textContent = f.getAttribute('data-alt') + ' · ' + (indice + 1) + ' de ' + fotos.length;
    };
    var cerrar = function () {
      modal.hidden = true;
      document.body.classList.remove('menu-abierto');
      if (origen) origen.focus();
    };
    fotos.forEach(function (f, i) {
      f.addEventListener('click', function () {
        origen = f;
        verFoto(i);
        modal.hidden = false;
        document.body.classList.add('menu-abierto');
        $('[data-lightbox-cerrar]', modal).focus();
      });
    });
    $('[data-lightbox-cerrar]', modal).addEventListener('click', cerrar);
    $('[data-lightbox-ant]', modal).addEventListener('click', function () { verFoto(indice - 1); });
    $('[data-lightbox-sig]', modal).addEventListener('click', function () { verFoto(indice + 1); });
    modal.addEventListener('click', function (e) { if (e.target === modal) cerrar(); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') cerrar();
      if (e.key === 'ArrowRight') verFoto(indice + 1);
      if (e.key === 'ArrowLeft') verFoto(indice - 1);
      if (e.key === 'Tab') { // mantiene el foco dentro del visor
        var focos = $$('button', modal);
        var i = focos.indexOf(document.activeElement);
        e.preventDefault();
        focos[(i + (e.shiftKey ? -1 : 1) + focos.length) % focos.length].focus();
      }
    });
  }

  /* ---------- video de YouTube (se carga recién al tocar play) ---------- */

  $$('[data-video]').forEach(function (caja) {
    var play = $('.video__play', caja);
    if (!play) return;
    play.addEventListener('click', function () {
      var id = caja.getAttribute('data-video');
      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      iframe.title = 'Video: proceso de la cremación';
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      caja.innerHTML = '';
      caja.appendChild(iframe);
      iframe.focus();
    });
  });

  /* ---------- WhatsApp flotante: se oculta mientras se ve el banner de la home (con su tarjeta de ayuda) ---------- */

  var waFlotante = $('.wa-flotante');
  var ayuda = $('.hero') || $('.ayuda');
  if (waFlotante && ayuda && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      waFlotante.classList.toggle('is-oculto', en[0].isIntersecting);
    }).observe(ayuda);
  }

  /* ---------- "¿Sabías que…?" de la home: un dato por vez ---------- */

  $$('[data-sabias]').forEach(function (caja) {
    var items = $$('[data-sabia]', caja);
    var puntos = $$('[data-sabia-punto]', caja);
    var lista = $('[aria-live]', caja);
    var ESPERA = 5500;
    var actual = 0;
    var timer = null;
    var detenido = false;
    if (items.length < 2) return;
    // Mientras rota solo, el lector de pantalla no lo anuncia; sí cuando la persona elige un dato
    if (lista) lista.setAttribute('aria-live', 'off');

    // Lugar de cada tarjeta en el mazo: 0 adelante, 1 y 2 asomando detrás, "salida" la que se fue, "fondo" el resto
    function lugar(j) {
      var p = (j - actual + items.length) % items.length;
      if (p < 3) return String(p);
      return p === items.length - 1 ? 'salida' : 'fondo';
    }
    function mostrar(i) {
      actual = (i + items.length) % items.length;
      items.forEach(function (it, j) {
        var activo = j === actual;
        it.setAttribute('data-pos', lugar(j));
        it.classList.toggle('is-activo', activo);
        if (activo) { it.removeAttribute('aria-hidden'); it.removeAttribute('tabindex'); }
        else { it.setAttribute('aria-hidden', 'true'); it.setAttribute('tabindex', '-1'); }
      });
      puntos.forEach(function (p, j) {
        p.classList.toggle('is-activo', j === actual);
        if (j === actual) p.setAttribute('aria-current', 'true'); else p.removeAttribute('aria-current');
      });
      programar();
    }
    function programar() {
      clearTimeout(timer);
      if (!detenido && !menosMovimiento && !document.hidden) timer = setTimeout(function () { mostrar(actual + 1); }, ESPERA);
    }
    function detener(valor) { detenido = valor; programar(); }

    function elegir(i) {
      if (lista) lista.setAttribute('aria-live', 'polite');
      mostrar(i);
    }
    puntos.forEach(function (p) {
      p.addEventListener('click', function () { elegir(Number(p.getAttribute('data-sabia-punto'))); });
    });
    var anterior = $('[data-sabia-anterior]', caja);
    var siguiente = $('[data-sabia-siguiente]', caja);
    if (anterior) anterior.addEventListener('click', function () { elegir(actual - 1); });
    if (siguiente) siguiente.addEventListener('click', function () { elegir(actual + 1); });
    caja.addEventListener('mouseenter', function () { detener(true); });
    caja.addEventListener('mouseleave', function () { detener(false); });
    caja.addEventListener('focusin', function () { detener(true); });
    caja.addEventListener('focusout', function (e) { if (!caja.contains(e.relatedTarget)) detener(false); });
    document.addEventListener('visibilitychange', programar);
    programar();
  });

  /* ---------- aparición al hacer scroll ---------- */

  var revelar = $$('[data-revelar]');
  if (!('IntersectionObserver' in window) || menosMovimiento) {
    revelar.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var obs = new IntersectionObserver(function (entradas) {
      var n = 0;
      entradas.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.style.transitionDelay = Math.min(n++ * 70, 350) + 'ms';
        en.target.classList.add('is-visible');
        obs.unobserve(en.target);
        setTimeout(function () { en.target.style.transitionDelay = ''; }, 1200);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revelar.forEach(function (el) { obs.observe(el); });
  }
})();
