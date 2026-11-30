import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full bg-white mt-auto border-t border-[#F0EBFF] shadow-[0_-1px_8px_rgba(20,17,43,0.02)]">
      <div className="max-w-[1200px] mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <span className="font-bold text-[16px] text-ink">Event Seeker</span>
          <span className="text-[13px] text-ink-secondary ml-2">
            © {new Date().getFullYear()} Event Seeker Inc. Academic life simplified.
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6">
          <Link
            href="#"
            className="text-[12px] font-medium text-ink-secondary hover:text-primary transition-colors"
          >
            Campus Guidelines
          </Link>
          <Link
            href="#"
            className="text-[12px] font-medium text-ink-secondary hover:text-primary transition-colors"
          >
            Privacy
          </Link>
          <Link
            href="#"
            className="text-[12px] font-medium text-ink-secondary hover:text-primary transition-colors"
          >
            Terms
          </Link>
          <Link
            href="#"
            className="text-[12px] font-medium text-ink-secondary hover:text-primary transition-colors"
          >
            Help
          </Link>
        </nav>
      </div>
    </footer>
  );
}
