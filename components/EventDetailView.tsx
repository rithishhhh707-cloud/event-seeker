"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  MapPin,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Share2,
  Users,
  Sparkles,
} from "lucide-react";
import { Event, Profile, Registration } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { formatDisplayDate } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

interface EventDetailViewProps {
  event: Event;
  initialUser: Profile | null;
  initialRegistration: Registration | null;
}

export function EventDetailView({
  event: initialEvent,
  initialUser,
  initialRegistration,
}: EventDetailViewProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [event, setEvent] = useState<Event>(initialEvent);
  const [registration, setRegistration] = useState<Registration | null>(
    initialRegistration
  );
  const [registering, setRegistering] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fallback = `/fallbacks/${event.category.toLowerCase()}.jpg`;
  const isSoldOut = event.available_seats <= 0;
  const isLimited = event.available_seats > 0 && event.available_seats < 10;
  const bookedPercent = Math.min(
    100,
    Math.round(
      ((event.total_seats - event.available_seats) / event.total_seats) * 100
    )
  );

  const handleRegister = async () => {
    if (!initialUser) {
      router.push(`/login?next=/events/${event.id}`);
      return;
    }

    if (registration) {
      toast({
        type: "info",
        title: "Already Registered",
        message: "You are already registered for this event.",
      });
      return;
    }

    if (isSoldOut) {
      setErrorMessage("Sorry, this event is already sold out.");
      toast({
        type: "error",
        title: "Event Full",
        message: "No seats remaining for this event.",
      });
      return;
    }

    setRegistering(true);
    setErrorMessage(null);

    try {
      const supabase = createClient();

      // 1. Call atomic RPC
      const { data: rpcData, error: rpcError } = await supabase.rpc(
        "register_for_event",
        {
          p_event_id: event.id,
        }
      );

      if (rpcError) {
        const msg = rpcError.message.toLowerCase();
        if (msg.includes("already registered") || msg.includes("unique")) {
          setErrorMessage("You have already registered for this event.");
          toast({
            type: "info",
            title: "Already Registered",
            message: "You are already registered for this event.",
          });
        } else if (msg.includes("sold out") || msg.includes("full") || msg.includes("seats")) {
          setErrorMessage("Event is full. No seats remaining.");
          toast({
            type: "error",
            title: "Event Full",
            message: "No seats remaining for this event.",
          });
        } else {
          setErrorMessage(rpcError.message || "Failed to register. Please try again.");
          toast({
            type: "error",
            title: "Registration Failed",
            message: rpcError.message,
          });
        }
        setRegistering(false);
        return;
      }

      // 2. Fetch the newly created registration record
      const { data: newReg } = await supabase
        .from("registrations")
        .select("*")
        .eq("event_id", event.id)
        .eq("user_id", initialUser.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      const regId = newReg?.id || rpcData || "confirmed";

      // 3. Update local state
      setRegistration(newReg as Registration);
      setEvent((prev) => ({
        ...prev,
        available_seats: Math.max(0, prev.available_seats - 1),
      }));

      toast({
        type: "success",
        title: "Registration Confirmed!",
        message: "Your ticket has been generated.",
      });

      // Redirect to confirmation page
      router.push(`/events/${event.id}/confirmation?regId=${regId}`);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-64px)] bg-[#F8F7FC] pb-24">
      {/* Top Navigation */}
      <div className="max-w-[1200px] mx-auto px-6 pt-6 pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-ink-secondary hover:text-ink transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to all events</span>
        </Link>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        {/* Large Rounded Hero Photo with Title Overlay */}
        <div className="relative w-full aspect-[21/9] min-h-[280px] sm:min-h-[380px] rounded-[24px] overflow-hidden shadow-[0_12px_40px_rgba(20,17,43,0.10)] bg-[#EFEAFE]">
          <Image
            src={event.image_url || fallback}
            alt={event.title}
            fill
            priority
            sizes="(max-width: 1200px) 100vw, 1200px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

          {/* Top category & Status */}
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
            <Badge category={event.category} />
            {isSoldOut ? (
              <span className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-gray-900/90 text-white backdrop-blur-md">
                Sold Out
              </span>
            ) : isLimited ? (
              <span className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-amber-500/90 text-white backdrop-blur-md flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Only {event.available_seats} spots left
              </span>
            ) : (
              <span className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold bg-white/20 text-white backdrop-blur-md border border-white/20">
                Registration Open
              </span>
            )}
          </div>

          {/* Bottom Title & Venue Overlay */}
          <div className="absolute bottom-6 left-6 right-6 max-w-3xl">
            <h1 className="text-white text-[28px] sm:text-[40px] font-bold leading-tight drop-shadow-md">
              {event.title}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-white/90 text-[14px]">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{event.venue}</span>
              </div>
              <span className="text-white/40">•</span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-primary" />
                <span>{event.start_time}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Two-Column Details and Sticky Register Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left 2 Cols: Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Info Grid */}
            <div className="bg-white rounded-[20px] p-6 shadow-card grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F0EBFF] text-primary flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[12px] text-ink-secondary block font-medium">
                    Date
                  </span>
                  <span className="text-[15px] font-bold text-ink">
                    {formatDisplayDate(event.event_date)}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F0EBFF] text-primary flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[12px] text-ink-secondary block font-medium">
                    Time
                  </span>
                  <span className="text-[15px] font-bold text-ink">
                    {event.start_time}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F0EBFF] text-primary flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[12px] text-ink-secondary block font-medium">
                    Venue
                  </span>
                  <span className="text-[15px] font-bold text-ink truncate block">
                    {event.venue}
                  </span>
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="bg-white rounded-[20px] p-8 shadow-card space-y-4">
              <h2 className="text-[20px] font-bold text-ink tracking-tight flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                <span>About this Event</span>
              </h2>
              <div className="text-[15px] text-ink-secondary leading-relaxed whitespace-pre-line">
                {event.description}
              </div>
            </div>

            {/* Event Guidelines Note */}
            <div className="bg-[#FAF9FD] border border-[#ECE8F7] rounded-[20px] p-6 space-y-2 text-ink-secondary text-[13px] leading-relaxed">
              <h4 className="font-semibold text-ink text-[14px]">
                Registration & Campus Pass Policy
              </h4>
              <p>
                Please present your digital pass or QR ticket at the entrance. Seating is allocated on a first-come, first-served basis. If you are unable to attend, please notify the university organizers so your seat can be released to students on the waitlist.
              </p>
            </div>
          </div>

          {/* Right 1 Col: Sticky Registration Card */}
          <div className="lg:sticky lg:top-24 space-y-4">
            <div className="bg-white rounded-[24px] p-6 shadow-[0_12px_40px_rgba(20,17,43,0.08)] space-y-6">
              <div>
                <span className="text-[12px] font-bold uppercase tracking-wider text-primary">
                  Registration
                </span>
                <h3 className="text-[22px] font-bold text-ink mt-0.5">
                  Reserve Your Seat
                </h3>
                <p className="text-[13px] text-ink-secondary mt-1">
                  Complimentary campus access for verified students.
                </p>
              </div>

              {/* Error banner if any */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Already registered state */}
              {registration && (
                <div className="p-4 rounded-2xl bg-[#EFEAFE] border border-primary/20 space-y-3">
                  <div className="flex items-center gap-2 text-primary font-semibold text-[14px]">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>You are registered!</span>
                  </div>
                  <p className="text-[12px] text-ink-secondary">
                    Your pass ID:{" "}
                    <span className="font-mono font-bold text-ink">
                      {registration.id.substring(0, 8).toUpperCase()}
                    </span>
                  </p>
                  <Link
                    href={`/events/${event.id}/confirmation?regId=${registration.id}`}
                    className="w-full h-10 rounded-full bg-primary text-white text-[13px] font-semibold flex items-center justify-center hover:opacity-95 transition-opacity"
                  >
                    View Confirmation Ticket
                  </Link>
                </div>
              )}

              {/* Capacity meter */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-ink-secondary font-medium">Seats available</span>
                  {isSoldOut ? (
                    <span className="font-bold text-gray-500">0 left (Sold out)</span>
                  ) : isLimited ? (
                    <span className="font-bold text-amber-600 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                      Only {event.available_seats} remaining
                    </span>
                  ) : (
                    <span className="font-bold text-emerald-600">
                      {event.available_seats} / {event.total_seats} open
                    </span>
                  )}
                </div>

                {/* 6px progress bar */}
                <div className="w-full h-2 bg-[#F0EBFF] rounded-full overflow-hidden">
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
              </div>

              {/* Action Button */}
              {!registration && (
                <div>
                  {isSoldOut ? (
                    <button
                      disabled
                      className="w-full h-12 rounded-full bg-gray-100 text-gray-400 font-bold text-[15px] cursor-not-allowed select-none"
                    >
                      Sold out
                    </button>
                  ) : !initialUser ? (
                    <Link
                      href={`/login?next=/events/${event.id}`}
                      className="w-full h-12 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-bold text-[15px] shadow-pill hover:shadow-pill-hover flex items-center justify-center transition-all duration-200"
                    >
                      Log in to register
                    </Link>
                  ) : (
                    <button
                      disabled={registering}
                      onClick={handleRegister}
                      className="w-full h-12 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-bold text-[15px] shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center transition-all duration-200 disabled:opacity-50"
                    >
                      {registering ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>Securing seat...</span>
                        </div>
                      ) : (
                        "Register now"
                      )}
                    </button>
                  )}
                </div>
              )}

              {/* Guarantees */}
              <div className="pt-2 border-t border-[#F0EDF7] space-y-2">
                <div className="flex items-center gap-2 text-[12px] text-ink-secondary">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Instant verified digital pass</span>
                </div>
                <div className="flex items-center gap-2 text-[12px] text-ink-secondary">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automatic calendar sync (.ics)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Bar on Mobile */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-xl border-t border-[#ECE8F7] p-4 z-40 shadow-[0_-4px_20px_rgba(20,17,43,0.06)] flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] text-ink-secondary block">Capacity</span>
          {isSoldOut ? (
            <span className="text-[13px] font-bold text-gray-500">Sold out</span>
          ) : isLimited ? (
            <span className="text-[13px] font-bold text-amber-600">
              Only {event.available_seats} left
            </span>
          ) : (
            <span className="text-[13px] font-bold text-emerald-600">
              {event.available_seats} seats open
            </span>
          )}
        </div>

        {registration ? (
          <Link
            href={`/events/${event.id}/confirmation?regId=${registration.id}`}
            className="h-11 px-6 rounded-full bg-primary text-white text-[13px] font-semibold flex items-center justify-center"
          >
            View Ticket
          </Link>
        ) : isSoldOut ? (
          <button
            disabled
            className="h-11 px-6 rounded-full bg-gray-100 text-gray-400 text-[13px] font-semibold cursor-not-allowed"
          >
            Sold out
          </button>
        ) : !initialUser ? (
          <Link
            href={`/login?next=/events/${event.id}`}
            className="h-11 px-6 rounded-full bg-primary text-white text-[13px] font-semibold flex items-center justify-center"
          >
            Log in to register
          </Link>
        ) : (
          <button
            disabled={registering}
            onClick={handleRegister}
            className="h-11 px-6 rounded-full bg-gradient-to-r from-primary to-secondary text-white text-[13px] font-semibold flex items-center justify-center shadow-pill disabled:opacity-50"
          >
            {registering ? "Registering..." : "Register now"}
          </button>
        )}
      </div>
    </div>
  );
}
