"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Search,
  Download,
  Calendar,
  MapPin,
  Clock,
  UserX,
  Ticket,
} from "lucide-react";
import { EventItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { exportRegistrationsToCSV, RegistrationCSVRow } from "@/lib/csv";
import { formatEventDateDisplay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

export interface StudentRegistrationItem {
  id: string;
  user_id: string;
  created_at: string;
  profiles: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

interface AdminRegistrationsViewProps {
  event: EventItem;
  initialRegistrations: StudentRegistrationItem[];
}

export function AdminRegistrationsView({
  event,
  initialRegistrations,
}: AdminRegistrationsViewProps) {
  const [registrations, setRegistrations] =
    useState<StudentRegistrationItem[]>(initialRegistrations);
  const [search, setSearch] = useState("");
  const [currentEvent, setCurrentEvent] = useState<EventItem>(event);
  const { toast } = useToast();

  const filteredRegistrations = registrations.filter((reg) => {
    const name = reg.profiles?.full_name?.toLowerCase() || "";
    const email = reg.profiles?.email?.toLowerCase() || "";
    const id = reg.id.toLowerCase();
    const q = search.toLowerCase().trim();
    return name.includes(q) || email.includes(q) || id.includes(q);
  });

  const handleExportCSV = () => {
    if (registrations.length === 0) {
      toast({
        type: "info",
        title: "No registrations to export",
        message: "No students have registered for this event yet.",
      });
      return;
    }

    const rows: RegistrationCSVRow[] = registrations.map((r) => ({
      registration_id: r.id,
      student_name: r.profiles?.full_name || "Student",
      student_email: r.profiles?.email || "",
      registered_at: new Date(r.created_at).toLocaleString("en-US"),
    }));

    const csvContent = exportRegistrationsToCSV(rows);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `${event.title.replace(/[^a-zA-Z0-9]/g, "_")}_registrations.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      type: "success",
      title: "CSV Exported",
      message: `Exported ${registrations.length} student registrations.`,
    });
  };

  const handleRemoveRegistration = async (regId: string, studentName: string) => {
    const supabase = createClient();

    const { error } = await supabase
      .from("registrations")
      .delete()
      .eq("id", regId);

    if (error) {
      toast({
        type: "error",
        title: "Removal failed",
        message: error.message,
      });
      return;
    }

    // Restore available seat in events table
    const newAvailable = Math.min(currentEvent.total_seats, currentEvent.available_seats + 1);
    await supabase
      .from("events")
      .update({ available_seats: newAvailable })
      .eq("id", currentEvent.id);

    // Update local state
    setRegistrations((prev) => prev.filter((r) => r.id !== regId));
    setCurrentEvent((prev) => ({
      ...prev,
      available_seats: newAvailable,
    }));

    toast({
      type: "success",
      title: "Registration removed",
      message: `${studentName}'s pass removed. 1 seat has been restored.`,
    });
  };

  const bookedCount = registrations.length;
  const remainingCount = Math.max(0, currentEvent.total_seats - bookedCount);

  return (
    <div className="p-6 md:p-10 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-primary transition-colors group mb-3"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to events</span>
        </Link>

        {/* Event Summary Header Card */}
        <div className="bg-white rounded-card p-6 md:p-8 shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Badge category={currentEvent.category} />
              <span className="text-[12px] text-ink-secondary font-medium">
                Capacity: {currentEvent.total_seats} seats
              </span>
            </div>
            <h1 className="text-[26px] sm:text-[32px] font-bold text-ink tracking-tight">
              {currentEvent.title}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-[13px] text-ink-secondary">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-primary" />
                <span>{currentEvent.venue}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-primary" />
                <span>
                  {formatEventDateDisplay(
                    currentEvent.event_date,
                    currentEvent.start_time
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Key Metrics */}
            <div className="flex items-center gap-6 bg-[#F8F7FC] px-5 py-3 rounded-2xl">
              <div>
                <span className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider block">
                  Confirmed
                </span>
                <span className="text-[22px] font-bold text-ink leading-tight block">
                  {bookedCount}
                </span>
              </div>
              <div className="w-[1px] h-8 bg-[#E4DFFF]" />
              <div>
                <span className="text-[11px] font-semibold text-ink-secondary uppercase tracking-wider block">
                  Remaining
                </span>
                <span className="text-[22px] font-bold text-emerald-600 leading-tight block">
                  {remainingCount}
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              onClick={handleExportCSV}
              className="h-[44px] px-5"
            >
              <Download className="w-4 h-4 mr-2" />
              <span>Export CSV</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Attendees Section */}
      <div className="bg-white rounded-card shadow-card overflow-hidden flex flex-col">
        {/* Search header */}
        <div className="p-5 border-b border-[#F0EBFF] flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-ink-secondary absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by student name or email..."
              className="w-full h-[40px] pl-10 pr-4 rounded-full bg-[#F8F7FC] text-[13px] text-ink placeholder:text-ink-secondary/60 focus:outline-none focus:bg-white focus:ring-2 focus:ring-primary/20 transition-all"
            />
          </div>

          <span className="text-[13px] text-ink-secondary font-medium">
            Showing {filteredRegistrations.length} of {registrations.length} attendees
          </span>
        </div>

        {/* Registrations Table or Empty State */}
        {filteredRegistrations.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center">
            <div className="w-16 h-16 rounded-full bg-[#F0EBFF] flex items-center justify-center text-primary mb-4">
              <Ticket className="w-8 h-8" />
            </div>
            <h3 className="text-[18px] font-bold text-ink mb-1">
              No registrations found
            </h3>
            <p className="text-[14px] text-ink-secondary max-w-sm mb-6">
              {search
                ? "No attendees match your search query."
                : "No students have registered for this event yet."}
            </p>
            {search && (
              <Button variant="ghost" onClick={() => setSearch("")}>
                Clear Search
              </Button>
            )}
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-[#F8F7FC] text-[12px] font-semibold text-ink-secondary uppercase tracking-wider">
                  <th className="py-3 px-6">Student Name</th>
                  <th className="py-3 px-4">University Email</th>
                  <th className="py-3 px-4">Registration ID</th>
                  <th className="py-3 px-4">Registered At</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F8F7FC] text-[14px]">
                {filteredRegistrations.map((reg) => {
                  const studentName = reg.profiles?.full_name || "Student";
                  const studentEmail = reg.profiles?.email || "Unknown";
                  const initial = studentName.charAt(0).toUpperCase();

                  return (
                    <tr
                      key={reg.id}
                      className="hover:bg-[#F8F7FC]/60 transition-colors"
                    >
                      <td className="py-4 px-6 align-middle">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#EFEAFE] text-primary font-bold text-[12px] flex items-center justify-center shrink-0">
                            {initial}
                          </div>
                          <span className="font-semibold text-ink">
                            {studentName}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4 align-middle text-ink-secondary font-mono text-[13px]">
                        {studentEmail}
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F6F1FF] text-primary font-mono text-[11px] font-semibold">
                          #{reg.id.substring(0, 8).toUpperCase()}
                        </span>
                      </td>

                      <td className="py-4 px-4 align-middle text-ink-secondary text-[13px]">
                        {new Date(reg.created_at).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>

                      <td className="py-4 px-4 align-middle">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DDF7EC] text-emerald-700 text-[11px] font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Confirmed
                        </span>
                      </td>

                      <td className="py-4 px-6 align-middle text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleRemoveRegistration(reg.id, studentName)
                          }
                          className="px-3 py-1 rounded-full text-ink-secondary hover:text-rose-600 hover:bg-rose-50 text-[12px] font-semibold transition-all inline-flex items-center gap-1"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
