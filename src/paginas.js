// Páginas del sitio. Cada una devuelve los datos que usa layout().
const P = require('./plantillas');
const { D, sitio, esc, t, wa, mapsBusqueda, telHref, foto, chip, boton, icono, ficha } = P;

// ---------- Home ----------

function home() {
  // ---- Banner: pantalla completa, se desliza solo, con parallax ----
  const slides = D.slides.map((s, i) => `
      <article class="hero__slide${i === 0 ? ' is-activo' : ''}" data-slide aria-roledescription="diapositiva" aria-label="${i + 1} de ${D.slides.length}"${i === 0 ? '' : ' aria-hidden="true"'}>
        <div class="hero__imagen" data-slide-img>
          ${s.video
            ? `<video class="hero__fondo" autoplay muted loop playsinline poster="/img/${s.img}.jpg"><source src="${esc(s.video)}" type="video/mp4"></video>`
            : foto(s.img, '', { sizes: '100vw', clase: 'hero__fondo', eager: i === 0 })}
        </div>
        <div class="hero__velo" aria-hidden="true"></div>
        <div class="contenedor hero__contenido">
          <div class="hero__texto">
            ${chip(s.eyebrow, 'chip--vidrio')}
            <h2 class="hero__titulo">${esc(s.titulo)} <em>${esc(s.acento)}</em></h2>
            <p>${esc(s.texto)}</p>
            ${boton(s.boton.texto, s.boton.href, { variante: 'claro', ico: 'flecha', attrs: i === 0 ? '' : 'tabindex="-1"' })}
          </div>
        </div>
      </article>`).join('');

  const hero = `
<section class="hero" aria-label="Presentación">
  <h1 class="solo-lector">Parque del Descanso: crematorio y parque cinerario en Tucumán</h1>
  <div class="hero__marco" data-carrusel aria-roledescription="carrusel">
    <div class="hero__capa" data-parallax>${slides}
    </div>
    <div class="hero__pie">
      <div class="contenedor hero__pie-contenedor">
        <div class="hero__pestanas" role="group" aria-label="Elegir diapositiva">${D.slides.map((s, i) => `
          <button type="button" class="hero__pestana${i === 0 ? ' is-activo' : ''}" data-punto="${i}"${i === 0 ? ' aria-current="true"' : ''}>
            <span class="hero__barra" aria-hidden="true"></span>
            <span class="hero__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
            <span class="hero__corto">${esc(s.corto)}</span>
          </button>`).join('')}
        </div>
        <div class="hero__controles">
          <button type="button" class="hero__btn" data-anterior aria-label="Diapositiva anterior">${icono('flechaIzq')}</button>
          <button type="button" class="hero__btn" data-siguiente aria-label="Diapositiva siguiente">${icono('flecha')}</button>
          <button type="button" class="hero__btn" data-pausa aria-label="Pausar el carrusel">${icono('pausa', 'ico-pausa')}${icono('play', 'ico-play')}</button>
        </div>
      </div>
    </div>
  </div>
  <div class="contenedor hero__ayuda-marco">
    <aside class="ayuda" aria-label="Atención 24 horas">
      <span class="ayuda__ico">${icono('reloj')}</span>
      <div class="ayuda__texto"><strong>¿Necesitás asistencia ahora?</strong><span>Te atendemos las 24 h, los 365 días del año</span></div>
      <div class="ayuda__acciones">
        <a class="ayuda__btn" href="${sitio.telefono.href}" aria-label="Llamar al ${esc(sitio.telefono.texto)}">${icono('telefono')}<span>Llamar</span></a>
        <a class="ayuda__btn ayuda__btn--wa" href="${wa('Hola, necesito ayuda.')}" target="_blank" rel="noopener">${icono('whatsapp')}<span>WhatsApp</span></a>
      </div>
    </aside>
  </div>
</section>`;

  // ---- Nuestras categorías y servicios: servicios por un lado, productos por el otro ----
  const subgrupos = (f) => (f.grupos
    ? `<span class="oferta-card__lista">${f.grupos.map((g) => `<span>${esc(g.nombre)} <small>${g.productos.length}</small></span>`).join('')}</span>`
    : f.productos
      ? `<span class="oferta-card__lista">${f.productos.map((s) => `<span>${esc(ficha(s).nombre)}</span>`).join('')}</span>`
      : '');
  const tarjetaOferta = (slug, ancho) => {
    const f = ficha(slug);
    return `
        <a class="oferta-card${ancho ? ' oferta-card--ancha' : ''}" href="${f.ruta}">
          <span class="oferta-card__foto">${foto(f.img, '', { sizes: ancho ? '(max-width: 900px) 100vw, 70vw' : '(max-width: 900px) 100vw, 35vw' })}</span>
          <span class="oferta-card__velo" aria-hidden="true"></span>
          <span class="oferta-card__ico" aria-hidden="true">${icono(f.icono)}</span>
          <span class="oferta-card__info">
            <span class="oferta-card__nombre">${esc(f.nombre)}</span>
            <span class="oferta-card__texto">${esc(f.resumen)}</span>
            ${subgrupos(f)}
            <span class="oferta-card__boton">Conocer más ${icono('flecha')}</span>
          </span>
        </a>`;
  };
  const grupoOferta = (num, titulo, bajada, slugs) => `
      <div class="oferta__grupo" data-revelar>
        <div class="oferta__cabeza">
          <span class="oferta__num">${num}</span>
          <h3 class="oferta__titulo">${esc(titulo)}</h3>
          <p>${esc(bajada)}</p>
        </div>
        <div class="oferta__tarjetas${slugs.length === 1 ? ' oferta__tarjetas--una' : ''}">${slugs.map((s) => tarjetaOferta(s, slugs.length === 1)).join('')}
        </div>
      </div>`;

  const ofertaSec = `
<section class="seccion" aria-labelledby="t-oferta" id="oferta">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-oferta', eyebrow: 'Qué ofrecemos', titulo: 'Nuestras categorías *y servicios*', texto: 'Lo separamos en dos para que sea fácil de entender: los servicios, que realizamos para tu familia, y los productos, que son los lugares del parque donde descansan las cenizas.' })}
    <div class="oferta">
      ${grupoOferta('01', 'Servicios', 'Lo que hacemos para tu familia: la cremación y las salas velatorias para la despedida.', D.oferta.servicios)}
      ${grupoOferta('02', 'Productos', 'Los lugares del parque cinerario donde descansan las cenizas: parcelas, cinerarios y columbarios.', D.oferta.productos)}
    </div>
  </div>
</section>`;

  // ---- Lo más visitado este mes ----
  const productos = `
<section class="seccion seccion--pegada" aria-labelledby="t-productos" id="mas-visitado">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-productos', eyebrow: 'Destacados del mes', titulo: 'Lo más visitado *este mes*', texto: 'Cada opción con su precio de referencia. Para contratar, acercate a cualquiera de nuestros puntos de venta.', link: ['Ver todos los productos y servicios', '/productos-y-servicios/'] })}
    <div class="bento-productos">
      ${D.productosDestacados.map((s, i) => P.tarjetaProducto(s, { grande: i === 0, texto: true, sizes: i === 0 ? '(max-width: 760px) 100vw, 66vw' : '(max-width: 760px) 100vw, 33vw' })).join('')}
    </div>
  </div>
</section>`;

  // ---- Cifras y datos de interés (estilo portada de laliste) ----
  const pc = D.parqueCinerario;
  const nOpciones = pc.grupos.reduce((a, g) => a + g.productos.length, 0);
  const nPreguntas = D.preguntas.reduce((a, g) => a + g.items.length, 0);
  const localidades = [...new Set(D.puntosDeVenta.map((p) => p.localidad))];
  const listaLocalidades = localidades.length > 1 ? localidades.slice(0, -1).join(', ') + ' y ' + localidades[localidades.length - 1] : localidades[0];
  const nSabias = D.cifras.sabias.length;
  const acceso = (tono, href, ico, titulo, texto) => `
        <li><a class="acceso tono-${tono}" href="${href}"><span class="acceso__ico">${icono(ico)}</span><span class="acceso__texto"><strong>${titulo}</strong><small>${texto}</small></span>${icono('flecha')}</a></li>`;

  // Un solo panel que entra en una pantalla: números a la izquierda, "¿Sabías que…?" a la derecha y accesos útiles abajo
  const cifras = `
<section class="seccion seccion--pegada cifras-sec" aria-labelledby="t-cifras">
  <div class="contenedor">
    <div class="cifras" data-revelar>
      <div class="cifras__texto">
        <p class="cifras__sello"><span class="cifras__puntos" aria-hidden="true"><i></i><i></i><i></i></span>Primero en el NOA, único en Tucumán</p>
        <h2 class="cifras__titulo" id="t-cifras">${t('La cremación, *en números*')}</h2>
        <p class="cifras__bajada">Información clara para conocer la cremación y decidir con tranquilidad.</p>
        <ul class="cifras__numeros">
          ${D.cifras.numeros.map((n) => `<li class="cifra"><span class="cifra__valor${n.valor ? '' : ' cifra__valor--pendiente'}">${n.valor ? esc(n.valor) : 'Dato a confirmar'}</span><span class="cifra__etiqueta">${esc(n.etiqueta)}</span></li>`).join('')}
          <li class="cifra"><span class="cifra__valor">${nOpciones}</span><span class="cifra__etiqueta">opciones para que descansen las cenizas</span></li>
        </ul>
      </div>
      <div class="sabias" data-sabias>
        <div class="sabias__mazo" aria-live="polite">${D.cifras.sabias.map((s, i) => `
          <a class="sabias__item${i === 0 ? ' is-activo' : ''}" href="${s.href}" data-pos="${i < 3 ? i : (i === nSabias - 1 ? 'salida' : 'fondo')}"${i === 0 ? '' : ' aria-hidden="true" tabindex="-1"'} data-sabia>
            <span class="sabias__foto">${foto(s.img, '', { sizes: '(max-width: 900px) 100vw, 45vw' })}</span>
            <span class="sabias__texto">
              <span class="sabias__chip">¿Sabías que…? <small>${i + 1} de ${nSabias}</small></span>
              <span class="sabias__frase">${esc(s.texto)}</span>
              <span class="sabias__mas">Conocer más ${icono('flecha')}</span>
            </span>
          </a>`).join('')}
        </div>
        <div class="sabias__controles">
          <button type="button" class="sabias__btn" data-sabia-anterior aria-label="Dato anterior">${icono('flechaIzq')}</button>
          <div class="sabias__puntos" role="group" aria-label="Elegir dato">${D.cifras.sabias.map((_, i) => `<button type="button" class="sabias__punto${i === 0 ? ' is-activo' : ''}" data-sabia-punto="${i}" aria-label="Dato ${i + 1}"${i === 0 ? ' aria-current="true"' : ''}></button>`).join('')}</div>
          <button type="button" class="sabias__btn" data-sabia-siguiente aria-label="Dato siguiente">${icono('flecha')}</button>
        </div>
      </div>
      <ul class="cifras__accesos" aria-label="Información útil">${acceso('sand', sitio.telefono.href, 'reloj', 'Atención 24 h', 'Los 365 días, por teléfono o WhatsApp')}${acceso('sage', '/puntos-de-venta/', 'pin', `${D.puntosDeVenta.length} puntos de venta`, `En ${esc(listaLocalidades)}`)}${acceso('mist', '/preguntas-frecuentes/', 'info', 'Preguntas frecuentes', `${nPreguntas} respuestas sobre la cremación`)}
      </ul>
    </div>
  </div>
</section>`;

  // ---- Por qué las familias eligen la cremación ----
  const valor = `
<section class="seccion" aria-labelledby="t-valor" id="propuesta">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-valor', eyebrow: 'Cinco razones', titulo: 'Por qué las familias *eligen la cremación*', texto: 'Libertad, certeza, simplicidad, entorno y economía: cinco razones para elegir la cremación en Parque del Descanso.' })}
    <div class="bento-valor">
      ${D.propuestaValor.map((v) => `
      <article class="valor valor--${v.id} tono-${v.tono}${v.destacado ? ' valor--destacado' : ''}${v.img ? ' valor--foto' : ''}" data-revelar>
        ${v.img ? `<span class="valor__foto">${foto(v.img, '', { sizes: '(max-width: 760px) 100vw, 33vw' })}</span><span class="valor__velo" aria-hidden="true"></span>` : ''}
        <span class="valor__ico">${icono(v.icono)}</span>
        ${v.destacado ? chip('Primer crematorio de Argentina con salas de espera con ventanales', 'chip--vidrio') : ''}
        <h3 class="valor__titulo">${esc(v.titulo)}</h3>
        <div class="valor__texto">${P.parrafos(v.texto)}</div>
      </article>`).join('')}
    </div>
  </div>
</section>`;

  const testimonios = D.testimonios.length
    ? `<div class="testimonios" data-revelar>${D.testimonios.map((x) => `
        <figure class="testimonio">${icono('comillas')}<blockquote>${esc(x.texto)}</blockquote><figcaption><strong>${esc(x.nombre)}</strong>${x.detalle ? `<span>${esc(x.detalle)}</span>` : ''}</figcaption></figure>`).join('')}</div>`
    : `<div class="testimonio-invitacion" data-revelar>
        <span class="testimonio-invitacion__ico">${icono('comillas')}</span>
        <div>
          <p class="testimonio-invitacion__titulo">Tu experiencia puede acompañar a otra familia</p>
          <p>Si te acompañamos en una despedida y querés contarnos cómo fue, tus palabras pueden ayudar a otras familias a decidir con tranquilidad.</p>
        </div>
        ${boton('Compartir mi experiencia', wa('Hola, quiero compartir mi experiencia con Parque del Descanso.'), { variante: 'borde', ico: 'whatsapp', externo: true })}
      </div>`;

  const testimoniosSec = `
<section class="seccion seccion--pegada" aria-labelledby="t-testimonios">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-testimonios', eyebrow: 'Testimonios', titulo: 'Testimonios de las familias *que acompañamos*', texto: 'Compartimos lo que nos cuentan las familias que acompañamos en su despedida.' })}
    ${testimonios}
  </div>
</section>`;

  return {
    ruta: '/', titulo: 'Inicio', descripcion: sitio.descripcion, claseBody: 'pagina-home',
    cuerpo: hero + ofertaSec + productos + cifras + valor + testimoniosSec + P.bandaContacto(),
  };
}

// ---------- Productos y servicios ----------

function productosYServicios() {
  const pc = D.parqueCinerario; const sv = D.salasVelatorias;
  const cuerpo = P.cabezaPagina({
    migas: [['Productos y servicios', '/productos-y-servicios/']],
    eyebrow: 'Productos y servicios', titulo: 'Productos y *servicios*',
    lead: 'Los servicios son lo que hacemos para tu familia: la cremación y las salas velatorias. Los productos son los lugares del parque cinerario donde descansan las cenizas. Todos con su precio de referencia.',
    acciones: boton('Ver servicios', '#servicios', { variante: 'oscuro', ico: 'flecha' }) + boton('Ver productos', '#productos', { variante: 'borde', ico: 'flecha' }) + boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'borde', ico: 'pin' }),
  }) + `
<div class="contenedor" id="servicios">
  <div class="division" data-revelar>
    <span class="division__num">01</span>
    <div><h2 class="division__titulo">Servicios</h2><p>Lo que hacemos para tu familia: la cremación y las salas velatorias para la despedida.</p></div>
  </div>
</div>
<section class="seccion seccion--pegada" aria-labelledby="t-servicio">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-servicio', eyebrow: 'Servicio', titulo: 'Cremación' })}
    <div class="destacado-horizontal" data-revelar>
      <a class="destacado-horizontal__foto" href="/cremacion/" tabindex="-1" aria-hidden="true">${foto(D.cremacion.img, '', { sizes: '(max-width: 900px) 100vw, 50vw' })}</a>
      <div class="destacado-horizontal__texto">
        <span class="categoria__ico">${icono('cremacion')}</span>
        <h3 class="titulo-m"><a href="/cremacion/">Cremación</a></h3>
        <p>${esc(D.cremacion.intro)}</p>
        <p class="destacado-horizontal__precio"><small>Precio de referencia</small> desde ${esc(D.cremacion.precios[0].valor)}</p>
        ${boton('Conocer el servicio', '/cremacion/', { variante: 'oscuro', ico: 'flecha' })}
      </div>
    </div>
  </div>
</section>
<section class="seccion seccion--pegada" aria-labelledby="t-salas">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-salas', eyebrow: 'Servicio', titulo: 'Salas *velatorias*', texto: sv.resumen, link: ['Ver salas velatorias', sv.ruta] })}
    <div class="grilla-opciones grilla-opciones--dos">${sv.productos.map(P.tarjetaOpcion).join('')}</div>
  </div>
</section>
<div class="contenedor" id="productos">
  <div class="division" data-revelar>
    <span class="division__num">02</span>
    <div><h2 class="division__titulo">Productos</h2><p>Los lugares del parque cinerario donde descansan las cenizas: parcelas, cinerarios y columbarios.</p></div>
  </div>
</div>
<section class="seccion seccion--pegada" aria-labelledby="t-producto">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-producto', eyebrow: 'Producto', titulo: 'Parque *cinerario*', texto: pc.resumen, link: ['Ver el parque cinerario', pc.ruta] })}
    ${pc.grupos.map((g) => `
    <div class="grupo">
      <h3 class="grupo__titulo">${esc(g.nombre)} <span>${g.productos.length}</span></h3>
      <div class="grilla-opciones">${g.productos.map(P.tarjetaOpcion).join('')}</div>
    </div>`).join('')}
  </div>
</section>` + P.bandaContacto();
  return {
    ruta: '/productos-y-servicios/', titulo: 'Productos y servicios', migas: [['Productos y servicios', '/productos-y-servicios/']],
    descripcion: 'Cremación, parcelas Nido y Natural, cinerarios Los Colibríes, Tierra, Agua y Bosque, columbarios y salas velatorias en Parque del Descanso, Tucumán. Precios de referencia.',
    cuerpo,
  };
}

// ---------- Cremación ----------

function cremacion() {
  const c = D.cremacion;
  const migas = [['Productos y servicios', '/productos-y-servicios/'], ['Cremación', '/cremacion/']];
  const faqCremacion = D.preguntas[0].items.slice(0, 4);
  const cuerpo = P.cabezaPagina({
    migas, eyebrow: 'Servicio', titulo: 'La *cremación*', lead: c.intro,
    acciones: boton('Consultar por WhatsApp', wa('Hola, quiero consultar por el servicio de cremación.'), { variante: 'wa', ico: 'whatsapp', externo: true }) + boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'borde', ico: 'pin' }),
    img: c.img, imgAlt: 'Edificio del crematorio de Parque del Descanso, rodeado de pastizales',
  }) + `
<section class="seccion" aria-labelledby="t-por-que">
  <div class="contenedor">
    <div class="dos-columnas">
      <div class="dos-columnas__lateral" data-revelar>
        ${chip('Por qué la cremación')}
        <h2 class="titulo-l" id="t-por-que">${t('*Tranquilidad*, certeza y economía')}</h2>
      </div>
      <div class="pila">
        <article class="bloque tono-sage" data-revelar>
          <span class="bloque__ico">${icono('escudo')}</span>
          <h3 class="titulo-s">Tranquilidad y seguridad</h3>
          ${P.parrafos(c.tranquilidad)}
        </article>
        <article class="bloque tono-sand" data-revelar>
          <span class="bloque__ico">${icono('economia')}</span>
          <h3 class="titulo-s">Una decisión más económica</h3>
          <p>${esc(c.economia)}</p>
        </article>
      </div>
    </div>
  </div>
</section>
<section class="seccion seccion--pegada" aria-labelledby="t-certeza">
  <div class="contenedor">
    <div class="certeza" data-revelar>
      <div class="certeza__texto">
        ${chip('Certeza', 'chip--oscuro')}
        <h2 class="titulo-l" id="t-certeza">${t('Acompañar el proceso, *si así lo deseás*')}</h2>
        ${P.parrafos(c.certeza)}
      </div>
      <div class="certeza__foto">${foto('parque-campo','Salas de espera del crematorio, rodeadas de naturaleza', { sizes: '(max-width: 900px) 100vw, 45vw' })}<span class="certeza__sello">${icono('certeza')}<span>Primer crematorio de Argentina con salas de espera con ventanales</span></span></div>
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-proceso">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-proceso', eyebrow: 'Video', titulo: 'Proceso de la *cremación*', texto: 'Conocé cómo es el proceso en Parque del Descanso.' })}
    <div class="video" data-video="${esc(sitio.videoCremacion)}" data-revelar>
      ${foto('parque-pastos', '', { sizes: '(max-width: 1240px) 100vw, 1180px', clase: 'video__poster' })}
      <button type="button" class="video__play" aria-label="Reproducir el video Proceso de la cremación">${icono('play')}<span>Ver el video</span></button>
    </div>
  </div>
</section>
<section class="seccion seccion--pegada" aria-labelledby="t-precio">
  <div class="contenedor">
    <div class="precio-banda" data-revelar>
      <div>
        ${chip('Precio de referencia')}
        <h2 class="titulo-m" id="t-precio">Cremación: desde ${esc(c.precios[0].valor)}</h2>
        <p>Podés contratarla en cualquiera de nuestros puntos de venta. Si tenés dudas, te atendemos las 24 horas.</p>
      </div>
      <div class="acciones">
        ${boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'oscuro', ico: 'pin' })}
        ${boton('Consultar por WhatsApp', wa('Hola, quiero consultar por el servicio de cremación.'), { variante: 'wa', ico: 'whatsapp', externo: true })}
      </div>
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-despues">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-despues', eyebrow: 'Productos del parque', titulo: 'Después de la cremación, *el parque*', texto: 'Distintas formas de disponer las cenizas en la naturaleza.', link: ['Ver el parque cinerario', '/parque-cinerario/'] })}
    <div class="grilla-opciones">${['parcela-nido', 'cinerario-los-colibries', 'columbario'].map(P.tarjetaOpcion).join('')}</div>
  </div>
</section>
<section class="seccion seccion--pegada" aria-labelledby="t-faq-crem">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-faq-crem', eyebrow: 'Preguntas frecuentes', titulo: 'Preguntas sobre *la cremación*', link: ['Ver todas las preguntas', '/preguntas-frecuentes/'] })}
    <div class="faq">${faqCremacion.map(pregunta).join('')}</div>
  </div>
</section>` + P.bandaContacto({ waTexto: 'Hola, quiero consultar por el servicio de cremación.' });

  return {
    ruta: '/cremacion/', titulo: 'Cremación', migas, waTexto: 'Hola, quiero consultar por el servicio de cremación.', ogImg: c.img,
    descripcion: `Cremación en Tucumán: cremaciones individuales y salas de espera con ventanales para presenciar el proceso. Precio de referencia desde ${c.precios[0].valor}.`,
    cuerpo,
  };
}

// ---------- Parque cinerario ----------

function parqueCinerario() {
  const pc = D.parqueCinerario;
  const migas = [['Productos y servicios', '/productos-y-servicios/'], ['Parque cinerario', pc.ruta]];
  const todos = pc.grupos.flatMap((g) => g.productos);
  const comparador = `
<div class="comparador" data-revelar>
  <table>
    <caption class="solo-lector">Comparación de las opciones del parque cinerario</caption>
    <thead><tr><th scope="col">Opción</th><th scope="col">Tipo</th><th scope="col">Sector</th><th scope="col">Capacidad</th><th scope="col">Precio de referencia</th><th scope="col"><span class="solo-lector">Ver</span></th></tr></thead>
    <tbody>
      ${todos.map((s) => { const f = ficha(s); return `<tr>
        <th scope="row"><a href="${f.ruta}"><span class="comparador__ico tono-${f.tono}">${icono(f.icono)}</span>${esc(f.nombre)}</a></th>
        <td data-titulo="Tipo">${esc(f.grupo)}</td>
        <td data-titulo="Sector">${esc(f.sector)}</td>
        <td data-titulo="Capacidad">${esc(f.capacidad || '')}</td>
        <td data-titulo="Precio">${f.precios.map((p) => `<span class="comparador__precio">${f.precios.length > 1 ? `<small>${esc(p.etiqueta.replace(/^Sector(es)? /, ''))}</small>` : ''}${esc(p.valor)}</span>`).join('')}</td>
        <td><a class="circulo circulo--chico" href="${f.ruta}" aria-label="Ver ${esc(f.nombre)}">${icono('flecha')}</a></td>
      </tr>`; }).join('')}
    </tbody>
  </table>
</div>`;

  const cuerpo = P.cabezaPagina({
    migas, eyebrow: 'Primer parque cinerario de Tucumán', titulo: 'Parque *cinerario*',
    lead: 'Parcelas, cinerarios y columbarios para disponer las cenizas en un entorno natural, entre árboles, plantas, tierra y agua.',
    acciones: boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'oscuro', ico: 'pin' }) + boton('Comparar opciones', '#comparar', { variante: 'borde', ico: 'columbario' }),
    img: pc.img, imgAlt: 'Pastizales nativos del parque cinerario',
  }) + `
<section class="seccion seccion--pegada" aria-labelledby="t-motivos">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-motivos', eyebrow: 'Motivos de las familias', titulo: 'Una opción *natural*', texto: pc.intro })}
    <div class="motivos">${pc.motivos.map((m) => `
      <article class="motivo" data-revelar><span class="motivo__ico">${icono(m.icono)}</span><h3 class="titulo-s">${esc(m.titulo)}</h3><p>${esc(m.texto)}</p></article>`).join('')}
    </div>
  </div>
</section>
${pc.grupos.map((g) => `
<section class="seccion seccion--pegada" aria-labelledby="t-${g.id}" id="${g.id}">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-' + g.id, eyebrow: `${g.productos.length} ${g.productos.length === 1 ? 'opción' : 'opciones'}`, titulo: g.nombre })}
    <div class="grilla-opciones${g.productos.length === 2 ? ' grilla-opciones--dos' : ''}${g.productos.length === 4 ? ' grilla-opciones--cuatro' : ''}${g.productos.length === 1 ? ' grilla-opciones--una' : ''}">${g.productos.map(P.tarjetaOpcion).join('')}</div>
  </div>
</section>`).join('')}
<section class="seccion" aria-labelledby="t-comparar" id="comparar">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-comparar', eyebrow: 'Comparador', titulo: 'Todas las opciones, *lado a lado*', texto: 'Sector, capacidad y precio de referencia de cada forma de disposición de cenizas, para decidir con tiempo y tranquilidad.' })}
    ${comparador}
    <div class="centrado" data-revelar>${boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'oscuro', ico: 'pin' })}</div>
  </div>
</section>` + P.bandaContacto({ waTexto: 'Hola, quiero consultar por el parque cinerario.' });

  return {
    ruta: pc.ruta, titulo: 'Parque cinerario', migas, waTexto: 'Hola, quiero consultar por el parque cinerario.', ogImg: pc.img,
    descripcion: 'Primer parque cinerario de Tucumán: parcelas Nido y Natural, cinerarios Los Colibríes, Tierra, Agua y Bosque y columbarios. Sin gastos mensuales.',
    cuerpo,
  };
}

// ---------- Salas velatorias ----------

function salasVelatorias() {
  const sv = D.salasVelatorias;
  const migas = [['Productos y servicios', '/productos-y-servicios/'], ['Salas velatorias', sv.ruta]];
  const cuerpo = P.cabezaPagina({
    migas, eyebrow: 'Servicio', titulo: 'Salas *velatorias*', lead: sv.intro,
    acciones: boton('Consultar por WhatsApp', wa('Hola, quiero consultar por las salas velatorias.'), { variante: 'wa', ico: 'whatsapp', externo: true }) + boton('Contratar en un punto de venta', '/puntos-de-venta/', { variante: 'borde', ico: 'pin' }),
    img: 'sala-living', imgAlt: 'Living de una sala velatoria de Parque del Descanso',
  }) + `
<section class="seccion seccion--pegada" aria-labelledby="t-salas">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-salas', eyebrow: 'Salas', titulo: 'Dos salas *dentro del parque*', texto: 'Rodeadas de naturaleza, con atención permanente del personal.' })}
    <div class="salas">${sv.productos.map((s) => { const f = ficha(s); return `
      <article class="sala" data-revelar>
        <a class="sala__foto" href="${f.ruta}" tabindex="-1" aria-hidden="true">${foto(f.img, '', { sizes: '(max-width: 900px) 100vw, 50vw' })}</a>
        <div class="sala__cuerpo">
          <h3 class="titulo-m"><a href="${f.ruta}">${esc(f.nombre)}</a></h3>
          <p>${esc(f.descripcion[0])}</p>
          <ul class="lista-check">${f.caracteristicas.slice(0, 4).map((c) => `<li>${icono('check')}${esc(c)}</li>`).join('')}</ul>
          <div class="opcion__pie">
            <span class="opcion__precio"><small>Precio de referencia</small>${esc(f.precio)}</span>
            ${boton('Ver la sala', f.ruta, { variante: 'oscuro', ico: 'flecha', chico: true })}
          </div>
        </div>
      </article>`; }).join('')}
    </div>
  </div>
</section>` + P.bandaContacto({ waTexto: 'Hola, quiero consultar por las salas velatorias.' });

  return {
    ruta: sv.ruta, titulo: 'Salas velatorias', migas, waTexto: 'Hola, quiero consultar por las salas velatorias.', ogImg: 'sala-las-acacias',
    descripcion: 'Salas velatorias Las Acacias y Los Alisos dentro de Parque del Descanso, Tucumán: cafetería, pantallas led, climatización y atención permanente. Precio de referencia $ 28.000.',
    cuerpo,
  };
}

// ---------- Detalle de producto ----------

function detalleProducto(slug) {
  const f = ficha(slug);
  const padre = f.padre === 'salas-velatorias' ? D.salasVelatorias : D.parqueCinerario;
  const migas = [['Productos y servicios', '/productos-y-servicios/'], [padre.nombre, padre.ruta], [f.nombre, f.ruta]];
  const waTexto = `Hola, quiero consultar por ${f.nombre}.`;
  const hermanos = (f.padre === 'salas-velatorias' ? padre.productos : padre.grupos.flatMap((g) => g.productos)).filter((s) => s !== slug);
  const otros = f.padre === 'salas-velatorias' ? hermanos : hermanos.sort((a, b) => (D.productos[b].grupo === f.grupo) - (D.productos[a].grupo === f.grupo)).slice(0, 3);
  const corto = f.nombreCorto || f.nombre;
  const titulo = f.nombre !== corto && f.nombre.endsWith(corto) ? `${f.nombre.slice(0, -corto.length)}*${corto}*` : `*${f.nombre}*`;

  const cuerpo = P.cabezaPagina({
    migas, eyebrow: f.grupo === 'Salas' ? 'Sala velatoria' : f.grupo.replace(/s$/, ''), titulo,
    lead: f.resumen,
    acciones: `<p class="cabeza__sector">${icono('pin')}${esc(f.sector)}</p>${f.precio ? `<p class="cabeza__precio">Precio de referencia: <strong>${esc(f.precio)}</strong></p>` : ''}`,
    img: f.img, imgAlt: f.nombre,
  }) + `
<section class="seccion seccion--pegada" aria-label="Detalle de ${esc(f.nombre)}">
  <div class="contenedor">
    <div class="detalle">
      <div class="detalle__texto" data-revelar>
        <h2 class="titulo-m">Cómo es</h2>
        <div class="prosa">${P.parrafos(f.descripcion)}</div>
        <h2 class="titulo-m">Incluye</h2>
        <ul class="lista-check lista-check--grande">${f.caracteristicas.map((c) => `<li>${icono('check')}${esc(c)}</li>`).join('')}</ul>
      </div>
      ${P.cajaPrecio(f.precios, { waTexto, nombre: f.nombre })}
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-otras">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-otras', eyebrow: padre.nombre, titulo: f.padre === 'salas-velatorias' ? 'La otra *sala*' : 'Otras opciones *del parque*', link: [`Ver ${padre.nombre.toLowerCase()}`, padre.ruta] })}
    <div class="grilla-opciones${otros.length === 1 ? ' grilla-opciones--una' : ''}">${otros.map(P.tarjetaOpcion).join('')}</div>
  </div>
</section>` + P.bandaContacto({ waTexto });

  return {
    ruta: f.ruta, titulo: f.nombre, migas, waTexto, ogImg: f.img,
    descripcion: `${f.nombre} en Parque del Descanso, Tucumán (${f.sector}). ${f.resumen} Precio de referencia ${f.precio}.`,
    cuerpo,
  };
}

// ---------- Puntos de venta ----------

function puntosDeVenta() {
  const localidades = [...new Set(D.puntosDeVenta.map((p) => p.localidad))];
  const tarjetas = D.puntosDeVenta.map((p) => {
    const buscar = [p.nombre, p.direccion, p.localidad].join(' ').toLowerCase();
    return `
      <article class="punto" data-item data-localidad="${esc(p.localidad)}" data-buscar="${esc(buscar)}">
        <h3 class="punto__nombre">${esc(p.nombre)}</h3>
        <ul class="punto__datos">
          <li>${icono('pin')}<span>${esc(p.direccion)}<br><small>${esc(p.localidad)}</small></span></li>
          <li>${icono('telefono')}<span>${p.telefonos.map((tel) => `<a href="${telHref(tel)}">${esc(tel)}</a>`).join('<br>')}</span></li>
          ${p.email ? `<li>${icono('mail')}<span><a href="mailto:${esc(p.email)}">${esc(p.email)}</a></span></li>` : ''}
          ${p.web ? `<li>${icono('web')}<span><a href="${esc(p.web)}" target="_blank" rel="noopener">${esc(p.web.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a></span></li>` : ''}
        </ul>
        <a class="punto__llegar" href="${mapsBusqueda(`${p.direccion}, ${p.localidad}, Tucumán`)}" target="_blank" rel="noopener">${icono('pin')}Cómo llegar</a>
      </article>`;
  }).join('');

  const cuerpo = P.cabezaPagina({
    migas: [['Puntos de venta', '/puntos-de-venta/']], eyebrow: `${D.puntosDeVenta.length} puntos de venta`, titulo: 'Puntos de *venta*',
    lead: 'Para acceder a nuestros servicios podés hacerlo por medio de los siguientes puntos de venta.',
    acciones: boton('Consultar por WhatsApp', wa('Hola, quiero saber dónde contratar sus servicios.'), { variante: 'wa', ico: 'whatsapp', externo: true }),
  }) + `
<section class="seccion seccion--pegada" aria-label="Listado de puntos de venta">
  <div class="contenedor">
    <div class="filtro" data-filtro>
      <label class="buscador">${icono('buscar')}<span class="solo-lector">Buscar por nombre, dirección o localidad</span><input type="search" placeholder="Buscar por nombre, dirección o localidad" data-filtro-texto></label>
      <div class="filtro__chips" role="group" aria-label="Filtrar por localidad">
        <button type="button" class="filtro__chip is-activo" data-filtro-localidad="" aria-pressed="true">Todas</button>
        ${localidades.map((l) => `<button type="button" class="filtro__chip" data-filtro-localidad="${esc(l)}" aria-pressed="false">${esc(l)}</button>`).join('')}
      </div>
      <p class="filtro__conteo" data-filtro-conteo aria-live="polite">${D.puntosDeVenta.length} puntos de venta</p>
      <div class="puntos" data-filtro-lista>${tarjetas}</div>
      <p class="filtro__vacio" data-filtro-vacio hidden>No encontramos puntos de venta con esa búsqueda. Probá con otra localidad o escribinos por <a href="${wa('Hola, quiero saber dónde contratar sus servicios.')}" target="_blank" rel="noopener">WhatsApp</a>.</p>
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-prevision">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-prevision', eyebrow: 'Previsión', titulo: '¿Querés contar con el *resguardo* de nuestros servicios?', texto: 'Podés obtenerlos por medio de:' })}
    <div class="prevision">${D.prevision.map((x, i) => `
      <a class="prevision__item tono-${i ? 'mist' : 'sage'}" href="${x.href}" target="_blank" rel="noopener" data-revelar>
        <span class="categoria__ico">${icono('escudo')}</span>
        <span class="prevision__nombre">${esc(x.nombre)}</span>
        <span class="prevision__texto">${esc(x.texto)}</span>
        <span class="categoria__flecha" aria-hidden="true">${icono('flechaDiag')}</span>
      </a>`).join('')}
    </div>
  </div>
</section>`;

  return {
    ruta: '/puntos-de-venta/', titulo: 'Puntos de venta', migas: [['Puntos de venta', '/puntos-de-venta/']], waTexto: 'Hola, quiero saber dónde contratar sus servicios.',
    descripcion: 'Funerarias y empresas de servicios donde contratar la cremación y el parque cinerario de Parque del Descanso en San Miguel de Tucumán, Concepción y Aguilares.',
    cuerpo,
  };
}

// ---------- Preguntas frecuentes ----------

function pregunta(x) {
  return `
      <details class="pregunta" data-item data-buscar="${esc((x.p + ' ' + x.r.map((r) => (typeof r === 'string' ? r : r.lista.join(' '))).join(' ')).toLowerCase())}">
        <summary><span>${esc(x.p)}</span><span class="pregunta__signo" aria-hidden="true"></span></summary>
        <div class="pregunta__respuesta">${P.parrafos(x.r)}</div>
      </details>`;
}

function preguntasFrecuentes() {
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const cuerpo = P.cabezaPagina({
    migas: [['Preguntas frecuentes', '/preguntas-frecuentes/']], eyebrow: 'Preguntas frecuentes', titulo: 'Respuestas para *decidir con tranquilidad*',
    lead: 'Respuestas sobre la cremación, las cenizas, la presencia de la familia y las distintas religiones.',
  }) + `
<section class="seccion seccion--pegada" aria-label="Preguntas">
  <div class="contenedor">
    <div class="faq-layout" data-filtro>
      <aside class="faq-layout__lateral">
        <label class="buscador">${icono('buscar')}<span class="solo-lector">Buscar una pregunta</span><input type="search" placeholder="Buscar una pregunta" data-filtro-texto></label>
        <nav class="faq-temas" aria-label="Temas">${D.preguntas.map((g) => `<a href="#${slug(g.tema)}">${esc(g.tema)} <span>${g.items.length}</span></a>`).join('')}</nav>
        <div class="faq-ayuda tono-sand">
          <p><strong>¿No encontraste tu respuesta?</strong></p>
          <p>Escribinos y te respondemos.</p>
          ${boton('WhatsApp', wa('Hola, tengo una consulta.'), { variante: 'wa', ico: 'whatsapp', externo: true, chico: true })}
        </div>
      </aside>
      <div data-filtro-lista>
        ${D.preguntas.map((g) => `
        <div class="faq-grupo" data-grupo id="${slug(g.tema)}">
          <h2 class="titulo-s">${esc(g.tema)}</h2>
          <div class="faq">${g.items.map(pregunta).join('')}</div>
        </div>`).join('')}
        <p class="filtro__vacio" data-filtro-vacio hidden>No encontramos preguntas con esa búsqueda. Escribinos por <a href="${wa('Hola, tengo una consulta.')}" target="_blank" rel="noopener">WhatsApp</a> y te respondemos.</p>
      </div>
    </div>
  </div>
</section>` + P.bandaContacto();

  const faqLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: D.preguntas.flatMap((g) => g.items).map((x) => ({ '@type': 'Question', name: x.p, acceptedAnswer: { '@type': 'Answer', text: x.r.map((r) => (typeof r === 'string' ? r : r.lista.join(' '))).join(' ') } })),
  };
  return {
    ruta: '/preguntas-frecuentes/', titulo: 'Preguntas frecuentes', migas: [['Preguntas frecuentes', '/preguntas-frecuentes/']], jsonld: [faqLd],
    descripcion: '¿Qué es la cremación? ¿Cuánto dura? ¿Puede presenciarla la familia? ¿Cómo se entregan las cenizas? Respuestas de Parque del Descanso, Tucumán.',
    cuerpo,
  };
}

// ---------- Quiénes somos ----------

function quienesSomos() {
  const cuerpo = P.cabezaPagina({
    migas: [['Quiénes somos', '/quienes-somos/']], eyebrow: 'Quiénes somos', titulo: 'La libertad de *despedir a tu manera*',
    lead: D.quienesSomos[0],
    img: 'parque-sendero', imgAlt: 'Sendero del parque rodeado de vegetación',
  }) + `
<section class="seccion seccion--pegada" aria-label="Nuestra propuesta">
  <div class="contenedor">
    <div class="manifiesto" data-revelar>
      ${D.quienesSomos.slice(1).map((p) => `<p>${esc(p)}</p>`).join('')}
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-lugar">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-lugar', eyebrow: 'El parque', titulo: 'Un lugar rodeado de *naturaleza y silencio*', texto: `${sitio.direccion}, ${sitio.region}.`, link: ['Ver instalaciones', '/instalaciones/'] })}
    <div class="mosaico" data-revelar>
      ${['parque-montanas', 'cinerario-colibries', 'sala-las-acacias', 'espacio-alas'].map((n, i) => `<figure class="mosaico__item mosaico__item--${i + 1}">${foto(n, '', { sizes: '(max-width: 760px) 100vw, 40vw' })}</figure>`).join('')}
    </div>
  </div>
</section>
<section class="seccion seccion--pegada" aria-labelledby="t-valores">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-valores', eyebrow: 'Propuesta de valor', titulo: 'Lo que nos *distingue*' })}
    <div class="valores-mini">${D.propuestaValor.map((v) => `<a class="valor-mini tono-${v.tono}" href="/#propuesta" data-revelar><span class="motivo__ico">${icono(v.icono)}</span><span>${esc(v.titulo)}</span></a>`).join('')}</div>
  </div>
</section>` + P.bandaContacto();
  return {
    ruta: '/quienes-somos/', titulo: 'Quiénes somos', migas: [['Quiénes somos', '/quienes-somos/']], ogImg: 'parque-sendero',
    descripcion: 'En Parque del Descanso trabajamos para brindarte la libertad de despedir a tus seres queridos de la forma en que lo decidan. Crematorio y parque cinerario en Tucumán.',
    cuerpo,
  };
}

// ---------- Términos y condiciones ----------

function terminos() {
  const cuerpo = P.cabezaPagina({
    migas: [['Términos y condiciones', '/terminos-y-condiciones/']], eyebrow: 'Legales', titulo: 'Términos y *condiciones*',
    lead: 'Condiciones y términos generales de uso del sitio de Parque del Descanso.',
  }) + `
<section class="seccion seccion--pegada">
  <div class="contenedor">
    <article class="legal">
      ${D.terminos.map((s) => `${s.titulo ? `<h2>${esc(s.titulo)}</h2>` : ''}${P.parrafos(s.texto)}`).join('')}
    </article>
  </div>
</section>`;
  return {
    ruta: '/terminos-y-condiciones/', titulo: 'Términos y condiciones', migas: [['Términos y condiciones', '/terminos-y-condiciones/']],
    descripcion: 'Términos y condiciones de uso del sitio web de Parque del Descanso, crematorio y parque cinerario en Tucumán.',
    cuerpo,
  };
}

// ---------- Contacto ----------

function datosContacto() {
  const filas = [
    ['telefono', 'Teléfono', `<a href="${sitio.telefono.href}">${esc(sitio.telefono.texto)}</a>`],
    ['whatsapp', 'WhatsApp', `<a href="${wa()}" target="_blank" rel="noopener">Escribinos</a>`],
    ['mail', 'E-mail', `<a href="mailto:${sitio.email}">${esc(sitio.email)}</a>`],
    ['pin', 'Dirección', `<a href="${sitio.mapaLink}" target="_blank" rel="noopener">${esc(sitio.direccion)}<br>${esc(sitio.region)}</a>`],
    ['reloj', 'Horario', esc(sitio.horario)],
  ];
  return `<ul class="datos">${filas.map(([ic, n, v]) => `<li class="dato"><span class="dato__ico">${icono(ic)}</span><span><small>${n}</small>${v}</span></li>`).join('')}</ul>`;
}

function contacto() {
  const cuerpo = P.cabezaPagina({
    migas: [['Contacto', '/contacto/']], eyebrow: 'Contacto', titulo: 'Te ayudamos con *las dudas que tengas*',
    lead: 'Atención las 24 horas, los 365 días del año. Llamanos, escribinos o dejanos tu mensaje.',
  }) + `
<section class="seccion seccion--pegada" aria-label="Datos de contacto y formulario">
  <div class="contenedor">
    <div class="contacto">
      <div class="contacto__datos" data-revelar>
        <h2 class="titulo-s">Información útil</h2>
        ${datosContacto()}
        <div class="contacto__redes">
          <p>Seguinos</p>
          <a href="${sitio.redes.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${icono('facebook')}</a>
          <a href="${sitio.redes.instagram}" target="_blank" rel="noopener" aria-label="Instagram">${icono('instagram')}</a>
          <a href="${sitio.redes.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${icono('youtube')}</a>
        </div>
      </div>
      <div class="contacto__form" data-revelar>
        ${P.formulario({
          tipo: 'contacto', titulo: 'Dejanos tu *mensaje*',
          campos: [
            { nombre: 'nombre', etiqueta: 'Nombre', autocomplete: 'name' },
            { nombre: 'email', etiqueta: 'E-mail', tipo: 'email', requerido: true, autocomplete: 'email' },
            { nombre: 'mensaje', etiqueta: 'Consulta', tipo: 'textarea', requerido: true, ancho: true },
          ],
        })}
      </div>
    </div>
  </div>
</section>
<section class="seccion" aria-labelledby="t-mapa">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-mapa', eyebrow: 'Cómo llegar', titulo: 'Ruta Nacional 9, *km 1326*', texto: 'Tapia, Tucumán. Un lugar alejado de todo centro urbano, rodeado de naturaleza.', link: ['Abrir en Google Maps', sitio.mapaLink] })}
    <div class="mapa" data-revelar><iframe src="${sitio.mapaEmbed}" title="Mapa: cómo llegar a Parque del Descanso" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
  </div>
</section>`;
  return {
    ruta: '/contacto/', titulo: 'Contacto', migas: [['Contacto', '/contacto/']],
    descripcion: `Contacto de Parque del Descanso: teléfono ${sitio.telefono.texto}, WhatsApp y ${sitio.email}. ${sitio.direccion}, Tucumán. ${sitio.horario}.`,
    cuerpo,
  };
}

// ---------- Reclamos ----------

function reclamos() {
  const servicios = ['Cremación', ...D.parqueCinerario.grupos.flatMap((g) => g.productos).map((s) => ficha(s).nombre), 'Salas velatorias', 'Otro'];
  const cuerpo = P.cabezaPagina({
    migas: [['Reclamos', '/reclamos/']], eyebrow: 'Reclamos', titulo: 'Queremos *escucharte*',
    lead: 'Si algo no estuvo a la altura de lo que esperabas, dejanos tu reclamo. Lo leemos con atención y nos comunicamos con vos.',
  }) + `
<section class="seccion seccion--pegada" aria-label="Formulario de reclamos">
  <div class="contenedor">
    <div class="contacto">
      <div class="contacto__datos" data-revelar>
        <h2 class="titulo-s">También podés comunicarte por</h2>
        ${datosContacto()}
      </div>
      <div class="contacto__form" data-revelar>
        ${P.formulario({
          tipo: 'reclamo', titulo: 'Formulario de *reclamo*', boton: 'Enviar reclamo',
          campos: [
            { nombre: 'nombre', etiqueta: 'Nombre y apellido', requerido: true, autocomplete: 'name' },
            { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', autocomplete: 'tel' },
            { nombre: 'email', etiqueta: 'E-mail', tipo: 'email', requerido: true, autocomplete: 'email' },
            { nombre: 'servicio', etiqueta: 'Servicio relacionado', tipo: 'select', opciones: servicios },
            { nombre: 'mensaje', etiqueta: 'Detalle del reclamo', tipo: 'textarea', requerido: true, ancho: true },
          ],
        })}
      </div>
    </div>
  </div>
</section>`;
  return {
    ruta: '/reclamos/', titulo: 'Reclamos', migas: [['Reclamos', '/reclamos/']],
    descripcion: 'Formulario de reclamos de Parque del Descanso. Dejanos tu reclamo y nos comunicamos con vos.',
    cuerpo,
  };
}

// ---------- Instalaciones ----------

function instalaciones() {
  let n = 0;
  const cuerpo = P.cabezaPagina({
    migas: [['Instalaciones', '/instalaciones/']], eyebrow: 'Instalaciones', titulo: 'Conocé *el parque*',
    lead: `El crematorio, el parque cinerario y las salas velatorias, en ${sitio.direccion}, ${sitio.region}.`,
    acciones: boton('Cómo llegar', sitio.mapaLink, { variante: 'oscuro', ico: 'pin', externo: true }),
  }) + D.instalaciones.map((g, gi) => `
<section class="seccion seccion--pegada" aria-labelledby="t-inst-${gi}">
  <div class="contenedor">
    ${P.seccionCabeza({ id: 't-inst-' + gi, eyebrow: `${g.fotos.length} fotos`, titulo: g.titulo, texto: g.texto })}
    <div class="galeria galeria--${g.fotos.length}" data-galeria>
      ${g.fotos.map((f, i) => `<button type="button" class="galeria__item${i === 0 ? ' galeria__item--grande' : ''}" data-lightbox="/img/${f.img}.jpg" data-alt="${esc(f.alt)}" data-indice="${n++}" aria-label="Ampliar foto: ${esc(f.alt)}" data-revelar>${foto(f.img, f.alt, { sizes: i === 0 ? '(max-width: 760px) 100vw, 50vw' : '(max-width: 760px) 50vw, 25vw' })}</button>`).join('')}
    </div>
  </div>
</section>`).join('') + `
<div class="lightbox" data-lightbox-modal hidden role="dialog" aria-modal="true" aria-label="Foto ampliada">
  <button type="button" class="lightbox__cerrar" data-lightbox-cerrar aria-label="Cerrar">${icono('cerrar')}</button>
  <button type="button" class="lightbox__nav lightbox__nav--ant" data-lightbox-ant aria-label="Foto anterior">${icono('flechaIzq')}</button>
  <figure><img alt="" data-lightbox-img><figcaption data-lightbox-texto></figcaption></figure>
  <button type="button" class="lightbox__nav lightbox__nav--sig" data-lightbox-sig aria-label="Foto siguiente">${icono('flecha')}</button>
</div>` + P.bandaContacto();
  return {
    ruta: '/instalaciones/', titulo: 'Instalaciones', migas: [['Instalaciones', '/instalaciones/']], ogImg: 'parque-montanas',
    descripcion: 'Fotos del crematorio, el parque cinerario y las salas velatorias de Parque del Descanso, sobre Ruta Nacional 9 km 1326, Tapia, Tucumán.',
    cuerpo,
  };
}

// ---------- Cómo contratar ----------

function comoContratar() {
  const pasos = [
    { ico: 'telefono', titulo: 'Consultanos', texto: `Llamanos al ${sitio.telefono.texto} o escribinos por WhatsApp. Te atendemos las 24 horas, los 365 días del año.`, acciones: boton('WhatsApp', wa('Hola, quiero saber cómo contratar un servicio.'), { variante: 'wa', ico: 'whatsapp', externo: true, chico: true }) },
    { ico: 'parque', titulo: 'Elegí el servicio', texto: 'Cremación, parcelas, cinerarios, columbarios o salas velatorias, con su precio de referencia.', acciones: boton('Ver productos y servicios', '/productos-y-servicios/', { variante: 'borde', ico: 'flecha', chico: true }) },
    { ico: 'pin', titulo: 'Contratalo en un punto de venta', texto: `Funerarias y empresas de servicios de San Miguel de Tucumán, Concepción y Aguilares.`, acciones: boton('Ver puntos de venta', '/puntos-de-venta/', { variante: 'oscuro', ico: 'flecha', chico: true }) },
    { ico: 'escudo', titulo: 'O prevení con un plan', texto: 'Si querés contar con el resguardo de nuestros servicios, podés obtenerlos por medio de Anticipar o Asispre.', acciones: D.prevision.map((x) => boton(x.nombre, x.href, { variante: 'borde', ico: 'flechaDiag', externo: true, chico: true })).join('') },
  ];
  const cuerpo = P.cabezaPagina({
    migas: [['Cómo contratar', '/como-contratar/']], eyebrow: 'Cómo contratar', titulo: 'Cómo contratar *nuestros servicios*',
    lead: 'Nuestros servicios y productos no se contratan en forma directa: se contratan en cualquiera de nuestros puntos de venta. Te acompañamos en cada paso, con atención las 24 horas.',
  }) + `
<section class="seccion seccion--pegada" aria-label="Pasos">
  <div class="contenedor">
    <ol class="pasos">${pasos.map((p, i) => `
      <li class="paso" data-revelar>
        <span class="paso__numero">${String(i + 1).padStart(2, '0')}</span>
        <span class="motivo__ico">${icono(p.ico)}</span>
        <h2 class="titulo-s">${esc(p.titulo)}</h2>
        <p>${esc(p.texto)}</p>
        <div class="acciones acciones--chicas">${p.acciones}</div>
      </li>`).join('')}
    </ol>
  </div>
</section>` + P.bandaContacto({ waTexto: 'Hola, quiero saber cómo contratar un servicio.' });
  return {
    ruta: '/como-contratar/', titulo: 'Cómo contratar nuestros servicios', migas: [['Cómo contratar', '/como-contratar/']], waTexto: 'Hola, quiero saber cómo contratar un servicio.',
    descripcion: 'Cómo contratar la cremación, el parque cinerario o las salas velatorias de Parque del Descanso: consulta 24 h, puntos de venta y planes de previsión.',
    cuerpo,
  };
}

// ---------- Parque virtual ----------

function parqueVirtual() {
  const cuerpo = P.cabezaPagina({
    migas: [['Parque virtual', '/parque-virtual/']], eyebrow: 'Próximamente', titulo: 'Parque *virtual*',
    lead: 'Estamos preparando esta sección. Mientras tanto, podés conocer nuestras instalaciones o escribirnos.',
    acciones: boton('Ver instalaciones', '/instalaciones/', { variante: 'oscuro', ico: 'camara' }) + boton('Contacto', '/contacto/', { variante: 'borde', ico: 'flecha' }),
    img: 'parque-panoramica', imgAlt: 'Vista panorámica del parque',
  });
  return {
    ruta: '/parque-virtual/', titulo: 'Parque virtual', migas: [['Parque virtual', '/parque-virtual/']], ogImg: 'parque-panoramica',
    descripcion: 'Parque virtual de Parque del Descanso. Próximamente.',
    cuerpo,
  };
}

// ---------- 404 ----------

function noEncontrada() {
  const cuerpo = P.cabezaPagina({
    eyebrow: 'Error 404', titulo: 'No encontramos *esta página*',
    lead: 'Puede que la dirección haya cambiado. Estos accesos te pueden ayudar.',
    acciones: boton('Ir al inicio', '/', { variante: 'oscuro', ico: 'flecha' }) + boton('Productos y servicios', '/productos-y-servicios/', { variante: 'borde', ico: 'flecha' }) + boton('Contacto', '/contacto/', { variante: 'borde', ico: 'flecha' }),
  });
  return { ruta: '/404.html', archivo: '404.html', titulo: 'Página no encontrada', descripcion: 'La página que buscás no existe.', noindex: true, cuerpo };
}

function todas() {
  return [
    home(), productosYServicios(), cremacion(), parqueCinerario(), salasVelatorias(),
    ...Object.keys(D.productos).map(detalleProducto),
    puntosDeVenta(), preguntasFrecuentes(), quienesSomos(), terminos(), contacto(), reclamos(), instalaciones(), comoContratar(), parqueVirtual(),
    noEncontrada(),
  ];
}

module.exports = { todas };
