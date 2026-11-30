"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Check, Calendar, ArrowRight, Home, Sparkles } from "lucide-react";
import { Event, Profile, Registration } from "@/lib/types";
import { Ticket } from "@/components/ui/Ticket";
import { formatDisplayDate } from "@/lib/dates";
import { generateIcsFile } from "@/lib/calendar";

interface ConfirmationViewProps {
  event: Event;
  user: Profile;
  registration: Registration;
}

export function ConfirmationView({
  event,
  user,
  registration,
}: ConfirmationViewProps) {
  const handleAddToCalendar = () => {
    generateIcsFile({
      title: event.title,
      description: event.description,
      venue: event.venue,
      dateStr: event.event_date,
      timeStr: event.start_time,
    });
  };

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#F8F7FC] py-12 px-6 flex flex-col items-center justify-center">
      <div className="max-w-xl w-full mx-auto text-center space-y-6">
        {/* Success Icon */}
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 shadow-sm mx-auto">
          <Check className="w-8 h-8 stroke-[3]" />
        </div>

        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAFE] text-primary text-[12px] font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Registration Confirmed</span>
          </div>
          <h1 className="text-[32px] sm:text-[38px] font-extrabold text-ink tracking-tight">
            You&apos;re going!
          </h1>
          <p className="text-[15px] text-ink-secondary max-w-md mx-auto mt-1">
            Your university pass has been secured. Present this digital ticket at the entrance.
          </p>
        </div>

        {/* Notched Ticket */}
        <div className="pt-2 pb-2">
          <Ticket
            title={event.title}
            category={event.category}
            dateStr={formatDisplayDate(event.event_date)}
            timeStr={event.start_time}
            venue={event.venue}
            attendeeName={user.full_name || "Student Attendee"}
            registrationId={registration.id}
            imageUrl={event.image_url}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 max-w-md mx-auto w-full">
          <button
            onClick={handleAddToCalendar}
            className="w-full sm:w-auto flex-1 h-12 px-6 rounded-full bg-white text-ink font-semibold text-[14px] shadow-card hover:bg-[#F6F1FF] hover:text-primary transition-all flex items-center justify-center gap-2 border border-[#E9E4F5]"
          >
            <Calendar className="w-4 h-4 text-primary" />
            <span>Add to calendar</span>
          </button>

          <Link
            href="/my-events"
            className="w-full sm:w-auto flex-1 h-12 px-6 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-semibold text-[14px] shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2"
          >
            <span>View my events</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-ink transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Browse more campus events</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
