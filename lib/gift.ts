// Gift card amounts and rules. Shared by the page and the server.
import { DINNER_PRICE, dinnerTotal, dollars } from "./booking";

export const giftAmounts = [
  { value: DINNER_PRICE, label: `${dollars(DINNER_PRICE)}, one dinner` },
  { value: dinnerTotal(2, "none"), label: `${dollars(dinnerTotal(2, "none"))}, dinner for two` },
  { value: dinnerTotal(2, "wine"), label: `${dollars(dinnerTotal(2, "wine"))}, two with wine` },
];

/** Longer names and messages don't fit on the card. */
export const GIFT_NAME_MAX = 24;
export const GIFT_MESSAGE_MAX = 70;

export type GiftErrors = { to?: string; from?: string };

/** Used in the browser, and again on the server. */
export function checkGift(to: string, from: string): GiftErrors {
  const errors: GiftErrors = {};
  if (!to.trim()) errors.to = "Please add who it’s for.";
  if (!from.trim()) errors.from = "Please add who it’s from.";
  return errors;
}
