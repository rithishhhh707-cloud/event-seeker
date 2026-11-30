"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  CalendarDays,
  ExternalLink,
  Users,
} from "lucide-react";

export function AdminSidebar() {
  const pathname = usePathname();

  const isEvents = pathname === "/admin" || pathname.startsWith("/admin/events");

  return (
    <aside className="fixed left-0 top-0 h-full w-60 bg-white shadow-[0_1px_8px_rgba(20,17,43,0.04)] z-40 hidden md:flex flex-col justify-between py-6 px-4 border-r border-[#F0EBFF]">
      <div className="flex flex-col gap-6">
        {/* Brand */}
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white shadow-pill">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[18px] text-ink tracking-tight leading-none">
              Event Seeker
            </span>
            <span className="text-[11px] font-semibold text-primary uppercase tracking-wider mt-1">
              Admin Portal
            </span>
          </div>
        </Link>

        {/* Navigation */}
        <nav className="flex flex-col gap-1">
          <Link
            href="/admin"
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-full text-[14px] font-medium transition-all ${
              isEvents
                ? "bg-primary text-white shadow-pill"
                : "text-ink-secondary hover:bg-[#F6F1FF] hover:text-ink"
            }`}
          >
            <CalendarDays className="w-4 h-4" />
            <span>Events</span>
          </Link>
        </nav>
      </div>

      {/* Footer link to public app */}
      <div className="flex flex-col gap-1 pt-4 border-t border-[#F0EBFF]">
        <Link
          href="/"
          className="flex items-center gap-2.5 px-3 py-2 rounded-full text-ink-secondary hover:text-ink hover:bg-[#F6F1FF] text-[13px] font-medium transition-colors"
        >
          <ExternalLink className="w-4 h-4" />
          <span>View Student App</span>
        </Link>
      </div>
    </aside>
  );
}
