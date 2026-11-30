import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Event, Profile, Registration } from "@/lib/types";
import { EventDetailView } from "@/components/EventDetailView";

export const dynamic = "force-dynamic";

interface EventPageProps {
  params: {
    id: string;
  };
}

export default async function EventDetailPage({ params }: EventPageProps) {
  const supabase = createClient();
  const eventId = params.id;

  // 1. Fetch Event
  const { data: event, error } = await supabase
    .from("events")
    .select("*")
    .eq("id", eventId)
    .single();

  if (error || !event) {
    notFound();
  }

  // 2. Fetch User & Existing Registration
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let userProfile: Profile | null = null;
  let userRegistration: Registration | null = null;

  if (session?.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", session.user.id)
      .single();

    if (profile) {
      userProfile = profile as Profile;
    } else {
      userProfile = {
        id: session.user.id,
        email: session.user.email || "",
        full_name: session.user.user_metadata?.full_name || "Student",
        role: "student",
      };
    }

    const { data: reg } = await supabase
      .from("registrations")
      .select("*")
      .eq("event_id", eventId)
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (reg) {
      userRegistration = reg as Registration;
    }
  }

  return (
    <main className="flex-1 w-full">
      <EventDetailView
        event={event as Event}
        initialUser={userProfile}
        initialRegistration={userRegistration}
      />
    </main>
  );
}
