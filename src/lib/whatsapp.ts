export function toWhatsappUrl(phone: string | null): string | null {
  if (!phone) return null;

  let digits = phone.replace(/[^0-9]/g, "");
  if (!digits) return null;
  if (digits.startsWith("60")) {
    // Already in international format.
  } else if (digits.startsWith("0")) {
    digits = `60${digits.slice(1)}`;
  } else {
    digits = `60${digits}`;
  }

  return `https://wa.me/${digits}`;
}
