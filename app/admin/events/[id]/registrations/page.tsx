import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  AdminRegistrationsView,
  StudentRegistrationItem,
} from "@/components/admin/AdminRegistrationsView";
import { EventItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface RegistrationsPageProps {
  params: {
    id: string;
  };
}

export default async function AdminEventRegistrationsPage({
  params,
}: RegistrationsPageProps) {
  const supabase = createClient();

  const { data: eventData } = await supabase
    .from("events")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!eventData) {
    notFound();
  }

  // 1. Fetch registrations for this event
  const { data: regList, error: regError } = await supabase
    .from("registrations")
    .select("id, user_id, created_at")
    .eq("event_id", params.id)
    .order("created_at", { ascending: false });

  let registrations: StudentRegistrationItem[] = [];

  if (regList && regList.length > 0) {
    const userIds = Array.from(new Set(regList.map((r) => r.user_id)));

    // 2. Fetch associated student profiles
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    const profileMap = new Map((profilesData || []).map((p) => [p.id, p]));

    registrations = regList.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      created_at: r.created_at,
      profiles: profileMap.get(r.user_id) || {
        id: r.user_id,
        full_name: "Student Attendee",
        email: "student@campus.edu",
      },
    }));
  }

  return (
    <AdminRegistrationsView
      event={eventData as EventItem}
      initialRegistrations={registrations}
    />
  );
}
