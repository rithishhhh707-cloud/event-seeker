export type UserRole = "student" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  created_at?: string;
}

export type EventCategory = "Hackathon" | "Workshop" | "Symposium" | "Cultural";

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  event_date: string;
  start_time: string;
  venue: string;
  total_seats: number;
  available_seats: number;
  created_at?: string;
  image_url: string | null;
}

export type Event = EventItem;

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  created_at: string;
  events?: EventItem;
  profiles?: Profile;
}
