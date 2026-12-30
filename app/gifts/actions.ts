"use server";

import { cleanText } from "@/lib/contact";
import { causeOf } from "@/lib/db/client";
import { saveGiftCard } from "@/lib/db/gift-cards";
import { countTry } from "@/lib/db/limits";
import { getMenu } from "@/lib/db/menu";
import { GIFT_MESSAGE_MAX, GIFT_NAME_MAX, checkGift, giftAmounts, type GiftErrors } from "@/lib/gift";

/** `dish` is the name of the dish on the front. */
export type GiftRequest = { amount: number; dish: string; to: string; from: string; message: string };
export type GiftResult = { ok: true; code: string } | { ok: false; errors?: GiftErrors; message?: string };

/** Anyone can call this directly, not only through the form, so everything is checked again here. */
export async function createGiftCard(request: GiftRequest): Promise<GiftResult> {
  const { amount, dish } = request;
  const to = cleanText(request.to, GIFT_NAME_MAX);
  const from = cleanText(request.from, GIFT_NAME_MAX);
  const message = cleanText(request.message, GIFT_MESSAGE_MAX);

  const errors = checkGift(to, from);
  if (Object.keys(errors).length) return { ok: false, errors };

  try {
    if (!giftAmounts.some((a) => a.value === amount)) return { ok: false, message: "Please choose one of the amounts." };
    if (!(await getMenu()).some((course) => course.dish.name === dish)) {
      return { ok: false, message: "That dish has just left the menu. Reload the page to see the new ones." };
    }
    const wait = await countTry("gift");
    if (wait) return { ok: false, message: wait };
    return { ok: true, code: await saveGiftCard({ amount, dish, to, from, message }) };
  } catch (error) {
    console.error("Gift card not saved:", causeOf(error));
    return { ok: false, message: "We couldn’t save your gift card. Please try again in a moment." };
  }
}
