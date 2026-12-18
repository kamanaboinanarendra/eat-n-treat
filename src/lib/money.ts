/**
 * Money helpers using integer paise to avoid floating-point rounding bugs.
 * ₹60 = 6000 paise.
 */
export function formatRupeesFromPaise(paise: number): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safePaise / 100;
  if (safePaise % 100 === 0) {
    return `₹${rupees.toFixed(0)}`;
  }
  return `₹${rupees.toFixed(2)}`;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}
