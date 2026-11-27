import { AuthPanel } from "@/features/auth/auth-panel";

export const metadata = { title: "Zaloguj się | AutoReply AI" };

export default function LoginPage() {
  return <AuthPanel mode="login" />;
}
