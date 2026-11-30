"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { Calendar, ArrowRight, Home, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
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
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    // Burst canvas confetti on page load unless user prefers reduced motion
    if (!shouldReduceMotion) {
      try {
        confetti({
          particleCount: 90,
          spread: 75,
          origin: { y: 0.55 },
          colors: ["#6C3CF0", "#4F46E5", "#10B981", "#F59E0B", "#F43F5E"],
          disableForReducedMotion: true,
        });
      } catch (e) {
        console.warn("Confetti animation failed", e);
      }
    }
  }, [shouldReduceMotion]);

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
        {/* Animated Checkmark Drawing itself via SVG stroke-dashoffset */}
        <div className="inline-flex items-center justify-center w-18 h-18 mx-auto">
          <svg
            viewBox="0 0 52 52"
            className="w-16 h-16 text-emerald-500 overflow-visible"
            aria-label="Success checkmark"
          >
            <motion.circle
              cx="26"
              cy="26"
              r="24"
              fill="#DDF7EC"
              stroke="#10B981"
              strokeWidth="2.5"
              initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, ease: "easeOut" }
              }
            />
            <motion.path
              fill="none"
              stroke="#10B981"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M14 27l8 8 16-16"
              initial={shouldReduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.45, delay: 0.2, ease: "easeOut" }
              }
            />
          </svg>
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

        {/* Notched Ticket with smooth slide up */}
        <motion.div
          className="pt-2 pb-2"
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: 0.5, delay: 0.15, ease: "easeOut" }
          }
        >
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
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 max-w-md mx-auto w-full"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={shouldReduceMotion ? { duration: 0 } : { delay: 0.35, duration: 0.4 }}
        >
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
        </motion.div>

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
