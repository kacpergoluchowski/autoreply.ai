"use client";

import { Trash2, Unlink } from "lucide-react";
import { useActionState, useId, useRef } from "react";
import { Button } from "@/components/button";

export function DisconnectProfileButton({ action, title, description, disabled, deleteBusiness = false }: {
  action: (previousMessage: string) => Promise<string>;
  title: string;
  description: string;
  disabled?: boolean;
  deleteBusiness?: boolean;
}) {
  const Icon = deleteBusiness ? Trash2 : Unlink;
  const label = deleteBusiness ? "Usuń firmę" : "Odłącz";
  const disconnectDialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [disconnectError, submitDisconnect, disconnectPending] = useActionState(action, "");

  return (
    <>
      <Button
        variant="secondary"
        disabled={disabled}
        aria-haspopup="dialog"
        onClick={() => disconnectDialog.current?.showModal()}
        className="border-red-600! bg-red-600! px-4! text-white! shadow-none!"
      >
        <span className="inline-flex items-center gap-2">
          <Icon aria-hidden="true" className="size-[18px]" />
          {label}
        </span>
      </Button>
      <dialog
        ref={disconnectDialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-[24px] border border-[#eeeef6] bg-[#faf9fd] p-6 text-[#09090b] shadow-xl backdrop:bg-[#25203b]/45"
      >
        <h2 id={titleId} className="text-xl font-bold">{title}</h2>
        <p id={descriptionId} className="mt-2 text-sm text-[#354364]">
          {description}
        </p>
        {disconnectError && <p role="alert" className="mt-3 text-sm text-red-700">{disconnectError}</p>}
        <form action={submitDisconnect} className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" autoFocus disabled={disconnectPending} onClick={() => disconnectDialog.current?.close()}>
            Anuluj
          </Button>
          <Button type="submit" variant="secondary" disabled={disconnectPending} className="border-red-600! bg-red-600! text-white! shadow-none!">
            {disconnectPending ? (deleteBusiness ? "Usuwanie…" : "Odłączanie…") : label}
          </Button>
        </form>
      </dialog>
    </>
  );
}
