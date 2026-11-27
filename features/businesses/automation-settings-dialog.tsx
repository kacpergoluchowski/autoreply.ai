"use client";

import { Globe, Layers, MessageCircle, Pencil, Settings, Sparkles, Star, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/button";
import { loadGoogleAutomation, saveGoogleAutomation } from "@/features/businesses/google-automation-action";

const control = "w-full rounded-xl border border-[#ddd9ef] bg-[#faf9fd] px-3 py-2 text-sm shadow-sm sm:w-56";
const badge = "grid size-11 shrink-0 place-items-center rounded-xl bg-[#eee5fc] text-violet-700";
const toggle = "h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-[#cbc9d8] p-0.5 before:block before:size-5 before:rounded-full before:bg-white before:shadow-sm before:transition-transform checked:bg-violet-600 checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-violet-600";

export function AutomationSettingsDialog({ businessId }: { businessId: number }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useId();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  async function open() {
    const currentForm = form.current;
    if (!currentForm) return;
    currentForm.reset();
    setError("");
    setLoaded(false);
    setBusy(true);
    dialog.current?.showModal();
    try {
      const saved: Record<string, string> | null = await loadGoogleAutomation(businessId);
      if (saved) {
        for (const input of currentForm.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>("input, select, textarea")) {
          if (input instanceof HTMLInputElement && (input.type === "radio" || input.type === "checkbox")) {
            input.checked = saved[input.name] === input.value;
          } else if (typeof saved[input.name] === "string") {
            input.value = saved[input.name];
          }
        }
      }
      setLoaded(true);
    } catch {
      setError("Nie udało się wczytać ustawień.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Button variant="secondary" aria-haspopup="dialog" disabled={busy} onClick={open} className="px-4!">
        <span className="inline-flex items-center gap-2"><Settings aria-hidden="true" className="size-[18px]" />Ustawienia automatyzacji</span>
      </Button>
      <dialog ref={dialog} aria-labelledby={title} onCancel={(event) => { if (busy) event.preventDefault(); }} className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-[700px] overflow-y-auto rounded-[24px] bg-[#faf9fd] p-5 text-[#09090b] shadow-2xl backdrop:bg-[#25203b]/35 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <h2 id={title} className="text-xl font-bold tracking-tight sm:text-[28px]">Ustawienia automatyzacji</h2>
          <button type="button" aria-label="Zamknij" onClick={() => dialog.current?.close()} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-violet-100"><X aria-hidden="true" className="size-5" /></button>
        </div>
        <form ref={form} className="mt-4" onSubmit={async (event) => {
          event.preventDefault();
          if (busy || !loaded) return;
          const data = new FormData(event.currentTarget);
          setBusy(true);
          setError("");
          try {
            if (await saveGoogleAutomation(businessId, data)) dialog.current?.close();
            else setError("Nie udało się zapisać ustawień.");
          } catch {
            setError("Nie udało się zapisać ustawień.");
          } finally {
            setBusy(false);
          }
        }}>
          <fieldset disabled={busy || !loaded}>
          <label className="grid gap-3 rounded-2xl border border-violet-200 bg-[#f2edfc] p-3.5">
            <span className="flex items-center gap-3">
              <span className={badge}><Sparkles aria-hidden="true" /></span>
              <span><strong className="block text-lg">Prompt dla AI</strong><span className="text-sm text-slate-700">Instrukcje dla tego profilu Google Business Profile</span></span>
            </span>
            <textarea name="prompt" rows={4} maxLength={4000} placeholder="Opisz styl odpowiedzi i zasady, których AI ma przestrzegać…" className="w-full rounded-xl border border-violet-300 bg-[#faf9fd] p-3 focus-visible:outline-2 focus-visible:outline-violet-600" />
          </label>
          <div className="mt-3 divide-y divide-[#e9e5f2] border-b border-[#e9e5f2]">
            <label className="flex flex-wrap items-center gap-3 py-2">
              <span className={badge}><Layers aria-hidden="true" className="size-5" /></span>
              <span className="min-w-40 flex-1">
                <strong className="block">Tryb publikacji</strong>
                <span className="block text-sm text-slate-700">Jak publikować wygenerowane odpowiedzi</span>
              </span>
              <select name="publication" className={control}>
                <option value="review">Do zatwierdzenia</option>
                <option value="automatic">Automatycznie</option>
              </select>
            </label>
            <fieldset className="min-w-0 py-2" aria-label="Zakres ocen">
              <div className="flex flex-wrap items-center gap-3">
                <span className={badge}><Star aria-hidden="true" className="size-5" /></span>
                <span className="min-w-40 flex-1"><strong className="block">Zakres ocen</strong><span className="block text-sm text-slate-700">Dla jakich ocen generować odpowiedzi</span></span>
                <div className="flex gap-1.5">
                  {["1-5", "3-5", "5"].map((range) => (
                    <label key={range} className="cursor-pointer">
                      <input type="radio" name="rating" value={range} className="peer sr-only" defaultChecked={range === "5"} />
                      <span className="block rounded-full border border-[#ddd9ef] px-3 py-1.5 text-sm font-semibold peer-checked:border-violet-600 peer-checked:bg-violet-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-violet-600">{range.replace("-", "–")}★</span>
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>
            {[
              { icon: MessageCircle, title: "Odpowiadaj na opinie bez komentarza", hint: "Uwzględnij również oceny bez treści", input: <input type="checkbox" role="switch" name="withoutComment" className={toggle} /> },
              { icon: Pencil, title: "Podpis odpowiedzi", hint: "Krótki podpis dodawany pod odpowiedzią", input: <input name="signature" maxLength={120} className={control} /> },
              { icon: Globe, title: "Język odpowiedzi", hint: "Język generowanego tekstu", input: <select name="language" className={control}><option value="pl">Polski</option><option value="en">Angielski</option><option value="review">Język opinii</option></select> },
            ].map(({ icon: Icon, title, hint, input }) => (
              <label key={title} className="flex flex-wrap items-center gap-3 py-2">
                <span className={badge}><Icon aria-hidden="true" className="size-5" /></span>
                <span className="min-w-40 flex-1"><strong className="block">{title}</strong><span className="block text-sm text-slate-700">{hint}</span></span>
                {input}
              </label>
            ))}
          </div>
          </fieldset>
          {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
          {busy && <p role="status" className="mt-3 text-sm">{loaded ? "Zapisywanie…" : "Wczytywanie…"}</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>Anuluj</Button>
            <Button type="submit" disabled={busy || !loaded}>Zapisz ustawienia</Button>
          </div>
        </form>
      </dialog>
    </>
  );
}
