// Contenido del sitio de Parque del Descanso.
// Los textos, precios, puntos de venta y preguntas están en src/contenido.json.
// Se editan desde el panel (/admin) o a mano en ese archivo; después, `npm run build` regenera /public.
//
// Notas sobre el contenido:
// - Una palabra entre asteriscos (*así*) sale en dorado en los títulos.
// - cifras.numeros[].valor: mientras esté vacío, el sitio muestra "Dato a confirmar".
// - testimonios: { texto, nombre, detalle }. Mientras no haya, la Home muestra la caja de comentarios de Google.
// - img: nombre de una foto de public/img sin extensión (tiene que existir <nombre>.jpg y <nombre>-800.jpg).
const fs = require('fs');
const path = require('path');

const ARCHIVO = path.join(__dirname, 'contenido.json');

// El panel arma la vista previa con un borrador: lo deja en global.__contenidoPDD antes de cargar las plantillas.
module.exports = global.__contenidoPDD || JSON.parse(fs.readFileSync(ARCHIVO, 'utf8'));
