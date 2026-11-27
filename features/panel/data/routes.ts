import { Building2, House, MessageCircleMore, Settings } from "lucide-react";

export const mainRoutes = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: House,
    title: "Dzień dobry",
    description: "Oto podsumowanie Twojej komunikacji z klientami.",
  },
  {
    href: "/businesses",
    label: "Firmy",
    icon: Building2,
    title: "Firmy",
    description: "Zarządzaj firmami i ich profilami.",
  },
  {
    href: "/inbox",
    label: "Skrzynka",
    icon: MessageCircleMore,
    title: "Skrzynka",
    description: "Przeglądaj opinie, komentarze i wiadomości.",
  },
];

export const settingsRoute = {
  href: "/settings",
  label: "Ustawienia",
  icon: Settings,
  title: "Ustawienia",
  description: "Zarządzaj swoim kontem i preferencjami.",
};

export const panelRoutes = [...mainRoutes, settingsRoute];
