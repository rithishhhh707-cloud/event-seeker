"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Sparkles, Mail, Lock, User, ArrowRight, AlertCircle, Eye, EyeOff, Calendar } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";

interface AuthFormProps {
  initialMode?: "login" | "signup";
}

export function AuthForm({ initialMode = "login" }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect") || "/";

  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (mode === "signup") {
        if (!fullName.trim()) {
          setError("Please enter your full name.");
          setLoading(false);
          return;
        }

        const { data, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
          },
        });

        if (signupError) {
          setError(signupError.message);
          setLoading(false);
          return;
        }

        // Automatic sign in if session returned, or log in immediately
        if (!data.session) {
          const { error: loginError } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (loginError) {
            setError(loginError.message);
            setLoading(false);
            return;
          }
        }

        router.push(redirectUrl);
        router.refresh();
      } else {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (loginError) {
          setError("Invalid email or password. Please check your credentials.");
          setLoading(false);
          return;
        }

        router.push(redirectUrl);
        router.refresh();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[1000px] mx-auto my-auto min-h-[580px] bg-white rounded-[24px] shadow-2xl overflow-hidden flex flex-col lg:flex-row border border-[#F0EBFF]">
      {/* Left atmospheric brand panel */}
      <div className="relative w-full lg:w-1/2 bg-gradient-to-br from-[#6C3CF0] via-[#5D2EEB] to-[#4F46E5] text-white flex flex-col justify-between p-8 sm:p-12 overflow-hidden">
        {/* Glow circles */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-black/20 rounded-full blur-3xl pointer-events-none" />

        {/* Brand header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-white shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-[24px] font-bold tracking-tight">Event Seeker</span>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-semibold tracking-wider uppercase">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Campus Events
          </span>
        </div>

        {/* Floating ticket artifact preview */}
        <div className="relative z-10 my-8">
          <h1 className="text-[32px] font-bold leading-tight mb-2">
            All campus life in one single place.
          </h1>
          <p className="text-white/80 text-[15px] mb-6">
            Connect with hackers, designers, researchers, and creators across campus.
          </p>

          <div className="relative bg-white text-ink rounded-[20px] p-5 shadow-2xl overflow-hidden transform -rotate-1 hover:rotate-0 transition-transform duration-300">
            {/* Cutout notches */}
            <div className="absolute top-[58%] -left-3.5 w-7 h-7 rounded-full bg-[#5D2EEB]" />
            <div className="absolute top-[58%] -right-3.5 w-7 h-7 rounded-full bg-[#5D2EEB]" />

            <div className="flex items-center justify-between mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FEF1D6] text-[#B45309]">
                Symposium
              </span>
              <span className="text-[11px] font-mono font-medium text-ink-secondary">
                #QH-99420
              </span>
            </div>

            <h3 className="font-bold text-[16px] text-ink leading-snug">
              Quantum Hardware Frontiers
            </h3>
            <p className="text-[13px] text-ink-secondary flex items-center gap-1.5 mt-1">
              <Calendar className="w-3.5 h-3.5 text-primary" />
              Nov 28 • Ray and Maria Stata Bldg 34-101
            </p>

            <div className="my-3 border-b-2 border-dashed border-[#F0EBFF]" />

            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-semibold text-ink-secondary block">
                  Attendee
                </span>
                <span className="text-[13px] font-bold text-ink">
                  Alex Rivera
                </span>
              </div>
              <span className="text-[11px] font-medium text-primary bg-[#F6F1FF] px-2.5 py-1 rounded-full">
                Student Pass
              </span>
            </div>
          </div>
        </div>

        {/* Footer stat */}
        <div className="relative z-10 pt-4 border-t border-white/15 text-[13px] text-white/80 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>Used by students & organizers university-wide</span>
        </div>
      </div>

      {/* Right panel: form */}
      <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center bg-white">
        <div className="w-full max-w-[380px] mx-auto">
          {/* Segmented Pill Toggle Switch */}
          <div className="w-full p-1 bg-[#F6F1FF] rounded-full flex items-center mb-8">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`flex-1 py-1.5 px-4 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                mode === "login"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
              }}
              className={`flex-1 py-1.5 px-4 rounded-full text-[13px] font-semibold transition-all duration-200 ${
                mode === "signup"
                  ? "bg-white text-ink shadow-sm"
                  : "text-ink-secondary hover:text-ink"
              }`}
            >
              Sign up
            </button>
          </div>

          <div className="mb-6">
            <h2 className="text-[24px] font-bold text-ink tracking-tight">
              {mode === "login" ? "Welcome back" : "Create campus account"}
            </h2>
            <p className="text-[14px] text-ink-secondary mt-1">
              {mode === "login"
                ? "Please enter your university credentials to sign in."
                : "Join Event Seeker with your university email."}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-2xl bg-rose-50 text-rose-600 flex items-start gap-3 border border-rose-100 animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="flex-1 text-[13px] leading-snug">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-ink-secondary block">
                  Full Name
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-ink-secondary/60 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Jane Doe"
                    className="w-full h-[44px] pl-11 pr-4 bg-[#F8F7FC] rounded-full text-[14px] text-ink placeholder:text-ink-secondary/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-ink-secondary block">
                Email Address
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-ink-secondary/60 absolute left-4 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student1@test.com"
                  className="w-full h-[44px] pl-11 pr-4 bg-[#F8F7FC] rounded-full text-[14px] text-ink placeholder:text-ink-secondary/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[13px] font-medium text-ink-secondary block">
                Password
              </label>
              <div className="relative flex items-center">
                <Lock className="w-4 h-4 text-ink-secondary/60 absolute left-4 pointer-events-none" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full h-[44px] pl-11 pr-11 bg-[#F8F7FC] rounded-full text-[14px] text-ink placeholder:text-ink-secondary/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-ink-secondary hover:text-ink p-1"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full h-[46px] mt-6"
              isLoading={loading}
            >
              <span>{mode === "login" ? "Sign in to Event Seeker" : "Create Account"}</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </form>

          <p className="text-center text-[12px] text-ink-secondary mt-6 leading-relaxed">
            By signing in, you agree to the{" "}
            <span className="underline hover:text-primary cursor-pointer">
              Campus Guidelines
            </span>{" "}
            and{" "}
            <span className="underline hover:text-primary cursor-pointer">
              Privacy Policy
            </span>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
