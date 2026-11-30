import React from "react";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { EventForm } from "@/components/admin/EventForm";
import { EventItem } from "@/lib/types";

export const dynamic = "force-dynamic";

interface EditEventPageProps {
  params: {
    id: string;
  };
}

export default async function EditEventPage({ params }: EditEventPageProps) {
  const supabase = createClient();

  const { data: eventData } = await supabase
    .from("events")
    .select("*")
    .eq("id", params.id)
    .single();

  if (!eventData) {
    notFound();
  }

  const event = eventData as EventItem;

  return <EventForm initialData={event} isEdit={true} />;
}
