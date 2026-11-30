"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, MapPin } from "lucide-react";
import { Event } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatDisplayDate, getMonthAbbr, getDayOfMonth } from "@/lib/dates";

interface EventCardProps {
  event: Event;
}

export function EventCard({ event }: EventCardProps) {
  const fallback = `/fallbacks/${event.category.toLowerCase()}.jpg`;
  const isSoldOut = event.available_seats <= 0;
  const isLimited = event.available_seats > 0 && event.available_seats < 10;
  const bookedPercent = Math.min(
    100,
    Math.round(((event.total_seats - event.available_seats) / event.total_seats) * 100)
  );

  return (
    <div
      data-testid="event-card"
      className={`group bg-white rounded-[20px] shadow-card hover:shadow-card-hover transition-all duration-300 flex flex-col overflow-hidden ${
        isSoldOut ? "opacity-85" : "hover:-translate-y-1"
      }`}
    >
      {/* Photo Header */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F0EBFF]">
        <Image
          src={event.image_url || fallback}
          alt={event.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
          className={`object-cover transition-transform duration-500 ${
            isSoldOut ? "grayscale" : "group-hover:scale-105"
          }`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

        {/* Date badge & Category pill */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-start justify-between gap-2">
          <div className="bg-white/95 backdrop-blur-md px-2.5 py-1.5 rounded-xl shadow-sm flex flex-col items-center min-w-[46px] leading-none">
            <span className="text-[14px] font-black text-ink">
              {getDayOfMonth(event.event_date)}
            </span>
            <span className="text-[10px] font-bold text-primary tracking-wider uppercase mt-0.5">
              {getMonthAbbr(event.event_date)}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {isSoldOut ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-gray-900/80 text-white backdrop-blur-md">
                Sold Out
              </span>
            ) : (
              <Badge category={event.category} />
            )}
          </div>
        </div>

        {/* Venue snippet tag on photo bottom */}
        <div className="absolute bottom-3 left-3.5 flex items-center gap-1.5 text-white/95 text-[11px] font-medium bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full truncate max-w-[85%]">
          <MapPin className="w-3 h-3 shrink-0" />
          <span className="truncate">{event.venue}</span>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="text-[18px] font-bold text-ink leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {event.title}
          </h3>

          <div className="mt-3 flex items-center gap-4 text-[13px] text-ink-secondary">
            <div className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-ink-secondary/70 shrink-0" />
              <span>{event.start_time}</span>
            </div>
            <span className="text-gray-300">•</span>
            <span className="truncate">{formatDisplayDate(event.event_date)}</span>
          </div>

          <p className="mt-2 text-[13px] text-ink-secondary/80 line-clamp-2 leading-relaxed">
            {event.description}
          </p>
        </div>

        {/* Seat Capacity Meter & CTA */}
        <div className="mt-5 pt-4 border-t border-[#F0EDF7] space-y-3">
          <div className="flex items-center justify-between text-[12px]">
            <span className="text-ink-secondary">Capacity</span>
            {isSoldOut ? (
              <span className="font-semibold text-gray-500">Sold out</span>
            ) : isLimited ? (
              <span className="font-semibold text-amber-600 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Only {event.available_seats} left
              </span>
            ) : (
              <span className="font-medium text-emerald-600">
                {event.available_seats} seats left
              </span>
            )}
          </div>

          {/* 6px progress bar */}
          <div className="w-full h-1.5 bg-[#F0EBFF] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                isSoldOut
                  ? "bg-gray-400"
                  : isLimited
                  ? "bg-amber-500"
                  : "bg-gradient-to-r from-primary to-secondary"
              }`}
              style={{ width: `${bookedPercent}%` }}
            />
          </div>

          {isSoldOut ? (
            <button
              disabled
              className="w-full h-11 rounded-full bg-gray-100 text-gray-400 font-semibold text-[14px] cursor-not-allowed flex items-center justify-center select-none"
            >
              Sold out
            </button>
          ) : (
            <Link
              href={`/events/${event.id}`}
              className="w-full h-11 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-semibold text-[14px] shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center transition-all duration-200"
            >
              Register now
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
