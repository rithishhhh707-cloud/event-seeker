import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export function Card({
  children,
  className = "",
  hoverEffect = false,
  ...props
}: CardProps) {
  return (
    <div
      className={`bg-white rounded-card shadow-card ${
        hoverEffect
          ? "transition-all duration-200 hover:-translate-y-1.5 hover:shadow-card-hover"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
