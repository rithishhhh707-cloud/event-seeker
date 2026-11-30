import React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const inputId = id || props.name;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[13px] font-medium text-ink-secondary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full h-[44px] px-5 bg-white text-ink rounded-full text-[14px] placeholder:text-ink-secondary/60 shadow-[0_2px_8px_rgba(20,17,43,0.04)] focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all ${
            error ? "ring-2 ring-rose-500/50" : ""
          } ${className}`}
          {...props}
        />
        {error && <p className="text-[12px] text-rose-500 mt-0.5 ml-2">{error}</p>}
      </div>
    );
  }
);

Input.displayName = "Input";
