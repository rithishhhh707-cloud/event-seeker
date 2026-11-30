import React from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function HomePage() {
  return (
    <main className="flex-1 w-full flex flex-col">
      {/* Light Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-6 max-w-[1200px] mx-auto w-full">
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
                  placeholder="Search by event title, club, campus building, or keyword..."
                  className="w-full bg-transparent text-[14px] text-ink placeholder:text-ink-secondary/60 focus:outline-none"
                />
                <Button variant="primary" size="sm" className="h-[38px] px-5">
                  Search
                </Button>
              </div>
            </div>

            {/* Filter chips */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5 select-none">
              <button className="px-5 py-2 rounded-full text-[13px] font-semibold bg-ink text-white shadow-sm hover:opacity-90 transition-opacity">
                All
              </button>
              <button className="bg-white text-ink px-4 py-2 rounded-full text-[13px] font-medium shadow-[0_2px_8px_rgba(20,17,43,0.04)] flex items-center gap-2 hover:bg-[#F6F1FF] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#6C3CF0]" />
                Hackathon
              </button>
              <button className="bg-white text-ink px-4 py-2 rounded-full text-[13px] font-medium shadow-[0_2px_8px_rgba(20,17,43,0.04)] flex items-center gap-2 hover:bg-[#F6F1FF] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                Workshop
              </button>
              <button className="bg-white text-ink px-4 py-2 rounded-full text-[13px] font-medium shadow-[0_2px_8px_rgba(20,17,43,0.04)] flex items-center gap-2 hover:bg-[#F6F1FF] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
                Symposium
              </button>
              <button className="bg-white text-ink px-4 py-2 rounded-full text-[13px] font-medium shadow-[0_2px_8px_rgba(20,17,43,0.04)] flex items-center gap-2 hover:bg-[#F6F1FF] transition-colors">
                <span className="w-2 h-2 rounded-full bg-[#F43F5E]" />
                Cultural
              </button>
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
              />
            </div>
            <div className="absolute top-20 right-0 w-60 h-40 rounded-2xl overflow-hidden shadow-[0_14px_36px_rgba(20,17,43,0.14)] ring-4 ring-white rotate-4 z-10 transition-transform duration-300 hover:rotate-0 hover:z-30">
              <Image
                src="/fallbacks/workshop.jpg"
                alt="Workshop"
                fill
                sizes="240px"
                className="object-cover"
              />
            </div>
            <div className="absolute bottom-2 left-14 w-64 h-44 rounded-2xl overflow-hidden shadow-[0_18px_40px_rgba(20,17,43,0.18)] ring-4 ring-white -rotate-4 z-20 transition-transform duration-300 hover:rotate-0 hover:z-30">
              <Image
                src="/fallbacks/cultural.jpg"
                alt="Cultural"
                fill
                sizes="256px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
