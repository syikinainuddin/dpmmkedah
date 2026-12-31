"use client";

import { useActionState } from "react";
import { createMarketplaceListing } from "@/modules/marketplace/actions";

const inputClass = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function ListingForm() {
  const [state, formAction, pending] = useActionState(createMarketplaceListing, undefined);

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
      {state?.ok === false && <p role="alert" className="sm:col-span-2 text-sm font-medium text-red-700">{state.error}</p>}
      {state?.ok === true && <p role="status" className="sm:col-span-2 text-sm font-medium text-emerald-700">Listing published.</p>}

      <label className="text-sm font-semibold text-slate-700">
        Listing type
        <select name="listingType" required className={inputClass}>
          <option value="TAWARAN">Offer</option>
          <option value="MENCARI">Request</option>
        </select>
      </label>

      <label className="text-sm font-semibold text-slate-700">
        Category
        <input name="category" required minLength={2} maxLength={60} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700">
        Title
        <input name="title" required minLength={5} maxLength={120} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700">
        Price (RM, optional)
        <input name="priceRm" type="number" min="0" step="0.01" className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Location
        <input name="location" maxLength={100} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Interests or topics (comma-separated)
        <input name="topics" maxLength={300} placeholder="e.g. halal food, catering, SME technology" className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Description
        <textarea name="description" required minLength={10} maxLength={2000} rows={4} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Photo or infographic (optional, JPEG, PNG or WebP, 3 MB max)
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" className={`${inputClass} file:mr-3 file:border-0 file:bg-slate-100 file:px-3 file:py-2`} />
      </label>

      <button type="submit" disabled={pending} className="rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 sm:w-fit">
        {pending ? "Publishing..." : "Publish listing"}
      </button>
    </form>
  );
}
