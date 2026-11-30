"use client";

import React, { useEffect, useState } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, User, LogOut, Shield, Menu, X, Calendar, Ticket } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Profile } from "@/lib/types";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const supabase = createClient();

    async function loadUser() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();
        if (data) {
          setProfile(data);
        } else {
          setProfile({
            id: session.user.id,
            email: session.user.email || "",
            full_name: session.user.user_metadata?.full_name || "Student",
            role: "student",
          });
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    }

    loadUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadUser();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setProfile(null);
    setMobileMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (path: string) => {
    if (path === "/" && pathname === "/") return true;
    if (path !== "/" && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(20,17,43,0.04)]">
      <div className="h-16 max-w-[1200px] mx-auto px-6 flex items-center justify-between">
        {/* Brand & Main Nav */}
        <div className="flex items-center gap-8">
          <NextLink
            href="/"
            className="flex items-center gap-2 transition-transform hover:scale-[0.98]"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-pill">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-bold text-[22px] tracking-tight text-ink">
              Event Seeker
            </span>
          </NextLink>

          {/* Desktop Nav */}
          <nav className="hidden sm:flex items-center gap-1 bg-[#F6F1FF] p-1 rounded-full">
            <NextLink
              href="/"
              className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                isActive("/")
                  ? "bg-primary text-white shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Events
            </NextLink>
            <NextLink
              href="/my-events"
              className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all ${
                isActive("/my-events")
                  ? "bg-primary text-white shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              My Events
            </NextLink>
            {profile?.role === "admin" && (
              <NextLink
                href="/admin"
                className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all flex items-center gap-1 ${
                  isActive("/admin")
                    ? "bg-primary text-white shadow-sm"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </NextLink>
            )}
          </nav>
        </div>

        {/* Right CTA / User State */}
        <div className="flex items-center gap-3">
          {loading ? (
            <div className="w-24 h-9 bg-gray-100 rounded-full animate-pulse" />
          ) : profile ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#EFEAFE] flex items-center justify-center text-primary font-semibold text-[13px]">
                  {profile.full_name?.charAt(0).toUpperCase() || <User className="w-4 h-4" />}
                </div>
                <div className="hidden md:flex flex-col text-left">
                  <span className="text-[13px] font-semibold text-ink leading-tight truncate max-w-[120px]">
                    {profile.full_name}
                  </span>
                  <span className="text-[11px] text-ink-secondary capitalize">
                    {profile.role}
                  </span>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-9 h-9 rounded-full flex items-center justify-center text-ink-secondary hover:text-rose-600 hover:bg-rose-50 transition-colors"
                title="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <NextLink
                href="/login"
                className="h-[40px] px-5 rounded-full text-[14px] font-medium text-ink hover:bg-[#F6F1FF] flex items-center justify-center transition-colors"
              >
                Log in
              </NextLink>
              <NextLink
                href="/signup"
                className="h-[40px] px-6 rounded-full text-[14px] font-medium bg-gradient-to-r from-primary to-secondary text-white shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center transition-all duration-200"
              >
                Sign up
              </NextLink>
            </div>
          )}

          {/* Mobile Menu Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden w-10 h-10 rounded-full flex items-center justify-center text-ink hover:bg-[#F6F1FF] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-white/98 backdrop-blur-xl border-b border-[#ECE8F7] px-6 py-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
          <nav className="flex flex-col gap-2">
            <NextLink
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-4 py-2.5 rounded-2xl text-[14px] font-semibold flex items-center gap-2.5 transition-colors ${
                isActive("/")
                  ? "bg-primary text-white"
                  : "text-ink hover:bg-[#F6F1FF]"
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Events</span>
            </NextLink>

            <NextLink
              href="/my-events"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-4 py-2.5 rounded-2xl text-[14px] font-semibold flex items-center gap-2.5 transition-colors ${
                isActive("/my-events")
                  ? "bg-primary text-white"
                  : "text-ink hover:bg-[#F6F1FF]"
              }`}
            >
              <Ticket className="w-4 h-4" />
              <span>My Events</span>
            </NextLink>

            {profile?.role === "admin" && (
              <NextLink
                href="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-4 py-2.5 rounded-2xl text-[14px] font-semibold flex items-center gap-2.5 transition-colors ${
                  isActive("/admin")
                    ? "bg-primary text-white"
                    : "text-ink hover:bg-[#F6F1FF]"
                }`}
              >
                <Shield className="w-4 h-4" />
                <span>Admin Operations</span>
              </NextLink>
            )}

            {!profile && (
              <div className="pt-2 border-t border-[#ECE8F7] flex flex-col gap-2 mt-1">
                <NextLink
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-11 rounded-full text-center flex items-center justify-center text-[14px] font-semibold text-ink hover:bg-[#F6F1FF]"
                >
                  Log in
                </NextLink>
                <NextLink
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full h-11 rounded-full text-center flex items-center justify-center text-[14px] font-semibold bg-gradient-to-r from-primary to-secondary text-white shadow-pill"
                >
                  Sign up
                </NextLink>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
