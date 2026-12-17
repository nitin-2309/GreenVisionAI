/**
 * Formats compact report/badge counts: returns "100+" for 100 or more,
 * and the exact count for 0–99.
 */
export function formatCompactCount(count) {
    const num = Number(count ?? 0);
    if (Number.isNaN(num) || num < 0) return "0";
    return num >= 100 ? "100+" : String(num);
}
