"use client";

import { startTransition, useActionState } from "react";
import { createOwnerAction } from "./actions";

const input = "field";

export function SetupForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(createOwnerAction, {});
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
    >
      <input type="hidden" name="token" value={token} />
      <label className="block text-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-iron">Full name</span>
        <input name="name" required autoComplete="name" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-iron">Email</span>
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm">
        <span className="mb-1.5 block text-[13px] font-medium text-iron">
          Password (10+ characters)
        </span>
        <input
          name="password"
          type="password"
          required
          minLength={10}
          autoComplete="new-password"
          className={input}
        />
      </label>
      {state.error && (
        <p role="alert" className="text-sm text-danger">
          {state.error}
        </p>
      )}
      <button disabled={pending} className="btn btn-dark w-full !py-3.5">
        {pending ? "Creating…" : "Create owner account"}
      </button>
    </form>
  );
}
