import { Building2, ChartNoAxesColumnIncreasing, Check, CircleCheck, Clock, Layers, Link2, MessageCircle, Star, Zap } from "lucide-react";
import type { GoogleReview } from "@/api/google";

export function googleProfileStats(reviews: GoogleReview[] | null) {
  const published = reviews?.filter((review) => review.reviewReply).length;
  return [
    { label: "Wszystkie opinie", value: reviews?.length ?? "—", icon: MessageCircle, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Nowe opinie", value: reviews && published !== undefined ? reviews.length - published : "—", icon: Star, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Do zatwierdzenia", value: "—", icon: Clock, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Opublikowane odpowiedzi", value: published ?? "—", icon: CircleCheck, color: "bg-[#d9f5e2] text-[#078522]" },
  ];
}

export function businessStats(businessCount: number, profileCount: number) {
  return [
    { label: "Wszystkie firmy", value: businessCount, icon: Building2, color: "bg-[#eee8fc] text-[#465682]" },
    { label: "Połączonych profili", value: profileCount, icon: Link2, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Aktywnych automatyzacji", value: 0, icon: Zap, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Wskaźnik odpowiedzi", value: "0%", icon: ChartNoAxesColumnIncreasing, color: "bg-[#eee8fc] text-[#6535ff]" },
  ];
}

export function businessDetailStats(connectedProfiles: number, availablePlatforms: number) {
  return [
    { label: "Dostępne platformy", value: availablePlatforms, icon: Building2, color: "bg-[#eee8fc] text-[#465682]" },
    { label: "Podłączone profile", value: connectedProfiles, icon: MessageCircle, color: "bg-[#eee8fc] text-[#465682]" },
    { label: "Aktywne automatyzacje", value: 0, icon: Zap, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Konfiguracja firmy", value: connectedProfiles > 0 ? "Aktywna" : "Nieaktywna", icon: Check, color: "bg-[#d9f5e2] text-[#078522]", compactValue: true },
  ];
}

export function facebookProfileStats(postCount: number | null) {
  return [
    { label: "Status", value: "Połączony", icon: Check, color: "bg-[#d9f5e2] text-[#078522]", compactValue: true },
    { label: "Posty", value: postCount ?? "—", icon: Layers, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Komentarze", value: "—", icon: MessageCircle, color: "bg-[#eee8fc] text-[#6535ff]" },
    { label: "Do automatyzacji", value: 0, icon: Zap, color: "bg-[#eee8fc] text-[#6535ff]" },
  ];
}
