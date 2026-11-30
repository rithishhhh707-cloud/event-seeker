"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Search,
  Calendar,
  Users,
  PieChart,
  Edit2,
  Trash2,
  Plus as PlusIcon,
  Minus,
  Sparkles,
} from "lucide-react";
import { EventItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatDayBadge, formatEventDateDisplay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

interface AdminDashboardProps {
  initialEvents: EventItem[];
  totalRegistrations: number;
}

export function AdminDashboard({
  initialEvents,
  totalRegistrations,
}: AdminDashboardProps) {
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [deleteEventItem, setDeleteEventItem] = useState<EventItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  // Stats calculation
  const totalEvents = events.length;
  const totalCapacity = events.reduce((acc, e) => acc + e.total_seats, 0);
  const totalAvailable = events.reduce((acc, e) => acc + e.available_seats, 0);
  const totalBooked = Math.max(0, totalCapacity - totalAvailable);
  const fillPercentage = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

  // Search & category filter
  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.venue.toLowerCase().includes(search.toLowerCase());
    const matchesCat = categoryFilter === "All" || e.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // Inline +/- capacity adjustments
  const handleAdjustCapacity = async (event: EventItem, delta: number) => {
    const booked = event.total_seats - event.available_seats;
    const newTotal = event.total_seats + delta;

    if (newTotal < booked) {
      toast({
        type: "error",
        title: "Capacity limit reached",
        message: `Cannot reduce seats below ${booked} (already registered count).`,
      });
      return;
    }

    const newAvailable = newTotal - booked;
    const previousEvents = [...events];

    // Optimistic update
    setEvents((prev) =>
      prev.map((item) =>
        item.id === event.id
          ? { ...item, total_seats: newTotal, available_seats: newAvailable }
          : item
      )
    );

    const supabase = createClient();
    const { error } = await supabase
      .from("events")
      .update({
        total_seats: newTotal,
        available_seats: newAvailable,
      })
      .eq("id", event.id);

    if (error) {
      setEvents(previousEvents);
      toast({
        type: "error",
        title: "Update failed",
        message: error.message,
      });
    } else {
      toast({
        type: "success",
        title: "Capacity updated",
        message: `${event.title} capacity set to ${newTotal} seats.`,
      });
    }
  };

  // Delete event confirmation
  const confirmDelete = async () => {
    if (!deleteEventItem) return;
    setIsDeleting(true);

    const supabase = createClient();
    const { error } = await supabase
      .from("events")
      .delete()
      .eq("id", deleteEventItem.id);

    if (error) {
      toast({
        type: "error",
        title: "Delete failed",
        message: error.message,
      });
      setIsDeleting(false);
    } else {
      setEvents((prev) => prev.filter((e) => e.id !== deleteEventItem.id));
      toast({
        type: "success",
        title: "Event deleted",
        message: `${deleteEventItem.title} has been removed.`,
      });
      setIsDeleting(false);
      setDeleteEventItem(null);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[12px] font-semibold text-primary uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Campus Operations</span>
            <span className="text-gray-300">•</span>
            <span>Real-time Sync</span>
          </div>
          <h1 className="text-[32px] font-bold text-ink tracking-tight mt-1">
            Events Overview
          </h1>
          <p className="text-[14px] text-ink-secondary mt-1">
            Manage campus events, capacity, and student registrations.
          </p>
        </div>

        <Link href="/admin/events/new">
          <Button variant="primary" className="h-[44px] px-6">
            <Plus className="w-4 h-4 mr-2" />
            <span>Add Event</span>
          </Button>
        </Link>
      </div>

      {/* Stat Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {/* Total Events */}
        <div className="bg-white rounded-card p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium text-ink-secondary">
              Total events
            </span>
            <div className="w-8 h-8 rounded-full bg-[#F0EBFF] flex items-center justify-center text-primary">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-bold text-ink leading-none">
              {totalEvents}
            </span>
            <span className="text-[13px] font-medium text-ink-secondary">
              Active
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EBFF] text-[12px] text-emerald-600 font-medium">
            100% scheduled across campus
          </div>
        </div>

        {/* Total Registrations */}
        <div className="bg-white rounded-card p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium text-ink-secondary">
              Total registrations
            </span>
            <div className="w-8 h-8 rounded-full bg-[#E0E7FF] flex items-center justify-center text-secondary">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-bold text-ink leading-none">
              {totalBooked}
            </span>
            <span className="text-[13px] font-medium text-ink-secondary">
              Attendees
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EBFF] text-[12px] text-ink-secondary">
            Verified student passes
          </div>
        </div>

        {/* Seats Filled % */}
        <div className="bg-white rounded-card p-6 shadow-card flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-medium text-ink-secondary">
              Seats filled
            </span>
            <div className="w-8 h-8 rounded-full bg-[#DDF7EC] flex items-center justify-center text-emerald-600">
              <PieChart className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-[36px] font-bold text-ink leading-none">
              {fillPercentage}%
            </span>
            <span className="text-[13px] font-medium text-ink-secondary">
              Occupancy
            </span>
          </div>
          <div className="mt-4 pt-3 border-t border-[#F0EBFF] text-[12px] text-ink-secondary">
            {totalCapacity - totalBooked} total seats open
          </div>
        </div>
      </div>

      {/* Events Table Container */}
      <div className="bg-white rounded-card shadow-card overflow-hidden flex flex-col">
        {/* Table Filters Header */}
        <div className="p-5 border-b border-[#F0EBFF] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-ink-secondary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events or venues..."
              className="w-full h-[40px] pl-10 pr-4 rounded-full bg-[#F8F7FC] text-[13px] text-ink placeholder:text-ink-secondary/60 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {["All", "Hackathon", "Workshop", "Symposium", "Cultural"].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3.5 py-1.5 rounded-full text-[12px] font-medium transition-all ${
                  categoryFilter === cat
                    ? "bg-ink text-white"
                    : "bg-[#F8F7FC] text-ink-secondary hover:text-ink hover:bg-[#F0EBFF]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="bg-[#F8F7FC] text-[12px] font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3 px-6">Event Details</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-6 min-w-[240px]">Capacity & Stepper</th>
                <th className="py-3 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F8F7FC] text-[14px]">
              {filteredEvents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-ink-secondary">
                    No events found. Click &quot;Add Event&quot; to create one.
                  </td>
                </tr>
              ) : (
                filteredEvents.map((event) => {
                  const booked = Math.max(0, event.total_seats - event.available_seats);
                  const percent =
                    event.total_seats > 0
                      ? Math.min(100, Math.round((booked / event.total_seats) * 100))
                      : 100;
                  const fallback = `/fallbacks/${event.category.toLowerCase()}.jpg`;

                  return (
                    <tr
                      key={event.id}
                      className="hover:bg-[#F8F7FC]/60 transition-colors group"
                    >
                      {/* Thumbnail & Title */}
                      <td className="py-4 px-6 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-[#EFEAFE]">
                            <Image
                              src={event.image_url || fallback}
                              alt={event.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-ink group-hover:text-primary transition-colors truncate max-w-xs">
                              {event.title}
                            </span>
                            <span className="text-[12px] text-ink-secondary truncate max-w-xs">
                              {event.venue}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <Badge category={event.category} />
                      </td>

                      {/* Date & Time */}
                      <td className="py-4 px-4 align-middle whitespace-nowrap">
                        <div className="flex flex-col">
                          <span className="font-medium text-ink">
                            {formatEventDateDisplay(event.event_date)}
                          </span>
                          <span className="text-[12px] text-ink-secondary">
                            {event.start_time}
                          </span>
                        </div>
                      </td>

                      {/* Capacity & Stepper */}
                      <td className="py-4 px-6 align-middle">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-medium text-ink">
                              <span className="font-bold">{booked}</span> /{" "}
                              {event.total_seats} booked
                            </span>
                            <span
                              className={`font-semibold ${
                                event.available_seats === 0
                                  ? "text-rose-500"
                                  : event.available_seats < 10
                                  ? "text-amber-500"
                                  : "text-primary"
                              }`}
                            >
                              {event.available_seats === 0
                                ? "Sold out"
                                : `${event.available_seats} left`}
                            </span>
                          </div>

                          {/* Progress bar */}
                          <div className="w-full h-1.5 bg-[#F0EBFF] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary rounded-full transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>

                          {/* Inline +/- capacity stepper */}
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[11px] text-ink-secondary">
                              Adjust capacity:
                            </span>
                            <div className="inline-flex items-center gap-1 bg-[#F6F1FF] p-0.5 rounded-full">
                              <button
                                type="button"
                                onClick={() => handleAdjustCapacity(event, -1)}
                                disabled={event.total_seats <= booked}
                                title={
                                  event.total_seats <= booked
                                    ? "Cannot reduce below registered count"
                                    : "Decrease total seats by 1"
                                }
                                className="w-6 h-6 rounded-full bg-white text-ink hover:text-primary flex items-center justify-center shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-[12px] font-bold px-1.5 min-w-[20px] text-center text-ink">
                                {event.total_seats}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleAdjustCapacity(event, +1)}
                                title="Increase total seats by 1"
                                className="w-6 h-6 rounded-full bg-white text-ink hover:text-primary flex items-center justify-center shadow-sm transition-all"
                              >
                                <PlusIcon className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 align-middle text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            href={`/admin/events/${event.id}/registrations`}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-ink-secondary hover:text-primary hover:bg-[#F6F1FF] transition-colors"
                            title="View Registrations"
                          >
                            <Users className="w-4 h-4" />
                          </Link>
                          <Link
                            href={`/admin/events/${event.id}/edit`}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-ink-secondary hover:text-primary hover:bg-[#F6F1FF] transition-colors"
                            title="Edit Event"
                          >
                            <Edit2 className="w-4 h-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setDeleteEventItem(event)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-ink-secondary hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete Event"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteEventItem)}
        onClose={() => setDeleteEventItem(null)}
        title="Delete Event"
        description={`Are you sure you want to delete "${deleteEventItem?.title}"? All student registrations will be removed and this action cannot be undone.`}
        confirmText="Delete Event"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        isLoading={isDeleting}
      />
    </div>
  );
}
