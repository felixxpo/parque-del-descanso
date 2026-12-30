<?php
// Recibe los formularios de Contacto y Reclamos y los envía por correo.
// Requiere que el hosting tenga PHP con la función mail() habilitada.
// Si el envío falla, el sitio le ofrece a la persona mandar el mismo mensaje por WhatsApp o e-mail.

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

$DESTINO = 'consultas@parquedeldescanso.com.ar';
$REMITENTE = 'no-responder@parquedeldescanso.com.ar'; // conviene que sea una casilla del mismo dominio

function responder($codigo, $datos) {
    http_response_code($codigo);
    echo json_encode($datos);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    responder(405, ['ok' => false, 'error' => 'Método no permitido']);
}

// Trampa para robots: el campo está oculto, una persona no lo completa
if (!empty($_POST['sitio_web'])) {
    responder(200, ['ok' => true]);
}

function cortar($texto, $max) {
    return function_exists('mb_substr') ? mb_substr($texto, 0, $max, 'UTF-8') : substr($texto, 0, $max);
}
function campo($nombre, $max = 160, $multilinea = false) {
    $v = trim((string)($_POST[$nombre] ?? ''));
    $v = $multilinea ? str_replace(["\r\n", "\r"], "\n", $v) : preg_replace('/[\r\n\t]+/', ' ', $v);
    return cortar($v, $max);
}

$tipo = campo('tipo', 20) === 'reclamo' ? 'reclamo' : 'contacto';
$nombre = campo('nombre');
$email = campo('email');
$telefono = campo('telefono', 60);
$servicio = campo('servicio', 120);
$mensaje = campo('mensaje', 4000, true);

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $mensaje === '' || ($tipo === 'reclamo' && $nombre === '')) {
    responder(422, ['ok' => false, 'error' => 'Faltan datos obligatorios']);
}

$asunto = $tipo === 'reclamo' ? 'Nuevo reclamo desde el sitio web' : 'Nueva consulta desde el sitio web';
$lineas = [
    $tipo === 'reclamo' ? 'Reclamo recibido desde parquedeldescanso.com.ar/reclamos/' : 'Consulta recibida desde parquedeldescanso.com.ar/contacto/',
    '',
    'Nombre: ' . ($nombre !== '' ? $nombre : '(sin completar)'),
    'E-mail: ' . $email,
];
if ($telefono !== '') $lineas[] = 'Teléfono: ' . $telefono;
if ($servicio !== '') $lineas[] = 'Servicio: ' . $servicio;
$lineas[] = '';
$lineas[] = 'Mensaje:';
$lineas[] = $mensaje;
$lineas[] = '';
$lineas[] = 'Fecha: ' . date('d/m/Y H:i');

$cabeceras = implode("\r\n", [
    'From: Parque del Descanso <' . $REMITENTE . '>',
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);
$asuntoCodificado = '=?UTF-8?B?' . base64_encode($asunto) . '?=';
$cuerpo = implode("\n", $lineas);

$ok = @mail($DESTINO, $asuntoCodificado, $cuerpo, $cabeceras, '-f' . $REMITENTE);
if (!$ok) {
    $ok = @mail($DESTINO, $asuntoCodificado, $cuerpo, $cabeceras);
}

responder($ok ? 200 : 500, ['ok' => (bool)$ok]);
