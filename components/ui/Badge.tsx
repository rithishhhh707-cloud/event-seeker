import React from "react";
import { EventCategory } from "@/lib/types";

interface BadgeProps {
  category?: EventCategory | "Sold Out" | string;
  className?: string;
  dot?: boolean;
}

export function Badge({ category = "Hackathon", className = "", dot = false }: BadgeProps) {
  const getColors = () => {
    switch (category) {
      case "Hackathon":
        return {
          bg: "bg-[#EFEAFE]",
          text: "text-[#6C3CF0]",
          dotColor: "bg-[#6C3CF0]",
        };
      case "Workshop":
        return {
          bg: "bg-[#DDF7EC]",
          text: "text-[#059669]",
          dotColor: "bg-[#10B981]",
        };
      case "Symposium":
        return {
          bg: "bg-[#FEF1D6]",
          text: "text-[#B45309]",
          dotColor: "bg-[#F59E0B]",
        };
      case "Cultural":
        return {
          bg: "bg-[#FFE4E8]",
          text: "text-[#E11D48]",
          dotColor: "bg-[#F43F5E]",
        };
      case "Sold Out":
      case "sold_out":
        return {
          bg: "bg-[#F1F1F4]",
          text: "text-[#6B7280]",
          dotColor: "bg-[#9CA3AF]",
        };
      default:
        return {
          bg: "bg-[#F0EBFF]",
          text: "text-[#6C3CF0]",
          dotColor: "bg-[#6C3CF0]",
        };
    }
  };

  const { bg, text, dotColor } = getColors();

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold tracking-wide shadow-sm ${bg} ${text} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />}
      {category}
    </span>
  );
}
