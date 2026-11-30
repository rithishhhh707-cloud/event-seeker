"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { Search, Sparkles, Calendar, Layers } from "lucide-react";
import { Event, EventCategory } from "@/lib/types";
import { EventCard } from "@/components/EventCard";
import { Button } from "@/components/ui/Button";

interface HomeEventsExplorerProps {
  initialEvents: Event[];
}

const CATEGORIES: { label: string; value: EventCategory | "all"; color?: string }[] = [
  { label: "All", value: "all" },
  { label: "Hackathon", value: "Hackathon", color: "#6C3CF0" },
  { label: "Workshop", value: "Workshop", color: "#10B981" },
  { label: "Symposium", value: "Symposium", color: "#F59E0B" },
  { label: "Cultural", value: "Cultural", color: "#F43F5E" },
];

export function HomeEventsExplorer({ initialEvents }: HomeEventsExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | "all">("all");

  const filteredEvents = useMemo(() => {
    return initialEvents.filter((event) => {
      const matchesCategory =
        selectedCategory === "all" || event.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesQuery =
        !q ||
        event.title.toLowerCase().includes(q) ||
        event.description.toLowerCase().includes(q) ||
        event.venue.toLowerCase().includes(q) ||
        event.category.toLowerCase().includes(q);

      return matchesCategory && matchesQuery;
    });
  }, [initialEvents, searchQuery, selectedCategory]);

  return (
    <div className="w-full flex flex-col">
      {/* Light Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 px-6 max-w-[1200px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-12">
          <div className="max-w-2xl flex-1 z-10">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white shadow-card text-ink-secondary text-[12px] font-medium mb-6">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span>Fall Academic Quarter 2026–2027</span>
              <span className="text-gray-300">•</span>
              <span className="text-primary font-semibold">Pulse Campus</span>
            </div>

            <h1 className="text-[44px] sm:text-[54px] font-bold tracking-tight text-ink leading-[1.15]">
              Find your next{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary">
                big thing
              </span>{" "}
              on campus.
            </h1>

            <p className="text-[17px] text-ink-secondary mt-4 max-w-xl leading-relaxed">
              Discover hackathons, creative workshops, symposia, and cultural fests happening across university grounds.
            </p>

            {/* Search bar */}
            <div className="mt-8 max-w-xl relative flex items-center">
              <div className="w-full bg-white rounded-full px-5 py-2 flex items-center gap-3 shadow-card hover:shadow-card-hover transition-all duration-200">
                <Search className="w-5 h-5 text-ink-secondary ml-1" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by event title, club, campus building, or keyword..."
                  className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-secondary/60 focus:outline-none"
                />
                <Button
                  variant="primary"
                  size="sm"
                  className="h-[38px] px-5"
                  onClick={() => {}}
                >
                  Search
                </Button>
              </div>
            </div>

            {/* Filter chips */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 select-none">
              {CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all flex items-center gap-2 ${
                      isActive
                        ? "bg-ink text-white shadow-sm font-semibold"
                        : "bg-white text-ink shadow-[0_2px_8px_rgba(20,17,43,0.04)] hover:bg-[#F6F1FF]"
                    }`}
                  >
                    {cat.color && (
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                    )}
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3 floating tilted photos */}
          <div className="hidden lg:block relative w-[420px] h-[360px] shrink-0 z-10">
            <div className="absolute top-2 left-4 w-60 h-40 rounded-2xl overflow-hidden shadow-[0_14px_36px_rgba(20,17,43,0.14)] ring-4 ring-white -rotate-3 transition-transform duration-300 hover:rotate-0 hover:z-30">
              <Image
                src="/fallbacks/hackathon.jpg"
                alt="Hackathon"
                fill
                sizes="240px"
                className="object-cover"
                priority
              />
            </div>
            <div className="absolute top-20 right-0 w-60 h-40 rounded-2xl overflow-hidden shadow-[0_14px_36px_rgba(20,17,43,0.14)] ring-4 ring-white rotate-4 z-10 transition-transform duration-300 hover:rotate-0 hover:z-30">
              <Image
                src="/fallbacks/workshop.jpg"
                alt="Workshop"
                fill
                sizes="240px"
                className="object-cover"
                priority
              />
            </div>
            <div className="absolute bottom-2 left-14 w-64 h-44 rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(20,17,43,0.18)] ring-4 ring-white -rotate-4 z-20 transition-transform duration-300 hover:rotate-0 hover:z-30">
              <Image
                src="/fallbacks/cultural.jpg"
                alt="Cultural"
                fill
                sizes="256px"
                className="object-cover"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events Grid Section */}
      <section className="w-full bg-[#F8F7FC] py-12 px-6">
        <div className="max-w-[1200px] mx-auto">
          {/* Section Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 text-[12px] font-semibold text-primary uppercase tracking-wider mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Campus Experiences</span>
              </div>
              <h2 className="text-[28px] font-bold text-ink tracking-tight">
                Upcoming Events
              </h2>
            </div>
            <span className="text-[14px] text-ink-secondary">
              Showing {filteredEvents.length} {filteredEvents.length === 1 ? "event" : "events"}
            </span>
          </div>

          {/* Grid */}
          {filteredEvents.length === 0 ? (
            <div className="bg-white rounded-[24px] p-12 text-center shadow-card max-w-lg mx-auto">
              <div className="w-14 h-14 rounded-full bg-[#F0EBFF] text-primary flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-[18px] font-bold text-ink">No events found</h3>
              <p className="text-[14px] text-ink-secondary mt-1 max-w-sm mx-auto">
                {searchQuery || selectedCategory !== "all"
                  ? "Try adjusting your search terms or category filter to discover other campus happenings."
                  : "No upcoming events are currently scheduled. Check back soon!"}
              </p>
              {(searchQuery || selectedCategory !== "all") && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("all");
                  }}
                  className="mt-5 px-5 py-2 rounded-full bg-[#F0EBFF] text-primary font-semibold text-[13px] hover:bg-primary hover:text-white transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
