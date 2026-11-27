import type { ReactNode } from "react";
import "@/app/globals.css";

export const metadata = { title: "AutoReply AI" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
