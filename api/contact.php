<?php
/**
 * POST /api/contacto — recibe el formulario de contacto.
 * Responde JSON si el cliente lo pide (fetch) o redirige a /contacto?estado=… (sin JS).
 */

$wantsJson = stripos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;

function contact_respond(bool $ok, string $message, int $code, bool $json): void
{
    if ($json) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo json_encode(['success' => $ok, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . url('/contacto?estado=' . ($ok ? 'ok' : 'error')) . '#contenido', true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    contact_respond(false, 'Método no permitido.', 405, true);
}

$field = fn (string $k, int $max) => trim(mb_substr((string) ($_POST[$k] ?? ''), 0, $max));
$oneLine = fn (string $v) => preg_replace('/[\r\n\t]+/', ' ', $v);

$nombre   = $oneLine($field('nombre', 100));
$email    = $oneLine($field('email', 150));
$empresa  = $oneLine($field('empresa', 120));
$telefono = $oneLine($field('telefono', 30));
$tipo     = $oneLine($field('tipo', 40));
$mensaje  = $field('mensaje', 5000);

$OK_MSG = 'Mensaje enviado. Te responderemos en menos de 24 horas hábiles.';

// --- Anti-spam: campo trampa y envíos demasiado rápidos (bots). Se responde "ok" sin enviar.
$elapsed = time() - (int) ($_POST['t'] ?? 0);
if (($_POST['web'] ?? '') !== '' || $elapsed < 3) {
    contact_respond(true, $OK_MSG, 200, $wantsJson);
}

// --- Validación
$tipos = array_map(fn ($s) => $s['name'], services()) + ['nova-pos' => 'Nova POS', 'otro' => 'Otro'];
if ($nombre === '' || $mensaje === '' || mb_strlen($mensaje) < 10) {
    contact_respond(false, 'Completa tu nombre y cuéntanos un poco más sobre tu proyecto.', 422, $wantsJson);
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    contact_respond(false, 'El correo no parece válido. Revísalo, por favor.', 422, $wantsJson);
}
if (!isset($tipos[$tipo])) {
    contact_respond(false, 'Selecciona el tipo de proyecto.', 422, $wantsJson);
}

// --- Límite: 5 envíos por hora por IP
$dir = ROOT . '/storage/ratelimit';
if (!is_dir($dir)) {
    @mkdir($dir, 0775, true);
}
$ipFile = $dir . '/' . sha1($_SERVER['REMOTE_ADDR'] ?? 'x');
$hits = array_filter(
    is_file($ipFile) ? (array) json_decode((string) file_get_contents($ipFile), true) : [],
    fn ($ts) => $ts > time() - 3600
);
if (count($hits) >= 5) {
    contact_respond(false, 'Recibimos varios mensajes desde tu conexión. Inténtalo más tarde o escríbenos por WhatsApp.', 429, $wantsJson);
}
$hits[] = time();
@file_put_contents($ipFile, json_encode(array_values($hits)), LOCK_EX);

// --- Respaldo local (por si el correo falla). storage/ está bloqueado al público.
@file_put_contents(
    ROOT . '/storage/contact.log',
    json_encode(compact('nombre', 'email', 'empresa', 'telefono', 'tipo', 'mensaje') + ['fecha' => date('c')], JSON_UNESCAPED_UNICODE) . "\n",
    FILE_APPEND | LOCK_EX
);

// --- Correo
$subject = 'Nuevo contacto web: ' . $nombre . ' — ' . $tipos[$tipo];
$body = implode("\n", [
    'Nuevo mensaje desde el formulario de dev-line.net',
    str_repeat('-', 48),
    'Nombre:    ' . $nombre,
    'Correo:    ' . $email,
    'Empresa:   ' . ($empresa ?: '—'),
    'Teléfono:  ' . ($telefono ?: '—'),
    'Proyecto:  ' . $tipos[$tipo],
    'Fecha:     ' . date('d/m/Y H:i'),
    str_repeat('-', 48),
    '',
    $mensaje,
    '',
]);

$headers = implode("\r\n", [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: DevLine Web <' . cfg('mail_from') . '>',
    'Reply-To: ' . mb_encode_mimeheader($nombre, 'UTF-8') . ' <' . $email . '>',
    'X-Mailer: DevLine',
]);

$sent = @mail(
    cfg('contact_to'),
    mb_encode_mimeheader($subject, 'UTF-8'),
    $body,
    $headers,
    '-f' . cfg('mail_from')
);

if (!$sent) {
    error_log('[contacto] mail() falló para ' . $email);
    contact_respond(false, 'No pudimos enviar tu mensaje en este momento. Escríbenos por WhatsApp al ' . cfg('phone') . '.', 500, $wantsJson);
}

contact_respond(true, $OK_MSG, 200, $wantsJson);
