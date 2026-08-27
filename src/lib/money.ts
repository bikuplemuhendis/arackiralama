export const KURUS_PER_LIRA = 100;

export function liraToKurus(lira: number): number {
  return Math.round(lira * KURUS_PER_LIRA);
}

export function kurusToLira(kurus: number): number {
  return kurus / KURUS_PER_LIRA;
}

export function formatMoney(
  kurus: number,
  locale = "tr",
  currency = "TRY",
): string {
  const amount = kurusToLira(kurus);
  try {
    return new Intl.NumberFormat(locale === "tr" ? "tr-TR" : locale === "de" ? "de-DE" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${amount.toFixed(0)} ${currency}`;
  }
}
