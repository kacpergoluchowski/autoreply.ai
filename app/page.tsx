import { Button } from "@/components/button";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <main className="start-page welcome-background grid min-h-svh place-items-center px-6">
      <div className="w-full max-w-[360px]">
        <Logo className="mx-auto mb-4 h-auto w-full max-w-[320px]" />
        <nav aria-label="Konto" className="grid gap-3">
          <Button href="/login">Zaloguj się</Button>
          <Button href="/register" variant="secondary">Zarejestruj się</Button>
        </nav>
      </div>
    </main>
  );
}
