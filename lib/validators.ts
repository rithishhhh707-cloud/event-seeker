import { z } from "zod";

export const eventFormSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters"),
  description: z.string().trim().min(5, "Description must be at least 5 characters"),
  category: z.enum(["Hackathon", "Workshop", "Symposium", "Cultural"], {
    errorMap: () => ({ message: "Please select a valid category" }),
  }),
  event_date: z.string().min(1, "Date is required"),
  start_time: z.string().trim().min(1, "Start time is required"),
  venue: z.string().trim().min(2, "Venue is required"),
  total_seats: z.coerce
    .number({ invalid_type_error: "Total seats must be a number" })
    .int("Total seats must be an integer")
    .min(1, "Total seats must be at least 1"),
  image_url: z.string().nullable().optional(),
});

export type EventFormData = z.infer<typeof eventFormSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const signupSchema = z.object({
  full_name: z.string().trim().min(2, "Full name must be at least 2 characters"),
  email: z.string().trim().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
