// Contenido del sitio de Parque del Descanso.
// Todo lo que se edita (textos, precios, puntos de venta, preguntas) está acá.
// Después de editar, correr `npm run build` para regenerar las páginas de /public.

const sitio = {
  nombre: 'Parque del Descanso',
  bajada: 'Crematorio y parque cinerario',
  dominio: 'https://parquedeldescanso.com.ar',
  telefono: { texto: '0381 546-8227', href: 'tel:+543815468227' },
  whatsapp: '5493815468227',
  email: 'consultas@parquedeldescanso.com.ar',
  direccion: 'RN 9 Km 1326, Tapia',
  region: 'Tucumán – Argentina',
  horario: 'Las 24 horas, los 365 días del año',
  // Botón "Autogestión empresas": por ahora lleva a Empresa Flores hasta tener el link real.
  autogestion: 'https://empresaflores.com/',
  mapaEmbed: 'https://www.google.com/maps?q=Parque+del+Descanso,+Ruta+Nacional+9+km+1326,+Tapia,+Tucum%C3%A1n&output=embed',
  mapaLink: 'https://www.google.com/maps/search/?api=1&query=Parque+del+Descanso+Ruta+Nacional+9+km+1326+Tapia+Tucum%C3%A1n',
  redes: {
    facebook: 'https://www.facebook.com/ParquedelDescanso/',
    instagram: 'https://www.instagram.com/parquedeldescanso/',
    youtube: 'https://www.youtube.com/channel/UCjtIFuo8Q-QqX4H1VizQqLg',
  },
  // Video "Proceso de la cremación" (canal de YouTube de Parque del Descanso)
  videoCremacion: 'zz5-2AUK1CY',
  descripcion: 'Crematorio y primer parque cinerario de Tucumán, en Ruta Nacional 9 km 1326, Tapia. Cremación, parcelas, cinerarios, columbarios y salas velatorias. Atención las 24 horas.',
};

// ---------- Home ----------

// Banner de la Home (pantalla completa, se desliza solo). "corto" es el texto de su pestaña inferior.
const slides = [
  {
    // Para usar video en vez de foto: video: '/video/archivo.mp4' (la foto queda como portada mientras carga)
    corto: 'Crematorio y parque cinerario',
    eyebrow: 'Tapia, Tucumán',
    titulo: 'Crematorio y', acento: 'parque cinerario',
    texto: 'Cremación y disposición de cenizas en la naturaleza, sobre Ruta Nacional 9, en Tapia, Tucumán.',
    img: 'parque-montanas',
    boton: { texto: 'Conocé nuestros servicios', href: '/productos-y-servicios/' },
  },
  {
    corto: 'La eternidad donde tenga que ser',
    eyebrow: 'Parque del Descanso',
    titulo: 'La eternidad', acento: 'donde tenga que ser',
    texto: 'Un espacio rodeado de naturaleza y silencio para despedir a quienes queremos, de la forma en que cada familia lo decida.',
    img: 'parque-sendero',
    boton: { texto: 'Conocé el parque cinerario', href: '/parque-cinerario/' },
  },
  {
    corto: 'Libertad para elegir',
    eyebrow: 'Libertad para elegir',
    titulo: 'La cremación no te ata', acento: 'a un cementerio',
    texto: 'Cada familia decide dónde descansan las cenizas: en su casa, en un lugar especial o en nuestro parque, rodeado de naturaleza.',
    img: 'parque-panoramica',
    boton: { texto: 'Por qué elegir la cremación', href: '#propuesta' },
  },
];

const propuestaValor = [
  {
    id: 'libertad', titulo: 'Libertad', icono: 'libertad', tono: 'sage',
    // El documento del cliente marca Libertad como "pendiente de desarrollo".
    // Mientras tanto se usa el texto que hoy publica parquedeldescanso.com.ar/cremacion/.
    texto: ['Ser Libre es una condición y es un derecho de los seres humanos. La Cremación nos permite ser libres al darnos la posibilidad de elegir qué hacer con las Cenizas de la persona que nos deja. Elegir el lugar donde deseo que descansen los restos, donde le rendiré un homenaje, donde lo visitaré o como recordaré ese último adiós.'],
  },
  {
    id: 'certeza', titulo: 'Certeza', icono: 'certeza', tono: 'sand', destacado: true,
    texto: [
      'Muchas familias se preguntan si el cuerpo ingresado al crematorio será el de nuestro familiar. Parque del Descanso es el primer Crematorio de Argentina que tiene Salas de Espera con ventanales que permiten observar todo el proceso de la cremación, desde el ingreso del ataúd hasta la colocación de las cenizas en la Urna.',
      'Esto es a elección de las familias quienes pueden elegir entre observar o no. Los ventanales son autogestionables con cortinas que pueden cerrarse cuando la familia lo desee.',
    ],
  },
  {
    id: 'simplicidad', titulo: 'Simplicidad', icono: 'simplicidad', tono: 'mist',
    texto: ['Con la cremación todo es más simple, nos da la libertad de elegir entre distintas opciones de cómo organizar un servicio de homenaje y despedida. Por ejemplo, podemos decidir hacer un servicio directo sin la típica velación, con el ataúd como eje central (no es de agrado para muchas personas estar en un ambiente con el ataúd y el cuerpo presente), eligiendo hacer un homenaje de despedida solamente con las cenizas, sin tener que pasar por el doloroso momento de ver enterrar un ataúd.'],
  },
  {
    id: 'entorno', titulo: 'Entorno', icono: 'entorno', tono: 'sage', img: 'parque-pastizales',
    texto: ['Se encuentra en un lugar alejado de todo centro urbano, rodeado de naturaleza y silencio, donde podemos pasar el tiempo de espera en un ambiente favorecedor al proceso de duelo, rodeado de familiares y amigos.'],
  },
  {
    id: 'economia', titulo: 'Economía', icono: 'economia', tono: 'clay',
    texto: ['La Cremación es una decisión más económica frente a los procesos tradicionales de sepultura. No solo por el costo del momento, si no también al no tener el costo de mantenimiento mensual que conlleva tener un pedazo de tierra en un cementerio y sus costosas renovaciones.'],
  },
];

// Testimonios: cargar acá los que envíe el cliente. Ej.:
// { texto: '...', nombre: 'Familia ...', detalle: 'Cremación y cinerario Agua' }
// Mientras esté vacío, la Home muestra una invitación a compartir la experiencia.
const testimonios = [];

// ---------- Productos y servicios ----------

const cremacion = {
  slug: 'cremacion', ruta: '/cremacion/', nombre: 'Cremación', icono: 'cremacion', tono: 'sand',
  img: 'parque-edificio', categoria: 'Servicio',
  resumen: 'Cremaciones individuales y la posibilidad de presenciar el proceso desde las salas de espera.',
  intro: 'La cremación es una práctica que acompaña a la humanidad desde sus comienzos. Hoy se presenta como una posibilidad más entre los ritos funerarios. La decisión de ser cremado o enterrado es muy personal, y a menudo involucra cuestiones religiosas, culturales, tradiciones familiares, y creencias personales.',
  economia: 'Es una decisión más económica frente a los procesos tradicionales de sepultura. No solo por el costo del momento, si no también al no tener el costo de mantenimiento mensual que conlleva tener un pedazo de tierra en un cementerio y sus costosas renovaciones.',
  tranquilidad: [
    'En Parque del Descanso tomamos todas las precauciones para que las familias estén tranquilas y seguras, debido al extremado trabajo, para garantizar que las cenizas entregadas a las familias son las del ser querido que dejaron.',
    'Todas las cremaciones se realizan individualmente. El personal empieza por colocar el ataúd o contenedor en la cámara de cremación. Cuando termina la incineración, se recogen los restos y se limpia minuciosamente el horno crematorio con el fin de que no se mezclen con cenizas de otro fallecido. Cuando se incinera un cuerpo humano, se recogen todas las cenizas y se guardan prolijamente en una bolsa ecológica, que posteriormente será introducida dentro de la urna que se entrega a las familias.',
  ],
  certeza: [
    'Muchas familias se preguntan si el cuerpo ingresado al crematorio será el de nuestro familiar. Parque del Descanso es el primer Crematorio de Argentina que tiene Salas de Espera con ventanales que permiten observar todo el proceso de la cremación, desde el ingreso del ataúd hasta la colocación de las cenizas en la Urna.',
    'Esto es a elección de las familias quienes pueden elegir entre observar o no. Los ventanales son auto gestionables con cortinas que pueden cerrarse cuando la familia lo desee.',
  ],
  precios: [{ etiqueta: 'Cremación', valor: '$ 593.000', desde: true }],
};

const parqueCinerario = {
  ruta: '/parque-cinerario/', nombre: 'Parque cinerario', icono: 'parque', tono: 'sage', img: 'parque-pastizales',
  categoria: 'Producto',
  resumen: 'Parcelas, cinerarios y columbarios para disponer las cenizas en la naturaleza.',
  intro: 'Las razones para seleccionar este tipo de disposición varían de persona a persona, pero las principales motivaciones para este tipo de servicio son:',
  motivos: [
    { titulo: 'Ahorro en costos', icono: 'economia', texto: 'Respecto a un entierro, que suelen ser más costosos: impuestos, gastos de apertura de fosas o nichos, mantenimiento mensual, etc. Con la cremación y la disposición se ahorran todos estos costos.' },
    { titulo: 'Sin gastos mensuales', icono: 'calendario', texto: 'Con la cremación y la disposición de cenizas no hay costos de mantenimiento mensual.' },
    { titulo: 'Respetuoso del medio ambiente', icono: 'natural', texto: 'Tienen menos impacto en el medio ambiente debido a los materiales utilizados.' },
  ],
  grupos: [
    { id: 'parcelas', nombre: 'Parcelas', productos: ['parcela-nido', 'parcela-natural'] },
    { id: 'cinerarios', nombre: 'Cinerarios', productos: ['cinerario-los-colibries', 'cinerario-tierra', 'cinerario-agua', 'cinerario-bosque'] },
    { id: 'columbarios', nombre: 'Columbarios', productos: ['columbario'] },
  ],
};

const salasVelatorias = {
  ruta: '/salas-velatorias/', nombre: 'Salas velatorias', icono: 'sala', tono: 'mist', img: 'sala-las-acacias',
  categoria: 'Servicio',
  resumen: 'Dos salas de velación dentro del parque, rodeadas de naturaleza.',
  // Texto tomado del sitio actual (parquedeldescanso.com.ar/salas-velatorias/)
  intro: 'En Parque del Descanso contamos con dos Salas de Velación para un último homenaje. Pueden usarse tanto para la despedida (desarrollo de todo el servicio) o, si ya hubo un velatorio con familiares y amigos, realizar un acto más pequeño con los más allegados.',
  productos: ['las-acacias', 'los-alisos'],
};

// Productos con página propia. ruta = /<padre>/<slug>/
const productos = {
  'parcela-nido': {
    padre: 'parque-cinerario', grupo: 'Parcelas', nombre: 'Parcela Nido', nombreCorto: 'Nido', icono: 'nido', tono: 'sand',
    img: 'parque-sendero', sector: 'Sectores Calandrias, Cardenales o Celestinos',
    resumen: 'Tubos herméticos en una parcela de tierra para resguardar hasta tres urnas.',
    descripcion: [
      'Están ubicadas en el sector Calandrias, Cardenales o Celestinos. Es una parcela de tierra, tubos para depositar hasta tres urnas cinerarias. El tubo está herméticamente cerrado para minimizar el deterioro que pueden sufrir las urnas y evitar que el material con el que las mismas están fabricadas contamine el suelo.',
      'Para terminar las parcelas se coloca una placa de granito en donde van pegadas hasta tres placas de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran allí resguardadas.',
      'Dependiendo el sector elegido las parcelas estarán al ras del suelo o en pequeñas lomadas elevadas del suelo.',
    ],
    caracteristicas: ['Hasta 3 urnas cinerarias', 'Tubo cerrado herméticamente', 'Placa de granito con hasta 3 placas de acero inoxidable', 'Al ras del suelo o en pequeñas lomadas, según el sector'],
    capacidad: 'Hasta 3 urnas',
    precios: [{ etiqueta: 'Sectores Cardenales o Celestinos', valor: '$ 40.000' }, { etiqueta: 'Sector Calandrias', valor: '$ 50.000' }],
  },
  'parcela-natural': {
    padre: 'parque-cinerario', grupo: 'Parcelas', nombre: 'Parcela Natural', nombreCorto: 'Natural', icono: 'natural', tono: 'sage',
    img: 'parque-pastizales', sector: 'Sector Mirasoles',
    resumen: 'Parcelas similares a las tradicionales, de menor tamaño, para urnas biodegradables.',
    descripcion: [
      'Sector Mirasoles. Son parcelas similares a las tradicionales, pero de menor tamaño. En ellas se puede enterrar hasta 3 bolsas biodegradables o urnas cinerarias, las cuales deben ser de materiales que respeten el medio ambiente (madera, biodegradables, cartón, barro, etc.)',
      'Para terminar las parcelas se coloca una placa de granito donde van pegadas hasta tres placas de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran allí resguardadas.',
    ],
    caracteristicas: ['Hasta 3 bolsas biodegradables o urnas cinerarias', 'Urnas de materiales que respeten el medio ambiente (madera, cartón, barro, etc.)', 'Placa de granito con hasta 3 placas de acero inoxidable'],
    capacidad: 'Hasta 3 urnas o bolsas biodegradables',
    precios: [{ etiqueta: 'Parcela Natural', valor: '$ 40.000' }],
  },
  'cinerario-los-colibries': {
    padre: 'parque-cinerario', grupo: 'Cinerarios', nombre: 'Cinerario Los Colibríes', nombreCorto: 'Los Colibríes', icono: 'colibri', tono: 'clay',
    img: 'cinerario-colibries', sector: 'Espacio Alas',
    resumen: 'Un espacio ecológico donde las cenizas descansan junto a las de otras familias.',
    descripcion: [
      'Espacio Alas. Es un espacio ecológico para depositar, en una bolsa biodegradable, cenizas de una persona fallecida cuyos restos fueron cremados. Se accede al cinerario a través de una abertura en el frente del mismo. Las cenizas son depositadas junto a las de otras personas cuyas familias optaron por la misma forma de disposición.',
      'Al costado del cinerario, en un tótem de madera, se coloca una placa de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran en este espacio.',
    ],
    caracteristicas: ['Cenizas en bolsa biodegradable', 'Espacio compartido con otras familias', 'Placa de acero inoxidable en tótem de madera'],
    capacidad: 'Cenizas de una persona',
    precios: [{ etiqueta: 'Cinerario', valor: '$ 12.000' }],
  },
  'cinerario-tierra': {
    padre: 'parque-cinerario', grupo: 'Cinerarios', nombre: 'Cinerario Tierra', nombreCorto: 'Tierra', icono: 'tierra', tono: 'sand',
    img: 'cinerario-tierra', sector: 'Espacio Alas',
    resumen: 'Las cenizas vuelven a la tierra en una extensión identificada del parque.',
    descripcion: [
      'Espacio Alas. Es una parcela de tierra para depositar, en una bolsa o urna biodegradable, cenizas de una persona fallecida cuyos restos fueron cremados. Las cenizas son enterradas en una extensión de tierra identificada. Al cabo de 6 meses, esta parcela puede ser nuevamente utilizada ya que las cenizas y la bolsa o urna se biodegradaron en la tierra, haciendo imposible su identificación.',
      'Dentro del espacio hay un tótem de madera donde se coloca una placa de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran allí dispuestas.',
    ],
    caracteristicas: ['Bolsa o urna biodegradable', 'Extensión de tierra identificada', 'Placa de acero inoxidable en tótem de madera'],
    capacidad: 'Cenizas de una persona',
    precios: [{ etiqueta: 'Cinerario', valor: '$ 12.000' }],
  },
  'cinerario-agua': {
    padre: 'parque-cinerario', grupo: 'Cinerarios', nombre: 'Cinerario Agua', nombreCorto: 'Agua', icono: 'agua', tono: 'mist',
    img: 'parque-panoramica', sector: 'Espacio Alas',
    resumen: 'Una laguna natural o una fuente con caídas de agua para el último adiós.',
    descripcion: [
      'Espacio Alas. Tenemos dos alternativas. Una laguna de agua natural, a la cual se accede por un puente, para que en un entorno nativo se degraden las cenizas en el agua. También en otro sector del Parque se pueden degradar en una fuente con distintos niveles de altura que forma pequeñas caídas de agua. En ambos casos, las cenizas pueden ser esparcidas en forma directa en el agua o pueden ser depositadas en una urna biodegradable en agua, la cual al cabo de unos minutos comienza a degradarse y las cenizas se disuelven en el agua.',
      'A ambos lados de estos espacios hay un tótem de madera donde se coloca una placa de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran allí dispuestas.',
    ],
    caracteristicas: ['Laguna natural con acceso por un puente', 'Fuente con pequeñas caídas de agua', 'Cenizas esparcidas en forma directa o en urna biodegradable en agua', 'Placa de acero inoxidable en tótem de madera'],
    capacidad: 'Cenizas de una persona',
    precios: [{ etiqueta: 'Cinerario', valor: '$ 12.000' }],
  },
  'cinerario-bosque': {
    padre: 'parque-cinerario', grupo: 'Cinerarios', nombre: 'Cinerario Bosque', nombreCorto: 'Bosque', icono: 'bosque', tono: 'sage',
    img: 'espacio-alas', sector: 'Sendas y arboledas del parque',
    resumen: 'Sendas, arboledas, lagunas y plantas nativas para enterrar o esparcir las cenizas.',
    descripcion: [
      'Tomamos un compromiso con el medio ambiente y la naturaleza, motivo por el cual creamos espacios entre sendas, arboledas, lagunas y plantas nativas donde aquellas familias que desean enterrar o esparcir las cenizas puedan tener un lugar para el homenaje en un ambiente natural.',
      'Estos espacios cuentan además con la posibilidad de solicitar a Parque del Descanso una placa recordatoria para que sea colocada en el lugar exacto donde se dejaron y así poder rendir homenajes y recordatorios cada vez que lo necesiten.',
    ],
    caracteristicas: ['Sendas, arboledas, lagunas y plantas nativas', 'Para enterrar o esparcir las cenizas', 'Placa recordatoria a pedido, en el lugar exacto'],
    capacidad: 'Cenizas de una persona',
    precios: [{ etiqueta: 'Cinerario', valor: '$ 12.000' }],
  },
  columbario: {
    padre: 'parque-cinerario', grupo: 'Columbarios', nombre: 'Columbario', nombreCorto: 'Columbario', icono: 'columbario', tono: 'lilac',
    img: 'columbario', sector: 'Sectores Calandrias y Cardenales',
    resumen: 'Nichos rodeados de vegetación para resguardar hasta tres urnas de cualquier material.',
    descripcion: [
      'Sector Calandrias y Cardenales. Son pequeños nichos cuadrados creados sobre una pared de cemento y bloques de hormigón donde se depositan hasta 3 urnas cinerarias, sin restricción del material con el que están fabricadas. Estos Columbarios se encuentran en distintos puntos del Parque, rodeados de vegetación natural, árboles o lagunas.',
      'Para terminar los columbarios se coloca una placa de granito/porcelanato (según el sector elegido) en donde van pegadas hasta tres placas de acero inoxidable con los datos de cada una de las personas fallecidas cuyas cenizas se encuentran allí resguardadas.',
    ],
    caracteristicas: ['Hasta 3 urnas cinerarias, de cualquier material', 'Nichos sobre pared de cemento y bloques de hormigón', 'Placa de granito o porcelanato con hasta 3 placas de acero inoxidable', 'Rodeados de vegetación natural, árboles o lagunas'],
    capacidad: 'Hasta 3 urnas',
    precios: [{ etiqueta: 'Sector Cardenales', valor: '$ 50.000' }, { etiqueta: 'Sector Calandrias', valor: '$ 80.000' }],
  },
  'las-acacias': {
    padre: 'salas-velatorias', grupo: 'Salas', nombre: 'Sala Las Acacias', nombreCorto: 'Las Acacias', icono: 'sala', tono: 'sand',
    img: 'sala-las-acacias', sector: 'Sala de velación',
    resumen: 'La luz y la naturaleza entran por sus amplios ventanales.',
    descripcion: [
      'La luz y la naturaleza ingresan por sus amplios ventanales para ser parte de este emotivo momento. La calidez de los detalles en su diseño, sumado a la templada atención de nuestro personal, hacen de Las Acacias un espacio conveniente para desarrollar un último homenaje a quien nos deja.',
      'Servicios de cafetería y catering (este último a pedido y con pago diferencial), atención permanente del personal, decoración acogedora y ambientada, porta retratos y pantallas led para pasar fotos o videos de quien nos deja, aire acondicionado y calefacción, todo rodeado de un entorno natural hacen de esta Sala de Velación un lugar distinto.',
    ],
    caracteristicas: ['Cafetería y catering (a pedido y con pago diferencial)', 'Atención permanente del personal', 'Decoración acogedora y ambientada', 'Porta retratos y pantallas led para fotos o videos', 'Aire acondicionado y calefacción'],
    precios: [{ etiqueta: 'Sala Las Acacias', valor: '$ 28.000' }],
  },
  'los-alisos': {
    padre: 'salas-velatorias', grupo: 'Salas', nombre: 'Sala Los Alisos', nombreCorto: 'Los Alisos', icono: 'sala', tono: 'sage',
    img: 'sala-los-alisos', sector: 'Sala de velación',
    resumen: 'Una sala exclusiva rodeada de naturaleza y montañas.',
    descripcion: [
      'Una exclusiva Sala de Velación para brindar el mejor homenaje que su familia merece. Dentro de un entorno de paz y tranquilidad, rodeada de naturaleza y montañas, las familias pueden realizar con distinción el homenaje de despedida.',
      'Los Alisos fue concebida como un lugar donde familiares y amigos encontraran lo necesario para este evento. Refrigeración y calefacción, porta retratos y leds para pasar fotos, servicios de cafetería y catering (este último a pedido y con pago diferencial) y personal altamente capacitado durante el evento atenderán a familiares y concurrentes.',
    ],
    caracteristicas: ['Refrigeración y calefacción', 'Porta retratos y leds para pasar fotos', 'Cafetería y catering (a pedido y con pago diferencial)', 'Personal altamente capacitado durante el evento'],
    precios: [{ etiqueta: 'Sala Los Alisos', valor: '$ 28.000' }],
  },
};

// Home: "Nuestras categorías y servicios", separados en servicios y productos
const oferta = {
  servicios: ['cremacion', 'salas-velatorias'],
  productos: ['parque-cinerario'],
};

// Home: "Lo más visitado este mes"
const productosDestacados = ['cremacion', 'parcela-nido', 'cinerario-los-colibries', 'cinerario-agua', 'columbario'];

// Home: sección de cifras y datos de interés (entre "Lo más visitado" y "Por qué las familias eligen la cremación").
// DATOS A CONFIRMAR POR EL CLIENTE: completar "valor" (por ejemplo '1.250'). Mientras esté vacío, el sitio muestra "Dato a confirmar".
const cifras = {
  numeros: [
    { valor: '', etiqueta: 'cremaciones en el último año' },
    { valor: '', etiqueta: 'de familias de Tucumán' },
  ],
  // "¿Sabías que…?": rotan solos. Salen de las preguntas frecuentes y de los textos del cliente.
  sabias: [
    { texto: 'Cada cremación se realiza de forma individual.', img: 'parque-edificio', href: '/cremacion/' },
    { texto: 'La familia puede acompañar el proceso desde salas de espera con ventanales, si así lo desea.', img: 'parque-campo', href: '/cremacion/' },
    { texto: 'Una cremación dura aproximadamente dos horas.', img: 'parque-pastos', href: '/preguntas-frecuentes/' },
    { texto: 'Las cenizas se entregan en una urna con una placa grabada con el nombre.', img: 'espacio-alas', href: '/preguntas-frecuentes/' },
    { texto: 'Con la cremación y la disposición de cenizas no hay gastos de mantenimiento mensual.', img: 'columbario', href: '/parque-cinerario/' },
    { texto: 'Cada familia elige dónde descansan las cenizas: en su casa, en un lugar especial o en el parque.', img: 'parque-sendero', href: '/parque-cinerario/' },
  ],
};

// ---------- Puntos de venta (copiados de parquedeldescanso.com.ar/puntos-de-venta/) ----------

const puntosDeVenta = [
  { nombre: 'Empresa Flores', direccion: 'Junín 334', localidad: 'San Miguel de Tucumán', telefonos: ['0381 421-9512', '0800 555 9512'], email: 'consultas@empresaflores.com', web: 'http://www.empresaflores.com' },
  { nombre: 'San Bernardo sepelios', direccion: 'José Colombres 40', localidad: 'San Miguel de Tucumán', telefonos: ['0381 430-6132', '0381 431-1384'], web: 'https://www.sanbernardosepelios.com.ar' },
  { nombre: 'Servicios Fúnebres Ricardo C. Mora', direccion: 'Congreso de Tucumán 220', localidad: 'San Miguel de Tucumán', telefonos: ['0381 430-5488'], web: 'http://www.ricardocmora.com/funebres' },
  { nombre: 'San Antonio SRL', direccion: 'Gral. José de San Martín 32', localidad: 'San Miguel de Tucumán', telefonos: ['0381 422-7220'] },
  { nombre: 'Previsión Familiar S.R.L.', direccion: 'Av. 24 de Septiembre 987', localidad: 'San Miguel de Tucumán', telefonos: ['0381 422-8870'] },
  { nombre: 'Funeraria Las Rosas', direccion: 'Pcia de Córdoba 910', localidad: 'San Miguel de Tucumán', telefonos: ['0381 497-5664'] },
  { nombre: 'Galvez servicios sociales', direccion: 'Junín 40', localidad: 'San Miguel de Tucumán', telefonos: ['0381 422-4799'], web: 'https://galvezsepelio.com.ar' },
  { nombre: 'La Principal Servicios Fúnebres', direccion: 'Pcia de Jujuy 537', localidad: 'San Miguel de Tucumán', telefonos: ['0381 424-8599'], web: 'https://laprincipalfunebre.com.ar' },
  { nombre: 'Norte Beneficios', direccion: 'Av. 24 de Septiembre 982', localidad: 'San Miguel de Tucumán', telefonos: ['0381 422-4799'], email: 'info@nortebeneficios.com.ar' },
  { nombre: 'Empresa Enrique Serra', direccion: '24 de Septiembre esq. Alberdi', localidad: 'Concepción', telefonos: ['03865 42-2684', '03865 42-2273'], email: 'info@empresaserra.com.ar', web: 'http://empresaserra.com.ar' },
  // El sitio actual publica estos teléfonos con característica 0385 (Santiago del Estero); confirmar con el cliente.
  { nombre: 'Empresa Cecilia Serra', direccion: 'Aristóbulo del Valle 888', localidad: 'Aguilares', telefonos: ['0385 481368', '0385 483715'], email: 'empresaceciliaserrasas@hotmail.com' },
  { nombre: 'La Nueva Medical Group', direccion: 'Crisóstomo Álvarez 973', localidad: 'San Miguel de Tucumán', telefonos: ['0381 440-0580'], email: 'medicalsocialcover@hotmail.com' },
  { nombre: 'Parque de la Paz', direccion: '9 de julio 702', localidad: 'San Miguel de Tucumán', telefonos: ['0381 424-3883', '0381 424-1451'], email: 'info@cementerioparquedelapaz.com.ar', web: 'http://www.cementerioparquedelapaz.com.ar' },
];

const prevision = [
  { nombre: 'Anticipar', texto: 'Planes de sepelio de Anticipar Seguros.', href: 'https://anticiparseguros.com/sepelio.html' },
  { nombre: 'Asispre', texto: 'Planes de previsión de Asispre.', href: 'https://www.asispre.com/planes/asispre-prevision/' },
];

// ---------- Preguntas frecuentes (copiadas de parquedeldescanso.com.ar/preguntas-frecuentes/) ----------

const preguntas = [
  {
    tema: 'La cremación',
    items: [
      { p: '¿Qué es la cremación?', r: ['La cremación es el proceso de reducir los restos humanos a sus elementos básicos en forma de fragmentos óseos a través de la llama, el calor y la vaporización. Los fragmentos de hueso resultantes se reducen adicionalmente en tamaño a través de un proceso mecánico y se denominan «restos cremados». (Puede sorprender enterarse de que las cenizas no son el resultado final que sale del Horno Crematorio, ya que los restos cremados no tienen ni la apariencia ni las propiedades químicas de las cenizas.) Después de un procesamiento mecánico se convierte los restos cremados obtenidos del horno en Cenizas, para luego ser colocados en una urna.'] },
      { p: '¿Cuánto tiempo dura una cremación?', r: ['El tiempo estimado de una Cremación es de aproximadamente dos horas desde que la Empresa Fúnebre entrega el ataúd al personal de Parque del Descanso en nuestras instalaciones, en el caso de ataúdes extraordinarios o de mayor volumen (debido al peso de la persona fallecida) el tiempo estimado es de cuatro horas.'] },
      { p: '¿Se puede realizar más de una cremación a la vez?', r: ['No. No sólo es una imposibilidad práctica, es ilegal hacerlo. La mayoría de las cámaras de cremación modernas permiten albergar un solo cuerpo.'] },
      { p: '¿Qué sucede generalmente una vez que la cremación ha terminado?', r: ['Todos los fragmentos óseos orgánicos y todos los artículos no consumidos de metal se recogen en una cacerola de enfriamiento de acero inoxidable ubicada en el frente inferior de la cámara de cremación. Todos los artículos no consumidos, como el metal de la ropa, los reemplazos articulares y el puente dental, se dividen de los restos cremados. Esta separación se realiza mediante inspección visual y un imán para objetos metálicos más pequeños. Artículos como el oro dental y la plata no son recuperables y pueden ser mezclados con los restos cremados. Los fragmentos de hueso restantes se procesan en una máquina hasta ser convertidos en Cenizas, se sellan en una bolsa de plástico y luego se colocan en una urna seleccionada por la familia.'] },
      { p: '¿Cómo se ven los restos cremados?', r: ['Los restos cremados procesados son una mezcla de sustancias pulverulentas y granulares, y son de color gris claro a blanco. Los restos de un adulto de tamaño medio por lo general pesan entre uno y dos kilos.'] },
      { p: '¿Se devuelven todos los restos cremados a las familias?', r: ['Con la exclusión de partículas minúsculas y microscópicas, que son imposibles de eliminar de la cámara de cremación y la máquina de procesamiento, todos los restos cremados son devueltos a la familia.'] },
    ],
  },
  {
    tema: 'Presencia de la familia',
    items: [
      { p: '¿Puede ser una Cremación presenciada por la familia?', r: ['Todo depende del Crematorio. En Parque del Descanso si está permitido. Si una familia lo desea, puede observar todo o una parte del proceso de Cremación. Existen algunos grupos religiosos que incluyen esto como parte integral de su práctica fúnebre.', 'En Parque del Descanso, en el Sector de Cremación, se instalaron Salas de Espera con ventanales donde si la persona desea puede presenciar todo el proceso.'] },
      { p: '¿Cómo puedes estar seguro que todos los restos se mantienen separados y recibes los restos correctos?', r: ['En Parque del Descanso contamos con políticas y procedimientos operativos completos con el fin de proporcionar el nivel más alto de servicio y reducir la posibilidad de error humano. Si las familias desean, se le permite presenciar todos o cualquiera de los procedimientos relacionados con la cremación, incluyendo la recuperación, el procesamiento y el empaque de los restos cremados. No sólo es su derecho, sino también su responsabilidad de obtener una sensación de confianza en las facilidades, los empleados, las políticas y los procedimientos de nuestras instalaciones.'] },
    ],
  },
  {
    tema: 'Cenizas y urnas',
    items: [
      { p: '¿Cómo y dónde se entregan las Cenizas?', r: ['En Parque del Descanso Las Cenizas son entregadas en una Urna de PVC y una placa grabada con el nombre de la persona fallecida, las familias pueden adquirir otro tipos de Urnas, con características especiales (madera, bronce, cerámica, etc) y diferentes diseños, con un costo diferencial.', 'Las Urnas son entregadas en Parque del Descanso o puede solicitar a la Empresa Fúnebre que realizó los servicios exequiales otro lugar de entrega.'] },
      { p: '¿Se requieren urnas para recolectar los restos cremados?', r: ['No existen disposiciones legales al respecto. Sin embargo, los restos cremados deben mantenerse en algún tipo de contenedor.'] },
      { p: '¿Qué opciones están disponibles con los restos cremados?', r: ['Después de la cremación, los restos cremados pueden ser devueltos a un miembro de la familia designado o un amigo para ser guardados en su casa, dispersos o enterrados en propiedad privada, o ser llevados a un cementerio para ser enterrados en la tierra o colocados en columbarios cinerarios. La cremación ofrece infinitas posibilidades para conmemorar a un ser querido.'] },
    ],
  },
  {
    tema: 'Religión',
    items: [
      {
        p: 'Consideraciones religiosas sobre la Cremación',
        r: [
          'La opinión sobre la cremación varía entre las distintas religiones. Por ejemplo, hasta la década de 1960, la Iglesia Católica no la permitía, pero desde entonces ha levantado la prohibición de la cremación siempre que se depositen los restos (cenizas) en un lugar sagrado (cementerio).',
          'La Congregación para la Doctrina de la Fe, el órgano colegiado de la Santa Sede que custodia la doctrina católica en la Iglesia dirigido por el cardenal Gerhard Müller, presentó un nuevo documento sobre la sepultura de los difuntos y la conservación de cenizas luego de la cremación.',
          'El texto recuerda que en 1963 la Santa Sede explicó, que la cremación no es contraria a «ninguna verdad natural o sobrenatural» y que esa acción no impide que aquellos que soliciten ser cremados obtengan los sacramentos.',
          'En comunicado la Santa Sede sostiene que la Iglesia no ve razones doctrinales para evitar esta práctica, ya que la cremación del cadáver «no toca el alma y no impide a la omnipotencia divina de resucitar el cuerpo y por lo tanto no contiene la negación objetiva de la doctrina cristiana sobre la inmortalidad del alma y la resurrección del cuerpo».',
          'Ante la extensión de la práctica de la cremación en el mundo, el Vaticano especificó los puntos para cumplir esa práctica según la doctrina de la Iglesia Católica Apostólica Romana:',
          { lista: [
            '«Cuando razones de tipo higiénicas, económicas o sociales lleven a optar por la cremación».',
            '«Cuando no sea contraria a la voluntad expresa del fiel difunto».',
            '«Que no haya sido elegida (la cremación) por razones contrarias a la doctrina cristiana».',
            'Con el fin de que se mantenga la oración por el difunto y no se lo olvide en la comunidad, «las cenizas del difunto deben mantenerse en un lugar sagrado, es decir, en el cementerio o, si es el caso, en una iglesia o en un área especialmente dedicada a tal fin por la autoridad eclesiástica competente».',
            '«Queda prohibida la conservación de las cenizas en el hogar, sólo en casos de graves y excepcionales circunstancias, dependiendo de las condiciones culturales de carácter local, el Ordinario, de acuerdo con la Conferencia Episcopal o con el Sínodo de los Obispos de las Iglesias Orientales, puede conceder ese permiso».',
            '«Las cenizas no pueden ser divididas entre los diferentes núcleos familiares y se les debe asegurar respeto y condiciones adecuadas de conservación».',
            'El papa Francisco también aprobó que «para evitar cualquier malentendido panteísta, naturalista o nihilista, no sea permitida la dispersión de las cenizas en el aire, en la tierra o en el agua o en cualquier otra forma, o la conversión de las cenizas en recuerdos conmemorativos, en piezas de joyería o en otros artículos»',
          ] },
          'Si bien la cremación ha estado prohibida en la fe judía, ahora es aceptada por algunos. La fe musulmana prohíbe la cremación, pero algunas religiones orientales como el budismo y el hinduismo la exigen.',
        ],
      },
      { p: '¿Hay religiones que no aprueban la cremación?', r: ['La mayoría de las religiones aceptan la Cremación, con la excepción del Islam, del Judaísmo Ortodoxo, de la Iglesia Ortodoxa de Oriente y de algunas confesiones cristianas fundamentalistas. La Iglesia Católica aprueba la cremación, pero defiende el entierro de los restos cremados en un cementerio. Los budistas favorecen la cremación, y para los hindúes, la cremación es el método ortodoxo de disposición.'] },
    ],
  },
];

// ---------- Quiénes somos ----------

const quienesSomos = [
  'En Parque del descanso trabajamos para brindarte la libertad de poder despedir a tus seres queridos de la forma en que ustedes lo decidan.',
  'Nuestro servicio de cremación y las diferentes opciones de disposición de cenizas, representan una nueva forma de rendir culto a una persona que pasa a la eternidad.',
  'Además de nuestro servicio, queremos acompañarte en este difícil momento con diferentes cápsulas de contenido relacionado a la muerte para que sumes más herramientas que te ayuden a transitar mejor las distintas etapas del duelo.',
];

// ---------- Términos y condiciones (copiados de parquedeldescanso.com.ar/terminos-y-condiciones/) ----------

const terminos = [
  { titulo: null, texto: ['A continuación se describen las condiciones y términos generales (en adelante los «Términos») aplicables al uso por parte de los usuarios (en adelante los «Usuarios») de los servicios que presta Parque del Descanso (en adelante «La Empresa») incluyendo, los servicios prestados a través de su Sitio en Internet, que se encuentra bajo la dirección https://parquedeldescanso.com.ar, (en adelante el «Sitio»).', 'La Empresa se reserva el derecho de modificar unilateralmente estos Términos en cualquier momento y sin previo aviso. Se entenderá que los mismos han sido modificados con la sola publicación en el Sitio.'] },
  { titulo: 'Admisión de miembros en la comunidad de La Empresa', texto: ['El Sitio está disponible para cualquier persona que desee consultarlo y navegarlo. Existen módulos de servicios provistos y orientados exclusivamente para clientes de La Empresa.', 'Para poder acceder a los servicios del Sitio, el Usuario deberá completar el Formulario de Registración con su información personal (en adelante, «Datos Personales») de manera correcta, actual y completa. La Empresa podrá contactar al Usuario telefónicamente o por cualquier otro medio para verificar los Datos Personales.', 'Toda información suministrada por el Usuario, los Datos Personales y otros datos e información, se usará de acuerdo a las Políticas de Privacidad de La Empresa.'] },
  { titulo: 'Tarifas y créditos', texto: ['La registración en La Empresa es gratuita.', 'A menos que se establezca de otra forma, todas las tarifas cargadas por La Empresa en el Sitio se encuentran expresadas en pesos.'] },
  { titulo: 'Usos prohibidos en el Sitio', texto: ['El Usuario no podrá:', { lista: [
    'Usar ningún robot, araña (spider), otros aparatos automáticos o procesos manuales para monitorear o copiar las páginas de la red de La Empresa o la información y materiales contenidas en el Sitio sin el previo consentimiento otorgado por escrito por La Empresa.',
    'Usar cualquier aparato, software o rutina para interferir o intentar interferir con la operación correcta y normal del Sitio o con cualquier Transacción realizada a través del Sitio.',
    'Reproducir, transmitir, distribuir, exhibir públicamente, presentar públicamente cualquier información y/o material contenido en el Sitio (a excepción de la información que el Usuario suministre) sin el previo consentimiento otorgado por escrito por La Empresa y/o el consentimiento de cualquier tercera parte pertinente.',
    'Retirar, manipular o utilizar los símbolos, señas y señales protegidos por las normas de derechos de autor, marca registrada o cualquier otro aviso o publicación que se encuentre patentado y que se encuentren fijados en el Sitio.',
    'Revertir ingeniería, revertir recopilación, revertir montaje o de otra forma intentar revelar o duplicar para cualquier propósito la metodología, el Know-how o los secretos comerciales que sostienen el Sitio.',
  ] }] },
  { titulo: 'Derechos de propiedad', texto: ['La información, datos, textos gráficos, imágenes, fotografías, audio y video clips, logotipos, iconos y software que aparecen en el Sitio (distintos a la información que el Usuario suministra) son y permanecerán siendo de propiedad de La Empresa. Los logotipos que se muestran en el Sitio, son marcas registradas y/o marcas de servicios y productos de La Empresa. Estos materiales pueden ser utilizados exclusivamente para los fines autorizados en el presente. La Empresa respeta la propiedad intelectual de terceros y solicita a sus Usuarios hacer lo mismo.'] },
  { titulo: 'Enlaces', texto: ['El Sitio puede contener enlaces con otros sitios web disponibles vía Internet, incluyendo sitios Web afiliados, los cuales pueden ser o no propiedad de La Empresa. o ser o no operados por La Empresa.', 'Debido a que La Empresa no tiene control sobre los sitios web que están enlazados con el Sitio, (excepto en aquellos casos donde se indique expresamente), el Usuario acepta y reconoce que La Empresa no será responsable por la disponibilidad o contenido de tales sitios Web, o por cualquier modificación introducida en tales sitios o por la privacidad ofrecida o por las prácticas o políticas de tales sitios.', 'El Usuario adicionalmente reconoce que el hecho de que La Empresa o terceros ofrezcan tales enlaces con el Sitio, no es indicio de aprobación, aval, garantía o respaldo alguno por parte de La Empresa a los enlaces que aparecen en el Sitio o al material contenido en ellos. Por lo tanto, La Empresa no será responsable, directa o indirectamente, por daños o pérdidas causadas o supuestamente causadas por o en conexión con el uso o con la confiabilidad de cualquier contenido, bienes o servicios disponibles en o a través de cualquiera de tales sitios. La Empresa recomienda a sus Usuarios, familiarizarse con los términos de uso y políticas de cualquier sitio enlazado.'] },
  { titulo: 'Tribunal de arbitraje', texto: ['El presente acuerdo de Términos será interpretado y hecho valer de acuerdo con las leyes de la República Argentina, sin tomar en cuenta sus normas sobre conflictos de leyes. Respecto de la ejecución de laudo arbitral, las partes están de acuerdo a someterse a la jurisdicción de los tribunales de competencia comercial de la ciudad de Tucumán. Las partes irrevocablemente renuncian a ejecutar cualquier objeción basada en la jurisdicción o contender esta bajo cualquier argumento por razón de sus domicilios presentes, futuros o por cualquier otra causa.'] },
  { titulo: 'Domicilio legal', texto: ['Se fija como domicilio de La Empresa la Ruta 9 km 1326 Tucumán, República Argentina.'] },
];

// ---------- Instalaciones (galería) ----------

const instalaciones = [
  {
    titulo: 'Crematorio', texto: 'El sector de cremación, con salas de espera y ventanales para quienes quieran presenciar el proceso.',
    fotos: [
      { img: 'parque-campo', alt: 'Edificio del crematorio rodeado de jardines' },
      { img: 'parque-edificio', alt: 'Pastizales frente al edificio del crematorio' },
    ],
  },
  {
    titulo: 'Parque cinerario', texto: 'Parcelas, cinerarios y columbarios entre sendas, arboledas y plantas nativas.',
    fotos: [
      { img: 'parque-montanas', alt: 'Vista del parque con las montañas de fondo' },
      { img: 'parque-sendero', alt: 'Sendero de piedra que rodea el césped del parque' },
      { img: 'cinerario-colibries', alt: 'Cinerario de piedra junto a un árbol' },
      { img: 'cinerario-tierra', alt: 'Espacio Alas con tótem de madera' },
      { img: 'columbario', alt: 'Columbarios de piedra con nichos' },
      { img: 'espacio-alas', alt: 'Espacio de homenaje rodeado de árboles' },
      { img: 'parque-pastizales', alt: 'Pastizales nativos del parque' },
      { img: 'parque-panoramica', alt: 'Vista panorámica del parque' },
    ],
  },
  {
    titulo: 'Salas velatorias', texto: 'Las salas Las Acacias y Los Alisos, dentro del parque.',
    fotos: [
      { img: 'sala-las-acacias', alt: 'Sala Las Acacias' },
      { img: 'sala-los-alisos', alt: 'Sala Los Alisos' },
      { img: 'sala-living', alt: 'Living de sala velatoria' },
      { img: 'sala-espera', alt: 'Sala de espera con sillones' },
    ],
  },
];

module.exports = {
  sitio, slides, propuestaValor, testimonios, cremacion, parqueCinerario, salasVelatorias, productos,
  oferta, cifras, productosDestacados, puntosDeVenta, prevision, preguntas, quienesSomos, terminos, instalaciones,
};
