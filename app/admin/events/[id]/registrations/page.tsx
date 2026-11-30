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

  // Fetch registrations with student profiles
  const { data: registrationsData } = await supabase
    .from("registrations")
    .select(`
      id,
      user_id,
      created_at,
      profiles:user_id (
        id,
        full_name,
        email
      )
    `)
    .eq("event_id", params.id)
    .order("created_at", { ascending: false });

  const event = eventData as EventItem;
  const registrations = (registrationsData || []) as unknown as StudentRegistrationItem[];

  return (
    <AdminRegistrationsView
      event={event}
      initialRegistrations={registrations}
    />
  );
}
