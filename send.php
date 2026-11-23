<?php
/**
 * Contact Form Handler for Laragon & Production
 * Processes submissions from index.html & case-study.html
 * Sends HTML email via PHP mail() (captured by Laragon Mailpit / Sendmail)
 * and logs to local leads.log file.
 */

// Strict error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', '0');

// CORS headers for local testing across origins (e.g. file:// or different local ports)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, X-Requested-With');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Set JSON response header
header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Метод не поддерживается. Разрешен только POST.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Support both standard POST FormData and JSON payloads
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
if (stripos($contentType, 'application/json') !== false) {
    $rawInput = file_get_contents('php://input');
    $inputData = json_decode($rawInput, true) ?? [];
} else {
    $inputData = $_POST;
}

// Honeypot check (anti-spam bot trap)
if (!empty($inputData['website_hp'])) {
    // Silent success for bots
    echo json_encode([
        'success' => true,
        'message' => 'Заявка принята.'
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Extract and sanitize fields
$name    = isset($inputData['name']) ? trim(strip_tags($inputData['name'])) : '';
$email   = isset($inputData['email']) ? trim(filter_var($inputData['email'], FILTER_SANITIZE_EMAIL)) : '';
$phone   = isset($inputData['phone']) ? trim(strip_tags($inputData['phone'])) : '';
$company = isset($inputData['company']) ? trim(strip_tags($inputData['company'])) : '';
$message = isset($inputData['message']) ? trim(strip_tags($inputData['message'])) : '';
$privacy = isset($inputData['privacy']) ? (bool)$inputData['privacy'] : false;

// Validation rules
$errors = [];

if (empty($name) || mb_strlen($name, 'UTF-8') < 2) {
    $errors[] = 'Пожалуйста, укажите ваше имя (минимум 2 символа).';
}

if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = 'Пожалуйста, укажите корректный e-mail адрес.';
}

if (!$privacy && !isset($inputData['privacy'])) {
    $errors[] = 'Необходимо подтвердить согласие с политикой конфиденциальности.';
}

if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'error' => implode(' ', $errors),
        'errors' => $errors
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

// Prepare Email
$to = 'consultant@adsvision.agency'; // Your notification inbox
$subject = 'Новая заявка: ' . $name . (!empty($company) ? ' (' . $company . ')' : '');

// Encode subject for UTF-8 in mail headers
$encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';

$timestamp = date('d.m.Y H:i:s');
$clientIp  = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

// Formatted HTML Email Body
$htmlBody = <<<HTML
<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 24px; color: #0f172a; margin: 0; }
    .email-container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 14px rgba(0,0,0,0.06); }
    .email-header { background: #0d1322; color: #ffffff; padding: 24px 30px; }
    .email-header h1 { margin: 0 0 6px 0; font-size: 20px; font-weight: 700; }
    .email-header p { margin: 0; font-size: 13px; color: #94a3b8; }
    .email-body { padding: 30px; }
    .data-row { margin-bottom: 18px; }
    .data-label { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 4px; }
    .data-value { font-size: 15px; font-weight: 600; color: #0f172a; }
    .message-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; font-size: 14px; line-height: 1.5; color: #334155; }
    .email-footer { background: #f8fafc; border-top: 1px solid #e2e8f0; padding: 16px 30px; font-size: 12px; color: #94a3b8; }
  </style>
</head>
<body>
  <div class="email-container">
    <div class="email-header">
      <h1>Новая заявка на аудит и рекламу</h1>
      <p>Специалист по Google Ads &amp; Meta Ads (DACH / EU)</p>
    </div>
    <div class="email-body">
      <div class="data-row">
        <div class="data-label">Имя клиента</div>
        <div class="data-value">{$name}</div>
      </div>
      <div class="data-row">
        <div class="data-label">E-Mail для связи</div>
        <div class="data-value"><a href="mailto:{$email}" style="color: #6366f1; text-decoration: none;">{$email}</a></div>
      </div>
      <div class="data-row">
        <div class="data-label">Телефон / Мессенджер</div>
        <div class="data-value">{$phone}</div>
      </div>
      <div class="data-row">
        <div class="data-label">Компания / Сайт проекта</div>
        <div class="data-value">{$company}</div>
      </div>
      <div class="data-row">
        <div class="data-label">Сообщение / Задачи по рекламе</div>
        <div class="message-card">{$message}</div>
      </div>
    </div>
    <div class="email-footer">
      Дата отправки: {$timestamp} | IP: {$clientIp} | Сервер: Laragon
    </div>
  </div>
</body>
</html>
HTML;

// Headers for HTML mail
$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=UTF-8',
    'From: adsvision Leads <noreply@googleads.test>',
    'Reply-To: ' . $email,
    'X-Mailer: PHP/' . phpversion()
];

// Send via PHP mail()
$mailSent = @mail($to, $encodedSubject, $htmlBody, implode("\r\n", $headers));

// Also log entry to local leads.log for guaranteed offline backup
$logEntry = [
    'timestamp' => $timestamp,
    'name'      => $name,
    'email'     => $email,
    'phone'     => $phone,
    'company'   => $company,
    'message'   => $message,
    'ip'        => $clientIp,
    'mail_sent' => $mailSent
];

@file_put_contents(
    __DIR__ . '/leads.log',
    json_encode($logEntry, JSON_UNESCAPED_UNICODE) . PHP_EOL,
    FILE_APPEND | LOCK_EX
);

// Return JSON success
http_response_code(200);
echo json_encode([
    'success' => true,
    'message' => 'Спасибо! Ваша заявка успешно отправлена. Я свяжусь с вами в течение рабочего дня.',
    'mail_sent' => $mailSent
], JSON_UNESCAPED_UNICODE);
