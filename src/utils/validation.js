export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidPakistaniPhone(phone) {
  const cleaned = String(phone || '').trim().replace(/\s+/g, '');
  // Supports 03xx-xxxxxxx or 03xxxxxxxxx
  return /^03\d{2}-?\d{7}$/.test(cleaned);
}

export function isNotPastDate(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const chosen = new Date(`${dateStr}T00:00:00`);
  return !Number.isNaN(chosen.getTime()) && chosen >= today;
}
