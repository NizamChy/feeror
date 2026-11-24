"use client";

import { useActionState } from "react";
import { createOwnerAction } from "./actions";

const input = "w-full border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-ink";

export function SetupForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(createOwnerAction, {});
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <label className="block text-sm">
        <span className="mb-1 block text-iron">Full name</span>
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-iron">Email</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-iron">Password (10+ characters)</span>
        <input name="password" type="password" required minLength={10} autoComplete="new-password" className={input} />
      </label>
      {state.error && <p className="text-sm text-oxide">{state.error}</p>}
      <button disabled={pending} className="w-full bg-ink py-3 text-sm text-bone hover:bg-oxide disabled:bg-stone">
        {pending ? "Creating…" : "Create owner account"}
      </button>
    </form>
  );
}
