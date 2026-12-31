"use client";

import { useActionState } from "react";
import { createBulletinPost } from "@/modules/bulletin/actions";

const inputClass = "mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm";

export function BulletinForm() {
  const [state, formAction, pending] = useActionState(createBulletinPost, undefined);

  return (
    <form action={formAction} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
      {state?.ok === false && <p role="alert" className="sm:col-span-2 text-sm font-medium text-red-700">{state.error}</p>}
      {state?.ok === true && <p role="status" className="sm:col-span-2 text-sm font-medium text-emerald-700">Bulletin post published.</p>}

      <label className="text-sm font-semibold text-slate-700">
        Type
        <select name="category" required className={inputClass}>
          <option value="PENGUMUMAN">Announcement</option>
          <option value="ACARA">Event</option>
        </select>
      </label>

      <label className="text-sm font-semibold text-slate-700">
        Event date (optional)
        <input name="eventDate" type="datetime-local" className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Title
        <input name="title" required minLength={5} maxLength={160} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Event location (optional)
        <input name="eventLocation" maxLength={200} className={inputClass} />
      </label>

      <label className="text-sm font-semibold text-slate-700 sm:col-span-2">
        Content
        <textarea name="body" required minLength={10} maxLength={5000} rows={6} className={inputClass} />
      </label>

      <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
        <input name="isPinned" type="checkbox" />
        Pin this post to the top
      </label>

      <button type="submit" disabled={pending} className="rounded-md bg-[#002060] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 sm:w-fit">
        {pending ? "Publishing..." : "Publish bulletin"}
      </button>
    </form>
  );
}
