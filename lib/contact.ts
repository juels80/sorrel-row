export type ContactErrors = { name?: string; phone?: string };

/** Trims and shortens text sent to the server, where it could be anything. */
export function cleanText(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** Used in the browser, and again on the server. */
export function checkContact(name: string, phone: string): ContactErrors {
  const errors: ContactErrors = {};
  if (!name.trim()) errors.name = "Please add a name.";
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 7 || digits > 15) errors.phone = "Please add a phone number we can call.";
  return errors;
}
