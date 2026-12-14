<?php

declare(strict_types=1);

/**
 * POST /api/endpoints/send-enquiry.php
 * Receives the website enquiry form and emails it to LEADS_TO_ADDRESS.
 * Response: { ok: bool, message: string }
 */

require __DIR__ . '/../bootstrap.php';
require __DIR__ . '/../config/mail.php';
require __DIR__ . '/../lib/validate.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['ok' => false, 'message' => 'Method not allowed. Use POST.'], 405);
}

// Basic cross-site guard: if an Origin header is sent, it must match our site.
$siteOrigin = env('SITE_ORIGIN');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($siteOrigin !== null && $origin !== '' && rtrim($origin, '/') !== rtrim($siteOrigin, '/')) {
    json_response(['ok' => false, 'message' => 'Request not allowed.'], 403);
}

$data = json_body();

// Honeypot: real users never fill this hidden field. Pretend success to bots.
if (clean_text($data['website'] ?? '') !== '') {
    json_response(['ok' => true, 'message' => 'Enquiry submitted successfully.']);
}

$name = mb_substr(clean_text($data['name'] ?? ''), 0, 120);
$company = mb_substr(clean_text($data['company'] ?? ''), 0, 160);
$phone = mb_substr(clean_text($data['phone'] ?? ''), 0, 40);
$email = clean_email($data['email'] ?? '');
$budget = mb_substr(clean_text($data['budget'] ?? ''), 0, 80);
$notes = mb_substr(clean_text($data['notes'] ?? ''), 0, 3000);

$services = $data['services'] ?? [];
if (!is_array($services)) {
    $services = [];
}
$services = array_slice(array_values(array_filter(array_map(fn ($s) => mb_substr(clean_text($s), 0, 80), $services))), 0, 10);

if ($name === '' || $email === '' || $phone === '' || $notes === '') {
    json_response(['ok' => false, 'message' => 'Please fill all required fields correctly.'], 422);
}

// Per-IP throttle: max 5 enquiries per 10 minutes (file-based, no DB needed).
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$throttleFile = sys_get_temp_dir() . '/pryon_enquiry_' . md5($ip);
$hits = [];
if (is_file($throttleFile)) {
    $hits = array_filter(array_map('intval', explode(',', (string) file_get_contents($throttleFile))), fn ($t) => $t > time() - 600);
}
if (count($hits) >= 5) {
    json_response(['ok' => false, 'message' => 'Too many requests. Please try again in a few minutes.'], 429);
}
$hits[] = time();
file_put_contents($throttleFile, implode(',', $hits), LOCK_EX);

$to = env('LEADS_TO_ADDRESS', 'hello@pryon.in') ?? 'hello@pryon.in';
$subject = 'New project enquiry - ' . ($company !== '' ? $company : $name);

$message = implode("\n", [
    'New project enquiry from pryon website',
    '---------------------------------------',
    'Name: ' . $name,
    'Company: ' . ($company !== '' ? $company : 'Not provided'),
    'Phone: ' . $phone,
    'Email: ' . $email,
    'Services: ' . (empty($services) ? 'None selected' : implode(', ', $services)),
    'Budget: ' . ($budget !== '' ? $budget : 'Not provided'),
    'Project details: ' . $notes,
    'IP: ' . $ip,
    'Submitted at: ' . date('Y-m-d H:i:s T'),
]);

if (!send_transactional_mail($to, $subject, $message, $email, $name)) {
    json_response(['ok' => false, 'message' => 'Unable to send your enquiry right now. Please try again later.'], 500);
}

json_response(['ok' => true, 'message' => 'Enquiry submitted successfully.']);
