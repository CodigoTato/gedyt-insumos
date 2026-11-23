"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="grid gap-3">
      <label htmlFor="pin" className="text-sm font-medium">PIN de acceso</label>
      <input id="pin" name="pin" type="password" inputMode="numeric" autoComplete="current-password" required className="field text-lg tracking-[0.3em]" />
      {state?.error && <p className="rounded-xl bg-bad-soft px-3 py-2 text-sm text-bad" role="alert">{state.error}</p>}
      <button disabled={pending} className="btn-primary mt-1">{pending ? "Entrando…" : "Entrar"}</button>
    </form>
  );
}
