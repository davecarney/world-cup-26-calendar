export function escapeIcsText(value) {
    return String(value ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\r\n|\n|\r/g, '\\n');
}

export function sanitizeIcsUid(value) {
    return String(value ?? '').replace(/[^\w@.-]/g, '');
}

export function sanitizeIcsDateTime(value) {
    const sanitized = String(value ?? '').replace(/[^\dT]/g, '');

    if (/^\d{8}T\d{6}$/.test(sanitized)) {
        return sanitized;
    }

    throw new Error(`Invalid ICS datetime: ${value}`);
}
