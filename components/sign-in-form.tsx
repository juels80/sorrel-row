"use client";

import { useActionState } from "react";
import { signIn } from "@/app/admin/actions";

export function SignInForm() {
  const [message, action, pending] = useActionState(signIn, "");
  return (
    <form action={action} style={{ maxWidth: 380, marginTop: 36 }}>
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required />
      <button className="btn" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="msg" role="alert">{message}</p>
    </form>
  );
}
