"use client";

import { X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

export function ProfilePickerDialog({ folder, title, children }: { folder: string; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="profile-picker-title"
      onCancel={(event) => {
        event.preventDefault();
        router.replace(folder);
      }}
      className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[600px] overflow-y-auto rounded-[32px] bg-[#f8f7fd] px-6 pt-12 pb-9 text-[#09090b] shadow-[0_22px_55px_#27234e42] backdrop:bg-[#393563]/30 sm:px-9 sm:pt-[52px]"
    >
      <Link href={folder} replace aria-label="Zamknij" className="absolute top-5 right-5 grid size-11 place-items-center rounded-full bg-[#efeff9] text-[#465682] hover:bg-[#e7e5f8] focus-visible:outline-2 focus-visible:outline-violet-600">
        <X aria-hidden="true" className="size-5" />
      </Link>
      <h2 id="profile-picker-title" className="pr-8 text-2xl leading-tight font-bold tracking-tight sm:text-[30px]">
        {title}
      </h2>
      {children}
      <Link href={folder} replace className="mt-5 inline-block text-violet-700 underline underline-offset-2">Wróć do firmy</Link>
    </dialog>
  );
}
