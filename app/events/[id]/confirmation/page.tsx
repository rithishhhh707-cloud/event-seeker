import React from "react";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Event, Profile, Registration } from "@/lib/types";
import { ConfirmationView } from "@/components/ConfirmationView";

export const dynamic = "force-dynamic";

interface ConfirmationPageProps {
  params: {
    id: string;
  };
  searchParams: {
    regId?: string;
  };
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: ConfirmationPageProps) {
  const supabase = createClient();
  const eventId = params.id;

  // Check auth
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) {
    redirect(`/login?next=/events/${eventId}`);
  }

  // Fetch Event
  const { data: event, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (eventError || !event) {
    notFound();
  }

  // Fetch User profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  const userProfile: Profile = (profile as Profile) || {
    id: session.user.id,
    email: session.user.email || "",
    full_name: session.user.user_metadata?.full_name || "Student Attendee",
    role: "student",
  };

  // Fetch Registration
  let registration: Registration | null = null;

  if (searchParams.regId && searchParams.regId !== "confirmed") {
    const { data: reg } = await supabase
      .from("registrations")
      .select("*")
      .eq("id", searchParams.regId)
      .maybeSingle();

    if (reg) registration = reg as Registration;
  }

  if (!registration) {
    const { data: reg } = await supabase
      .from("registrations")
      .select("*")
      .eq("event_id", eventId)
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (reg) registration = reg as Registration;
  }

  if (!registration) {
    // If user somehow visits confirmation without being registered, redirect to event page
    redirect(`/events/${eventId}`);
  }

  return (
    <main className="flex-1 w-full">
      <ConfirmationView
        event={event as Event}
        user={userProfile}
        registration={registration}
      />
    </main>
  );
}
