"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Calendar,
  Clock,
  MapPin,
  Hash,
  ArrowRight,
  Sparkles,
  Ticket as TicketIcon,
} from "lucide-react";
import { Event, Registration } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatDisplayDate, isUpcoming } from "@/lib/dates";

export interface EnrichedRegistration extends Registration {
  event: Event;
}

interface MyEventsViewProps {
  registrations: EnrichedRegistration[];
}

export function MyEventsView({ registrations }: MyEventsViewProps) {
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");

  const { upcomingList, pastList } = useMemo(() => {
    const upcoming: EnrichedRegistration[] = [];
    const past: EnrichedRegistration[] = [];

    registrations.forEach((reg) => {
      if (reg.event) {
        if (isUpcoming(reg.event.event_date)) {
          upcoming.push(reg);
        } else {
          past.push(reg);
        }
      }
    });

    // Sort upcoming ascending, past descending
    upcoming.sort((a, b) => a.event.event_date.localeCompare(b.event.event_date));
    past.sort((a, b) => b.event.event_date.localeCompare(a.event.event_date));

    return { upcomingList: upcoming, pastList: past };
  }, [registrations]);

  const currentList = activeTab === "upcoming" ? upcomingList : pastList;

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#F8F7FC] py-12 px-6">
      <div className="max-w-[1000px] mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[12px] font-semibold text-primary uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Student Pass Dashboard</span>
            </div>
            <h1 className="text-[32px] font-bold text-ink tracking-tight">
              My Registered Events
            </h1>
            <p className="text-[14px] text-ink-secondary mt-1">
              Access your digital entry passes, dates, and event venues.
            </p>
          </div>

          <Link
            href="/"
            className="h-11 px-5 rounded-full bg-white text-ink text-[13px] font-semibold shadow-card hover:bg-[#F6F1FF] hover:text-primary transition-all flex items-center gap-2 self-start sm:self-center border border-[#ECE8F7]"
          >
            <span>Browse More Events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Tabs: Upcoming / Past */}
        <div className="flex items-center gap-2 border-b border-[#ECE8F7] pb-3">
          <button
            onClick={() => setActiveTab("upcoming")}
            className={`px-5 py-2.5 rounded-full text-[14px] font-semibold transition-all flex items-center gap-2 ${
              activeTab === "upcoming"
                ? "bg-primary text-white shadow-pill"
                : "text-ink-secondary hover:text-ink hover:bg-white"
            }`}
          >
            <span>Upcoming</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                activeTab === "upcoming"
                  ? "bg-white/20 text-white"
                  : "bg-gray-100 text-ink-secondary"
              }`}
            >
              {upcomingList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab("past")}
            className={`px-5 py-2.5 rounded-full text-[14px] font-semibold transition-all flex items-center gap-2 ${
              activeTab === "past"
                ? "bg-primary text-white shadow-pill"
                : "text-ink-secondary hover:text-ink hover:bg-white"
            }`}
          >
            <span>Past Events</span>
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                activeTab === "past"
                  ? "bg-white/20 text-white"
                  : "bg-gray-100 text-ink-secondary"
              }`}
            >
              {pastList.length}
            </span>
          </button>
        </div>

        {/* Events List */}
        {currentList.length === 0 ? (
          <div className="bg-white rounded-[24px] p-12 text-center shadow-card max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#F0EBFF] text-primary flex items-center justify-center mx-auto">
              <TicketIcon className="w-7 h-7" />
            </div>
            <h3 className="text-[18px] font-bold text-ink">
              {activeTab === "upcoming"
                ? "No upcoming events yet"
                : "No past event records"}
            </h3>
            <p className="text-[13px] text-ink-secondary leading-relaxed">
              {activeTab === "upcoming"
                ? "You haven't reserved a seat for any upcoming campus events. Find hackathons, workshops, and fests to join!"
                : "You haven't attended any past events yet."}
            </p>
            <Link
              href="/"
              className="inline-flex h-11 px-6 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-semibold text-[14px] shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 transition-all items-center gap-2 mt-2"
            >
              <span>Browse events</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {currentList.map((item) => {
              const ev = item.event;
              const fallback = `/fallbacks/${ev.category.toLowerCase()}.jpg`;

              return (
                <div
                  key={item.id}
                  className="bg-white rounded-[20px] p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#F2EFFC]/60"
                >
                  <div className="flex items-center gap-4">
                    {/* 72px rounded photo */}
                    <div className="relative w-[72px] h-[72px] rounded-2xl overflow-hidden shrink-0 bg-[#F0EBFF] shadow-sm">
                      <Image
                        src={ev.image_url || fallback}
                        alt={ev.title}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    </div>

                    {/* Details */}
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge category={ev.category} />
                        <span className="text-[12px] text-ink-secondary">
                          {formatDisplayDate(ev.event_date)}
                        </span>
                      </div>

                      <Link
                        href={`/events/${ev.id}`}
                        className="text-[16px] font-bold text-ink hover:text-primary transition-colors block truncate"
                      >
                        {ev.title}
                      </Link>

                      <div className="flex flex-wrap items-center gap-3 text-[12px] text-ink-secondary">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-ink-secondary/70 shrink-0" />
                          <span>{ev.start_time}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3.5 h-3.5 text-ink-secondary/70 shrink-0" />
                          <span className="truncate">{ev.venue}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Reg ID & View Ticket */}
                  <div className="flex items-center gap-3 self-end sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-0 border-[#F0EDF7] w-full sm:w-auto justify-between sm:justify-end">
                    {/* Reg ID Chip */}
                    <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F1FF] text-primary border border-primary/10">
                      <Hash className="w-3 h-3 text-primary" />
                      <span className="text-[12px] font-mono font-bold">
                        {item.id.substring(0, 8).toUpperCase()}
                      </span>
                    </div>

                    <Link
                      href={`/events/${ev.id}/confirmation?regId=${item.id}`}
                      className="h-9 px-4 rounded-full bg-[#F0EBFF] text-primary text-[12px] font-semibold hover:bg-primary hover:text-white transition-all flex items-center gap-1.5"
                    >
                      <TicketIcon className="w-3.5 h-3.5" />
                      <span>View Pass</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
