import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { EventCard } from "@/components/EventCard";
import { RegisterButton } from "@/components/RegisterButton";
import { Event } from "@/lib/types";

// Mock next/image
vi.mock("next/image", () => ({
  __esModule: true,
  default: ({ fill, priority, ...props }: any) => <img {...props} />,
}));

// Mock next/link
vi.mock("next/link", () => ({
  __esModule: true,
  default: ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

describe("EventCard component", () => {
  const baseEvent: Event = {
    id: "evt-123",
    title: "Quantum Workshop",
    description: "Deep dive into quantum teleportation algorithms.",
    category: "Workshop",
    event_date: "2026-12-20",
    start_time: "10:00 AM",
    venue: "Stata Center 101",
    total_seats: 30,
    available_seats: 15,
    created_at: "2026-11-30T00:00:00Z",
    image_url: null,
  };

  it("renders with seats available and active Register button", () => {
    render(<EventCard event={baseEvent} />);
    expect(screen.getByText("Quantum Workshop")).toBeInTheDocument();
    expect(screen.getByText("15 seats left")).toBeInTheDocument();
    const button = screen.getByRole("link", { name: /Register now/i });
    expect(button).toBeInTheDocument();
  });

  it("shows 'Sold out' badge and disabled button at 0 available seats", () => {
    const soldOutEvent: Event = {
      ...baseEvent,
      available_seats: 0,
    };
    render(<EventCard event={soldOutEvent} />);
    // "Sold Out" badge and "Sold out" text
    expect(screen.getAllByText(/Sold out/i).length).toBeGreaterThanOrEqual(1);
    const disabledButton = screen.getByRole("button", { name: /Sold out/i });
    expect(disabledButton).toBeDisabled();
  });

  it("shows 'Only N left' indicator when seats < 10", () => {
    const urgentEvent: Event = {
      ...baseEvent,
      available_seats: 4,
    };
    render(<EventCard event={urgentEvent} />);
    expect(screen.getByText(/Only 4 left/i)).toBeInTheDocument();
  });
});

describe("RegisterButton component", () => {
  it("renders enabled state with Register now text", () => {
    render(<RegisterButton isSoldOut={false} loading={false} />);
    const btn = screen.getByRole("button", { name: /Register now/i });
    expect(btn).toBeEnabled();
  });

  it("renders disabled state when sold out", () => {
    render(<RegisterButton isSoldOut={true} loading={false} />);
    const btn = screen.getByRole("button", { name: /Sold out/i });
    expect(btn).toBeDisabled();
  });

  it("renders loading state with spinner text", () => {
    render(<RegisterButton isSoldOut={false} loading={true} />);
    const btn = screen.getByRole("button", { name: /Securing seat/i });
    expect(btn).toBeDisabled();
  });

  it("renders already registered state", () => {
    render(<RegisterButton isSoldOut={false} isRegistered={true} />);
    const btn = screen.getByRole("button", { name: /You are registered/i });
    expect(btn).toBeDisabled();
  });
});
