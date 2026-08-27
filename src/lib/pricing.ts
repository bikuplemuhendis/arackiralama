export type ExtraQuoteInput = {
  dailyRateKurus: number;
  oneTimeKurus: number;
  quantity?: number;
};

export type QuoteInput = {
  dailyRateKurus: number;
  pickupAt: Date;
  dropoffAt: Date;
  extras?: ExtraQuoteInput[];
  oneWayFeeKurus?: number;
  percentOff?: number | null;
  amountOffKurus?: number | null;
  taxRate?: number;
};

export type Quote = {
  days: number;
  vehicleSubtotalKurus: number;
  extrasTotalKurus: number;
  oneWayFeeKurus: number;
  subtotalKurus: number;
  discountKurus: number;
  taxKurus: number;
  totalKurus: number;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function rentalDays(pickupAt: Date, dropoffAt: Date): number {
  const diff = dropoffAt.getTime() - pickupAt.getTime();
  if (Number.isNaN(diff) || diff <= 0) return 1;
  return Math.max(1, Math.ceil(diff / DAY_MS));
}

export function extraAmountKurus(extra: ExtraQuoteInput, days: number): number {
  const qty = extra.quantity && extra.quantity > 0 ? extra.quantity : 1;
  return (extra.dailyRateKurus * days + extra.oneTimeKurus) * qty;
}

export function applyDiscount(
  subtotalKurus: number,
  percentOff?: number | null,
  amountOffKurus?: number | null,
): number {
  let discount = 0;
  if (percentOff && percentOff > 0) {
    discount += Math.round((subtotalKurus * Math.min(percentOff, 100)) / 100);
  }
  if (amountOffKurus && amountOffKurus > 0) {
    discount += amountOffKurus;
  }
  return Math.min(subtotalKurus, Math.max(0, discount));
}

export function calculateQuote(input: QuoteInput): Quote {
  const days = rentalDays(input.pickupAt, input.dropoffAt);
  const vehicleSubtotalKurus = input.dailyRateKurus * days;
  const extrasTotalKurus = (input.extras ?? []).reduce(
    (sum, extra) => sum + extraAmountKurus(extra, days),
    0,
  );
  const oneWayFeeKurus = input.oneWayFeeKurus ?? 0;
  const subtotalKurus = vehicleSubtotalKurus + extrasTotalKurus + oneWayFeeKurus;
  const discountKurus = applyDiscount(
    subtotalKurus,
    input.percentOff,
    input.amountOffKurus,
  );
  const afterDiscount = Math.max(0, subtotalKurus - discountKurus);
  const taxRate = input.taxRate ?? 0;
  const taxKurus = Math.round(afterDiscount * taxRate);
  return {
    days,
    vehicleSubtotalKurus,
    extrasTotalKurus,
    oneWayFeeKurus,
    subtotalKurus,
    discountKurus,
    taxKurus,
    totalKurus: afterDiscount + taxKurus,
  };
}

export function pickSeasonalRate(
  baseDailyRateKurus: number,
  seasons: { startsOn: Date; endsOn: Date; dailyRateKurus: number }[],
  pickupAt: Date,
): number {
  const match = seasons.find(
    (season) => pickupAt >= season.startsOn && pickupAt <= season.endsOn,
  );
  return match?.dailyRateKurus ?? baseDailyRateKurus;
}
