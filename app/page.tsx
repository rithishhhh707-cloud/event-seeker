import React from "react";
import { createClient } from "@/lib/supabase/server";
import { Event } from "@/lib/types";
import { HomeEventsExplorer } from "@/components/HomeEventsExplorer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = createClient();
  const today = new Date().toISOString().split("T")[0];

  const { data: events } = await supabase
    .from("events")
    .select("*")
    .gte("event_date", today)
    .order("event_date", { ascending: true })
    .order("start_time", { ascending: true });

  const eventList = (events as Event[]) || [];

  return (
    <main className="flex-1 w-full flex flex-col">
      <HomeEventsExplorer initialEvents={eventList} />
    </main>
  );
}
