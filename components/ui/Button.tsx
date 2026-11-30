"use client";

import React from "react";
import { Loader2 } from "lucide-react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium rounded-full transition-all duration-200 select-none active:scale-[0.97] disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:translate-y-0";

    const sizeStyles = {
      sm: "h-[36px] px-4 text-[13px]",
      md: "h-[44px] px-6 text-[15px]",
      lg: "h-[48px] px-8 text-[16px]",
    }[size];

    const variantStyles = {
      primary:
        "bg-gradient-to-r from-primary to-secondary text-white shadow-pill hover:shadow-pill-hover hover:-translate-y-0.5",
      secondary:
        "bg-white text-ink shadow-[0_2px_8px_rgba(20,17,43,0.06)] hover:bg-[#F6F1FF] hover:-translate-y-0.5",
      outline:
        "bg-transparent text-ink border border-outline-variant hover:bg-[#F6F1FF]",
      danger:
        "bg-rose-50 text-rose-600 hover:bg-rose-100 hover:text-rose-700",
      ghost:
        "bg-transparent text-ink-secondary hover:text-ink hover:bg-[#F6F1FF]",
    }[variant];

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={`${baseStyles} ${sizeStyles} ${variantStyles} ${className}`}
        {...props}
      >
        {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
