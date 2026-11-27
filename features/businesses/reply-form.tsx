"use client";

import { Pencil, RefreshCw, Send } from "lucide-react";
import { useActionState, useRef } from "react";
import { Button } from "@/components/button";

export function ReplyForm({ action, label, maxLength }: {
  action: (previousMessage: string, data: FormData) => Promise<string>;
  label: string;
  maxLength: number;
}) {
  const [message, submit, pending] = useActionState(action, "");
  const field = useRef<HTMLTextAreaElement>(null);

  return (
    <form action={submit} className="grid gap-3 rounded-[20px] border border-[#eeeef6] bg-[#faf9fd] p-5 shadow-[0_3px_8px_#24255b0a]">
      <label className="grid gap-3 text-xl font-bold">
        {label}
        <textarea ref={field} name="comment" required maxLength={maxLength} rows={3} readOnly={pending}
          placeholder="Napisz odpowiedź…"
          className="w-full rounded-2xl border border-violet-200 bg-[#f0ebfb] p-3 text-base font-normal" />
      </label>
      {message && <p role="status" className="text-sm text-[#354364]">{message}</p>}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <Button type="submit" disabled={pending} className="flex-auto">
          <span className="inline-flex items-center justify-center gap-2">
            <Send aria-hidden="true" className="size-4 shrink-0" />
            {pending ? "Publikowanie…" : "Opublikuj odpowiedź"}
          </span>
        </Button>
        <Button variant="secondary" disabled={pending} onClick={() => field.current?.focus()} className="flex-auto">
          <span className="inline-flex items-center justify-center gap-2">
            <Pencil aria-hidden="true" className="size-4 shrink-0" />
            Edytuj
          </span>
        </Button>
        <Button variant="secondary" disabled className="flex-auto">
          <span className="inline-flex items-center justify-center gap-2">
            <RefreshCw aria-hidden="true" className="size-4 shrink-0" />
            Wygeneruj ponownie
          </span>
        </Button>
      </div>
    </form>
  );
}
