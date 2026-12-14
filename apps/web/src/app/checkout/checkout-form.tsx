"use client";

import { HandCoins } from "lucide-react";
import Image from "next/image";
import { startTransition, useActionState, useState } from "react";
import { BD_LOCATIONS, computeTotals, DIVISIONS } from "@feeror/core";
import { formatPrice } from "@feeror/ui/money";
import { checkoutAction, type ActionState } from "@/app/actions";

type Item = {
  variantId: string;
  title: string;
  label: string;
  quantity: number;
  unitPrice: number;
  image: string | null;
};

const input = "field aria-invalid:border-oxide";

export function CheckoutForm({
  items,
  defaults,
}: {
  items: Item[];
  defaults: { fullName: string; email: string; phone: string };
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(checkoutAction, {});
  const [division, setDivision] = useState("Dhaka");
  const [district, setDistrict] = useState("Dhaka");
  const totals = computeTotals(
    items.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity })),
    district,
  );
  const err = (k: string) => state.fieldErrors?.[k];

  return (
    <form
      // Submitting via onSubmit (not `action`) stops React from clearing what the
      // shopper typed when the server returns a validation or stock error.
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="grid gap-12 lg:grid-cols-[1fr_380px]"
    >
      <div className="min-w-0 space-y-6">
        <fieldset className="[&>legend+*]:clear-both min-w-0 space-y-4 rounded-[24px] bg-surface p-6 md:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl">Contact</legend>
          <Field label="Full name" error={err("fullName")}>
            <input
              name="fullName"
              defaultValue={defaults.fullName}
              autoComplete="name"
              required
              className={input}
              aria-invalid={!!err("fullName")}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mobile number" error={err("phone")}>
              <input
                name="phone"
                defaultValue={defaults.phone}
                type="tel"
                inputMode="tel"
                placeholder="01XXXXXXXXX"
                autoComplete="tel"
                required
                className={input}
                aria-invalid={!!err("phone")}
              />
            </Field>
            <Field label="Email (optional)" error={err("email")}>
              <input
                name="email"
                defaultValue={defaults.email}
                type="email"
                autoComplete="email"
                className={input}
                aria-invalid={!!err("email")}
              />
            </Field>
          </div>
        </fieldset>

        <fieldset className="[&>legend+*]:clear-both min-w-0 space-y-4 rounded-[24px] bg-surface p-6 md:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl">Delivery address</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Division" error={err("division")}>
              <select
                name="division"
                value={division}
                onChange={(e) => {
                  setDivision(e.target.value);
                  setDistrict(BD_LOCATIONS[e.target.value]?.[0] ?? "");
                }}
                className={input}
              >
                {DIVISIONS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="District" error={err("district")}>
              <select
                name="district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className={input}
              >
                {(BD_LOCATIONS[division] ?? []).map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Area / Thana" error={err("area")}>
            <input
              name="area"
              placeholder="e.g. Dhanmondi"
              required
              className={input}
              aria-invalid={!!err("area")}
            />
          </Field>
          <Field label="Address" error={err("line1")}>
            <input
              name="line1"
              placeholder="House, road, block, landmark"
              autoComplete="street-address"
              required
              className={input}
              aria-invalid={!!err("line1")}
            />
          </Field>
          <Field label="Order note (optional)">
            <textarea name="note" rows={2} className={input} />
          </Field>
        </fieldset>

        <fieldset className="[&>legend+*]:clear-both min-w-0 rounded-[24px] bg-surface p-6 md:p-8">
          <legend className="float-left mb-5 w-full font-display text-2xl">Payment</legend>
          <label className="flex items-center gap-4 rounded-2xl border-2 border-ink p-4 text-sm">
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              defaultChecked
              className="h-4 w-4 accent-ink"
            />
            <HandCoins size={22} strokeWidth={1.6} />
            <span>
              <span className="font-medium">Cash on Delivery</span>
              <span className="block text-stone">Pay in cash when your order arrives.</span>
            </span>
          </label>
          <p className="mt-2 text-xs text-stone">bKash and card payments are coming soon.</p>
        </fieldset>
      </div>

      <aside className="h-fit rounded-[24px] bg-surface p-6 lg:sticky lg:top-24">
        <p className="mb-5 font-display text-2xl">Your order</p>
        <ul className="space-y-4">
          {items.map((i) => (
            <li key={i.variantId} className="flex gap-3 text-sm">
              <div className="relative h-20 w-16 shrink-0 rounded-lg bg-canvas">
                {i.image && (
                  <Image
                    src={i.image}
                    alt=""
                    fill
                    sizes="64px"
                    className="rounded-lg object-cover"
                  />
                )}
                <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-surface">
                  {i.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{i.title}</p>
                <p className="text-stone">{i.label}</p>
              </div>
              <p className="tabular-nums">{formatPrice(i.unitPrice * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-6 space-y-2 border-t border-line pt-4 text-sm">
          <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
          <Row
            label={`Delivery (${district === "Dhaka" ? "inside Dhaka" : "outside Dhaka"})`}
            value={totals.shippingFee === 0 ? "Free" : formatPrice(totals.shippingFee)}
          />
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatPrice(totals.total)}</dd>
          </div>
        </dl>
        {state.error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {state.error}
          </p>
        )}
        <button type="submit" disabled={pending} className="btn btn-dark mt-6 h-14 w-full">
          {pending ? "Placing order…" : `Place order, ${formatPrice(totals.total)}`}
        </button>
        <p className="mt-3 text-center text-xs text-stone">
          We&apos;ll call to confirm before dispatch.
        </p>
      </aside>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block min-w-0 text-sm">
      <span className="mb-1.5 block font-medium">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-danger">{error}</span>}
    </label>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <dt className="text-iron">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
