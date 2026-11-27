"use client";

import { Eye, EyeOff, Lock, Mail, User, type LucideIcon } from "lucide-react";
import { useActionState, useState } from "react";
import { Button } from "@/components/button";

const fieldClass = "flex min-h-13 items-center gap-3 rounded-[14px] border border-[#dddfee] bg-white/25 px-4 text-[#535e7c] focus-within:border-violet-500";
const inputClass = "min-w-0 flex-1 bg-transparent py-2 text-base text-[#09090b] outline-none placeholder:text-[#535e7c]";

const iconClass = "size-5 shrink-0";

type FieldProps = {
  name: string;
  label: string;
  icon: LucideIcon;
  autoComplete: string;
  type?: "text" | "email" | "password";
};

function Field({ name, label, icon: Icon, autoComplete, type = "text" }: FieldProps) {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = type === "password";
  const PasswordIcon = passwordVisible ? Eye : EyeOff;

  return (
    <div className={isPassword ? `${fieldClass} pr-2` : fieldClass}>
      <label className="flex min-w-0 flex-1 items-center gap-3">
        <Icon aria-hidden="true" className={iconClass} />
        <span className="sr-only">{label}</span>
        <input
          className={inputClass}
          name={name}
          type={isPassword && passwordVisible ? "text" : type}
          autoComplete={autoComplete}
          placeholder={label}
          required
        />
      </label>
      {isPassword && (
        <button
          type="button"
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-violet-700"
          aria-label={passwordVisible ? "Ukryj hasło" : "Pokaż hasło"}
          onClick={() => setPasswordVisible((visible) => !visible)}
        >
          <PasswordIcon aria-hidden="true" className={iconClass} />
        </button>
      )}
    </div>
  );
}

const fieldDetails = {
  login: { label: "Login", icon: User },
  email: { label: "Adres e-mail", icon: Mail, type: "email" },
  password: { label: "Hasło", icon: Lock, type: "password" },
} as const;

export function AuthForm({ action, fields, submitLabel }: {
  action: (previousMessage: string, data: FormData) => Promise<string>;
  fields: readonly { name: keyof typeof fieldDetails; autoComplete: string }[];
  submitLabel: string;
}) {
  // Logowanie 5. Wysłanie formularza przekazuje jego pola jako FormData do loginAccount.
  // useActionState udostępnia stan wysyłania i komunikat zwrócony przez akcję.
  // Dalej krok 6 w features/auth/login-action.ts. Błąd zwrócony przez akcję pojawia się w tym formularzu.
  const [message, submit, pending] = useActionState(action, "");

  return (
    <form action={submit} className="grid gap-4">
      {fields.map(({ name, autoComplete }) => (
        <Field key={name} name={name} autoComplete={autoComplete} {...fieldDetails[name]} />
      ))}
      <Button type="submit" className="mt-4" disabled={pending}>
        {pending ? "Proszę czekać…" : submitLabel}
      </Button>
      <p role="status" className="text-center text-sm text-[#535e7c] empty:hidden">{message}</p>
    </form>
  );
}
