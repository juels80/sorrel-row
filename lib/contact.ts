export type ContactErrors = { name?: string; phone?: string };

/** Used in the browser now, and again on the server from step 4. */
export function checkContact(name: string, phone: string): ContactErrors {
  const errors: ContactErrors = {};
  if (!name.trim()) errors.name = "Please add a name.";
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 7 || digits > 15) errors.phone = "Please add a phone number we can call.";
  return errors;
}
