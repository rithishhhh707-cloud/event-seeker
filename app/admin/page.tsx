import React from "react";
import { createClient } from "@/lib/supabase/server";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { EventItem } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = createClient();

  const { data: eventsData } = await supabase
    .from("events")
    .select("*")
    .order("event_date", { ascending: true });

  const { count: regCount } = await supabase
    .from("registrations")
    .select("*", { count: "exact", head: true });

  const events: EventItem[] = (eventsData || []) as EventItem[];

  return (
    <AdminDashboard
      initialEvents={events}
      totalRegistrations={regCount || 0}
    />
  );
}
