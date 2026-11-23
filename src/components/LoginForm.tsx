"use client";

import { useActionState } from "react";
import { login } from "@/app/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="grid gap-3">
      <label htmlFor="pin" className="text-sm font-medium">PIN de acceso</label>
      <input
        id="pin"
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="current-password"
        required
        className="rounded-md border border-line bg-surface px-3 py-2 text-lg focus:outline-2 focus:outline-accent"
      />
      {state?.error && <p className="rounded-md bg-bad-soft px-3 py-2 text-sm text-bad">{state.error}</p>}
      <button
        disabled={pending}
        className="rounded-md bg-accent px-4 py-2 font-medium text-accent-fg disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
