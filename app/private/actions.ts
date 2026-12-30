"use server";

import { PRIVATE_MAX, PRIVATE_MIN, pairings, type Pairing } from "@/lib/booking";
import { checkContact, cleanText, type ContactErrors } from "@/lib/contact";
import { causeOf } from "@/lib/db/client";
import { saveEnquiry } from "@/lib/db/enquiries";
import { countTry } from "@/lib/db/limits";

export type EnquiryRequest = { guests: number; pairing: Pairing; name: string; phone: string; occasion: string };
export type EnquiryResult = { ok: true } | { ok: false; errors?: ContactErrors; message?: string };

/** Anyone can call this directly, not only through the form, so everything is checked again here. */
export async function sendEnquiry(request: EnquiryRequest): Promise<EnquiryResult> {
  const { guests, pairing } = request;
  const name = cleanText(request.name, 80);
  const phone = cleanText(request.phone, 80);
  const occasion = cleanText(request.occasion, 120);

  const errors = checkContact(name, phone);
  if (Object.keys(errors).length) return { ok: false, errors };

  const valid =
    Number.isInteger(guests) && guests >= PRIVATE_MIN && guests <= PRIVATE_MAX && pairings.some((p) => p.id === pairing);
  if (!valid) return { ok: false, message: "Please check the number of guests and the pairing." };

  try {
    const wait = await countTry("enquiry");
    if (wait) return { ok: false, message: wait };
    await saveEnquiry({ guests, pairing, name, phone, occasion });
    return { ok: true };
  } catch (error) {
    console.error("Enquiry not saved:", causeOf(error));
    return { ok: false, message: "We couldn’t save your enquiry. Please try again in a moment." };
  }
}
