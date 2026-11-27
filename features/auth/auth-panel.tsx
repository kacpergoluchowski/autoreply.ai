import Link from "next/link";
import { Logo } from "@/components/logo";
import { AuthForm } from "@/features/auth/auth-form";
import { loginAccount } from "@/features/auth/login-action";
import { registerAccount } from "@/features/auth/register-action";

const authModes = {
  login: {
    title: "Zaloguj się",
    action: loginAccount,
    fields: [
      { name: "email", type: "email", autoComplete: "username" },
      { name: "password", type: "password", autoComplete: "current-password" },
    ],
  },
  register: {
    title: "Zarejestruj się",
    action: registerAccount,
    fields: [
      { name: "login", type: "text", autoComplete: "username" },
      { name: "email", type: "email", autoComplete: "email" },
      { name: "password", type: "password", autoComplete: "new-password" },
    ],
  },
} as const;

export function AuthPanel({ mode }: { mode: keyof typeof authModes }) {
  const { title, action, fields } = authModes[mode];

  return (
    <main className="welcome-background grid min-h-svh place-items-center px-5 py-8">
      <section className="w-full max-w-[580px] rounded-[28px] border border-white/65 bg-white/45 px-6 pt-5 pb-10 shadow-[0_20px_38px_-18px_#7656d840] sm:px-12 sm:pb-14">
        <Link href="/" className="mx-auto block w-full max-w-[310px] rounded-lg focus-visible:outline-2 focus-visible:outline-violet-700">
          <Logo className="h-auto w-full" />
        </Link>
        <h1 className="mt-2 mb-8 text-center text-2xl font-semibold tracking-tight text-[#09090b] sm:text-[28px]">
          {title}
        </h1>
        <AuthForm action={action} fields={fields} submitLabel={title} />
      </section>
    </main>
  );
}