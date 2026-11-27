"use client";

import { Building2, Plus, X } from "lucide-react";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/button";
import { createBusinessAction } from "@/features/businesses/create-business-action";

export function AddBusinessDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => dialog.current?.close();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const data = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const message = await createBusinessAction(data);
        if (message) setError(message);
        else close();
      } catch {
        setError("Nie udało się dodać firmy. Spróbuj ponownie.");
      }
    });
  }

  return (
    <>
      <Button
        aria-haspopup="dialog"
        className="min-w-[168px] px-7! shadow-[0_4px_10px_#6232fd30]"
        onClick={() => dialog.current?.showModal()}
      >
        <span className="inline-flex items-center gap-3">
          <Plus aria-hidden="true" className="size-5" />
          Dodaj firmę
        </span>
      </Button>

      <dialog
        ref={dialog}
        aria-labelledby="add-business-title"
        className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[590px] overflow-y-auto rounded-[30px] bg-[#f8f7ff] p-6 text-[#09090b] shadow-[0_20px_50px_#27234e32] backdrop:bg-[#393563]/30 sm:p-8 xl:translate-x-[92px]"
        onCancel={(event) => { if (pending) event.preventDefault(); }}
        onClose={(event) => {
          event.currentTarget.querySelector("form")?.reset();
          setError(null);
        }}
      >
        <form method="dialog" onSubmit={submit}>
          <div className="flex items-center gap-4 sm:gap-6">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#ebe4ff] text-[#6535ff]">
              <Building2 aria-hidden="true" className="size-7" />
            </span>
            <h2 id="add-business-title" className="text-2xl font-bold tracking-tight sm:text-[30px]">Dodaj firmę</h2>
            <button
              type="button"
              onClick={close}
              disabled={pending}
              aria-label="Zamknij"
              className="ml-auto grid size-11 shrink-0 cursor-pointer place-items-center self-start rounded-full bg-[#efeff9] text-[#56618a] hover:bg-[#e7e5f8] focus-visible:outline-2 focus-visible:outline-violet-600"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>

          <label className="mt-8 block text-base font-semibold sm:text-lg">
            Nazwa folderu
            <input
              name="name"
              type="text"
              placeholder="Wpisz nazwę folderu..."
              autoFocus
              required
              maxLength={100}
              readOnly={pending}
              pattern=".*\S.*"
              className="mt-2 h-[54px] w-full rounded-[14px] border border-[#c8ccea] px-5 text-base font-normal placeholder:text-[#56618a] focus-visible:outline-2 focus-visible:outline-violet-600 sm:text-lg"
            />
          </label>

          {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}

          <div className="mt-8 flex justify-end gap-3 sm:mt-11 sm:gap-3.5">
            <Button variant="secondary" onClick={close} disabled={pending} className="min-w-[100px] sm:min-w-[108px]">Anuluj</Button>
            <Button type="submit" disabled={pending} className="min-w-[100px] sm:min-w-[112px]">
              {pending ? "Zapisywanie…" : "Dodaj"}
            </Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
