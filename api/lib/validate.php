<?php

declare(strict_types=1);

/**
 * Shared input sanitization. clean_text() is lifted verbatim from the
 * original root-level send-strategy-call.php / send-deck-download.php
 * (previously copy-pasted in both) so every endpoint shares one definition.
 */

/**
 * Trim, strip any HTML tags, and collapse internal whitespace. This is the
 * exact pattern the two original lead-mail scripts used.
 */
function clean_text($value): string
{
    if (!is_string($value)) {
        return '';
    }

    $value = trim($value);
    $value = strip_tags($value);
    return preg_replace('/\s+/', ' ', $value) ?? '';
}

/**
 * Validate + normalize an email address. Returns the normalized address or
 * '' when invalid/blank.
 */
function clean_email($value): string
{
    $email = filter_var(trim((string) $value), FILTER_VALIDATE_EMAIL);
    return $email !== false ? $email : '';
}
