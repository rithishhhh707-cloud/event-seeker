import React from "react";

export interface RegisterButtonProps {
  isSoldOut: boolean;
  loading?: boolean;
  isRegistered?: boolean;
  onClick?: () => void;
  className?: string;
}

export function RegisterButton({
  isSoldOut,
  loading = false,
  isRegistered = false,
  onClick,
  className = "",
}: RegisterButtonProps) {
  if (isRegistered) {
    return (
      <button
        disabled
        className={`h-11 px-6 rounded-full bg-emerald-100 text-emerald-700 font-semibold text-[14px] cursor-default flex items-center justify-center select-none ${className}`}
      >
        You are registered
      </button>
    );
  }

  if (isSoldOut) {
    return (
      <button
        disabled
        className={`h-11 px-6 rounded-full bg-gray-100 text-gray-400 font-semibold text-[14px] cursor-not-allowed flex items-center justify-center select-none ${className}`}
      >
        Sold out
      </button>
    );
  }

  if (loading) {
    return (
      <button
        disabled
        className={`h-11 px-6 rounded-full bg-primary/70 text-white font-semibold text-[14px] cursor-wait flex items-center justify-center gap-2 select-none ${className}`}
      >
        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        <span>Securing seat...</span>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`h-11 px-6 rounded-full bg-gradient-to-r from-primary to-secondary text-white font-semibold text-[14px] shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center ${className}`}
    >
      Register now
    </button>
  );
}
