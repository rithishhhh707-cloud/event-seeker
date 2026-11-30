import React from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Event, Registration } from "@/lib/types";
import { MyEventsView, EnrichedRegistration } from "@/components/MyEventsView";

export const dynamic = "force-dynamic";

export default async function MyEventsPage() {
  const supabase = createClient();

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.user) {
    redirect("/login?next=/my-events");
  }

  // Fetch registrations for current user
  const { data: userRegistrations } = await supabase
    .from("registrations")
    .select("*")
    .eq("user_id", session.user.id)
    .order("created_at", { ascending: false });

  let enriched: EnrichedRegistration[] = [];

  if (userRegistrations && userRegistrations.length > 0) {
    const eventIds = Array.from(new Set(userRegistrations.map((r) => r.event_id)));

    const { data: eventsList } = await supabase
      .from("events")
      .select("*")
      .in("id", eventIds);

    const eventMap = new Map((eventsList || []).map((e) => [e.id, e as Event]));

    enriched = userRegistrations
      .filter((r) => eventMap.has(r.event_id))
      .map((r) => ({
        id: r.id,
        event_id: r.event_id,
        user_id: r.user_id,
        created_at: r.created_at,
        event: eventMap.get(r.event_id)!,
      }));
  }

  return (
    <main className="flex-1 w-full">
      <MyEventsView registrations={enriched} />
    </main>
  );
}
