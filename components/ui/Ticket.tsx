import React from "react";
import Image from "next/image";
import { Calendar, Clock, MapPin, User, Hash } from "lucide-react";
import { Badge } from "./Badge";
import { EventCategory } from "@/lib/types";

interface TicketProps {
  title: string;
  category: EventCategory;
  dateStr: string;
  timeStr: string;
  venue: string;
  attendeeName: string;
  registrationId: string;
  imageUrl?: string | null;
  className?: string;
}

export function Ticket({
  title,
  category,
  dateStr,
  timeStr,
  venue,
  attendeeName,
  registrationId,
  imageUrl,
  className = "",
}: TicketProps) {
  const fallback = `/fallbacks/${category.toLowerCase()}.jpg`;

  return (
    <div
      className={`relative bg-white rounded-[24px] shadow-[0_12px_40px_rgba(20,17,43,0.08)] overflow-hidden max-w-md w-full mx-auto ${className}`}
    >
      {/* Top Banner / Photo Strip */}
      <div className="relative aspect-[16/8] w-full bg-[#EFEAFE] overflow-hidden">
        <Image
          src={imageUrl || fallback}
          alt={title}
          fill
          className="object-cover"
          sizes="(max-width: 600px) 100vw, 450px"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <Badge category={category} />
          <span className="text-[12px] font-semibold text-white bg-black/40 backdrop-blur-md px-3 py-1 rounded-full">
            CONFIRMED
          </span>
        </div>
        <div className="absolute bottom-3 left-4 right-4">
          <h2 className="text-white text-[20px] font-bold leading-tight drop-shadow-md truncate">
            {title}
          </h2>
        </div>
      </div>

      {/* Ticket Details */}
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4 pb-2">
          <div className="flex items-start gap-2.5">
            <Calendar className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] text-ink-secondary uppercase tracking-wider block font-medium">
                Date
              </span>
              <span className="text-[14px] font-semibold text-ink block">
                {dateStr}
              </span>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <div>
              <span className="text-[11px] text-ink-secondary uppercase tracking-wider block font-medium">
                Time
              </span>
              <span className="text-[14px] font-semibold text-ink block">
                {timeStr}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[11px] text-ink-secondary uppercase tracking-wider block font-medium">
              Venue
            </span>
            <span className="text-[14px] font-semibold text-ink block truncate">
              {venue}
            </span>
          </div>
        </div>

        {/* Notched perforated separator */}
        <div className="relative py-4 my-2">
          {/* Left Notch */}
          <div className="absolute -left-9 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background" />
          {/* Dashed line */}
          <div className="border-b-2 border-dashed border-[#E4DFFF] w-full" />
          {/* Right Notch */}
          <div className="absolute -right-9 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-background" />
        </div>

        {/* Attendee & Registration ID */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#EFEAFE] flex items-center justify-center text-primary">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[11px] text-ink-secondary uppercase tracking-wider block font-medium">
                Attendee
              </span>
              <span className="text-[13px] font-bold text-ink">
                {attendeeName}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#F6F1FF] rounded-full border border-primary/10">
            <Hash className="w-3.5 h-3.5 text-primary" />
            <span className="text-[12px] font-mono font-semibold text-primary">
              {registrationId.substring(0, 8).toUpperCase()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
