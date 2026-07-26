export function normalizePrice(value: string): number | null {
  const normalized = value.replace(/\s+/g, " ").trim();
  if (!normalized) {
    return null;
  }

  const match = normalized.match(/(\d[\d.]*)\s*[,.]\s*(\d{2})/);
  if (match) {
    const whole = match[1].replace(/\./g, "");
    const price = Number(`${whole}.${match[2]}`);
    return Number.isFinite(price) ? Math.round(price) : null;
  }

  const digits = normalized.replace(/[^\d]/g, "");
  if (!digits) {
    return null;
  }

  const price = Number(digits);
  return Number.isFinite(price) ? price : null;
}
