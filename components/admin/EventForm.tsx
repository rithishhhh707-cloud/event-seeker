"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  Upload,
  Trash2,
  Calendar,
  Clock,
  MapPin,
  Users,
  Rocket,
  AlertCircle,
  Plus,
  Minus,
} from "lucide-react";
import { EventCategory, EventItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { formatDayBadge, formatEventDateDisplay } from "@/lib/dates";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/Toast";

interface EventFormProps {
  initialData?: EventItem;
  isEdit?: boolean;
}

export function EventForm({ initialData, isEdit = false }: EventFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [category, setCategory] = useState<EventCategory>(
    initialData?.category || "Hackathon"
  );
  const [eventDate, setEventDate] = useState(initialData?.event_date || "");
  const [startTime, setStartTime] = useState(initialData?.start_time || "");
  const [venue, setVenue] = useState(initialData?.venue || "");
  const [totalSeats, setTotalSeats] = useState<number>(
    initialData?.total_seats ?? 50
  );
  const [imageUrl, setImageUrl] = useState<string | null>(
    initialData?.image_url || null
  );

  // Status & Validation
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const registeredCount = isEdit && initialData
    ? Math.max(0, initialData.total_seats - initialData.available_seats)
    : 0;

  // Image Upload Handler with strict client-side validation
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormError(null);

    // Validate file type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      setFormError(
        "Invalid file type. Only JPG, PNG, and WebP images are allowed."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate file size (max 2 MB = 2 * 1024 * 1024 bytes)
    const maxSizeBytes = 2 * 1024 * 1024;
    if (file.size > maxSizeBytes) {
      setFormError("File exceeds 2 MB limit. Please select an image under 2 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setUploading(true);
    const supabase = createClient();

    try {
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `events/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("event-images")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        throw new Error(uploadError.message);
      }

      const { data: publicUrlData } = supabase.storage
        .from("event-images")
        .getPublicUrl(filePath);

      setImageUrl(publicUrlData.publicUrl);
      toast({
        type: "success",
        title: "Photo uploaded",
        message: "Event image uploaded successfully.",
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Image upload failed.";
      setFormError(`Upload failed: ${msg}`);
      toast({
        type: "error",
        title: "Upload failed",
        message: msg,
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemovePhoto = () => {
    setImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    toast({
      type: "info",
      title: "Photo removed",
      message: "Using category default fallback image.",
    });
  };

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation checks
    if (!title.trim() || title.length < 2) {
      setFormError("Title must be at least 2 characters.");
      return;
    }
    if (!description.trim() || description.length < 5) {
      setFormError("Description must be at least 5 characters.");
      return;
    }
    if (!eventDate) {
      setFormError("Event date is required.");
      return;
    }
    if (!startTime.trim()) {
      setFormError("Start time is required.");
      return;
    }
    if (!venue.trim()) {
      setFormError("Venue is required.");
      return;
    }
    // Seat constraint when editing
    if (isEdit && totalSeats < registeredCount) {
      setFormError(
        `Total seats cannot be less than registered count (${registeredCount}).`
      );
      return;
    }
    if (isNaN(totalSeats) || totalSeats < 1) {
      setFormError("Total seats must be at least 1.");
      return;
    }

    setSubmitting(true);
    const supabase = createClient();

    try {
      const availableSeats = isEdit
        ? totalSeats - registeredCount
        : totalSeats;

      if (isEdit && initialData) {
        const { error } = await supabase
          .from("events")
          .update({
            title: title.trim(),
            description: description.trim(),
            category,
            event_date: eventDate,
            start_time: startTime.trim(),
            venue: venue.trim(),
            total_seats: totalSeats,
            available_seats: availableSeats,
            image_url: imageUrl,
          })
          .eq("id", initialData.id);

        if (error) throw new Error(error.message);

        toast({
          type: "success",
          title: "Event updated",
          message: `"${title}" has been updated successfully.`,
        });
      } else {
        const { error } = await supabase.from("events").insert({
          title: title.trim(),
          description: description.trim(),
          category,
          event_date: eventDate,
          start_time: startTime.trim(),
          venue: venue.trim(),
          total_seats: totalSeats,
          available_seats: availableSeats,
          image_url: imageUrl,
        });

        if (error) throw new Error(error.message);

        toast({
          type: "success",
          title: "Event created",
          message: `"${title}" has been published to campus feed.`,
        });
      }

      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save event.";
      setFormError(msg);
      toast({
        type: "error",
        title: "Save failed",
        message: msg,
      });
      setSubmitting(false);
    }
  };

  // Preview data helpers
  const dayBadge = formatDayBadge(eventDate);
  const fallback = `/fallbacks/${category.toLowerCase()}.jpg`;
  const previewImage = imageUrl || fallback;

  return (
    <div className="p-6 md:p-10 max-w-[1200px] w-full mx-auto flex flex-col gap-8">
      {/* Top Breadcrumb */}
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-secondary hover:text-primary transition-colors group mb-3"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to events</span>
        </Link>
        <h1 className="text-[32px] font-bold text-ink tracking-tight">
          {isEdit ? "Edit Campus Event" : "Create New Campus Event"}
        </h1>
        <p className="text-[14px] text-ink-secondary mt-1">
          {isEdit
            ? "Modify event parameters, capacity allocations, or artwork."
            : "Publish a new hackathon, workshop, or gathering to the campus portal."}
        </p>
      </div>

      {formError && (
        <div className="p-4 rounded-2xl bg-rose-50 text-rose-600 flex items-start gap-3 border border-rose-100 animate-in fade-in">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="flex-1 text-[13px] leading-snug">{formError}</div>
        </div>
      )}

      {/* 2-Column Split: Form (Left) & Live Preview (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form (7 cols) */}
        <form noValidate onSubmit={handleSubmit} className="lg:col-span-7 flex flex-col gap-6">
          <div className="bg-white rounded-card p-6 md:p-8 shadow-card flex flex-col gap-6">
            {/* Title */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[13px] font-semibold text-ink block">
                  Event Title
                </label>
                <span className="text-[11px] text-ink-secondary">
                  {title.length} / 90
                </span>
              </div>
              <input
                type="text"
                required
                maxLength={90}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. PulseBuild 2026: 36h Campus Hack"
                className="w-full h-[44px] px-4 rounded-[12px] bg-[#F8F7FC] text-[14px] text-ink placeholder:text-ink-secondary/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-ink block">
                Description
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail the agenda, prerequisites, guest speakers, and deliverables..."
                className="w-full p-4 rounded-[12px] bg-[#F8F7FC] text-[14px] text-ink placeholder:text-ink-secondary/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20 resize-none"
              />
            </div>

            {/* Photo Upload */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[13px] font-semibold text-ink block">
                  Event Photo
                </label>
                <span className="text-[11px] text-ink-secondary">
                  JPG, PNG, WebP (Max 2 MB)
                </span>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
                id="photo-upload-input"
              />

              <div className="rounded-[16px] border-2 border-dashed border-[#E4DFFF] bg-[#F8F7FC] p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-full sm:w-40 aspect-[16/10] rounded-[12px] overflow-hidden shrink-0 shadow-sm bg-[#EFEAFE]">
                  <Image
                    src={previewImage}
                    alt="Event preview"
                    fill
                    sizes="160px"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-col gap-2 flex-1 w-full">
                  <div>
                    <span className="text-[13px] font-semibold text-ink block">
                      {imageUrl ? "Custom Photo Attached" : "Category Default Fallback"}
                    </span>
                    <span className="text-[12px] text-ink-secondary block">
                      {imageUrl
                        ? "Hosted on Supabase event-images bucket"
                        : "Upload a vibrant photograph (max 2 MB)"}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 px-4 rounded-full bg-white text-ink text-[12px] font-semibold shadow-sm hover:bg-[#F0EBFF] hover:text-primary transition-all flex items-center gap-1.5 disabled:opacity-50"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{imageUrl ? "Replace Photo" : "Upload Photo"}</span>
                    </button>

                    {imageUrl && (
                      <button
                        type="button"
                        onClick={handleRemovePhoto}
                        className="h-9 px-3.5 rounded-full bg-rose-50 text-rose-600 text-[12px] font-semibold hover:bg-rose-100 transition-colors flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Category Selector */}
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-ink block">
                Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(["Hackathon", "Workshop", "Symposium", "Cultural"] as EventCategory[]).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`flex items-center justify-center gap-2 h-11 px-3 rounded-full text-[13px] font-semibold transition-all ${
                        category === cat
                          ? "bg-primary text-white shadow-pill"
                          : "bg-[#F8F7FC] text-ink-secondary hover:text-ink hover:bg-[#F0EBFF]"
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          cat === "Hackathon"
                            ? "bg-violet-400"
                            : cat === "Workshop"
                            ? "bg-emerald-400"
                            : cat === "Symposium"
                            ? "bg-amber-400"
                            : "bg-rose-400"
                        }`}
                      />
                      <span>{cat}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Date & Start Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-ink block">
                  Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full h-[44px] px-4 rounded-[12px] bg-[#F8F7FC] text-[14px] text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-semibold text-ink block">
                  Start Time
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    placeholder="e.g. 10:00 AM EST"
                    className="w-full h-[44px] px-4 rounded-[12px] bg-[#F8F7FC] text-[14px] text-ink placeholder:text-ink-secondary/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                  />
                </div>
              </div>
            </div>

            {/* Venue */}
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-ink block">
                Venue / Campus Location
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="e.g. Stata Center, Bldg 32-123"
                  className="w-full h-[44px] px-4 rounded-[12px] bg-[#F8F7FC] text-[14px] text-ink placeholder:text-ink-secondary/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                />
              </div>
            </div>

            {/* Total Seats Stepper */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[13px] font-semibold text-ink block">
                  Total Seats Capacity
                </label>
                {isEdit && (
                  <span className="text-[11px] text-ink-secondary">
                    Minimum allowed: {registeredCount} (registered attendees)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setTotalSeats((prev) => Math.max(isEdit ? registeredCount : 1, prev - 1))
                  }
                  disabled={isEdit && totalSeats <= registeredCount}
                  className="w-10 h-10 rounded-full bg-[#F8F7FC] text-ink hover:text-primary flex items-center justify-center font-bold text-lg hover:bg-[#F0EBFF] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <input
                  type="number"
                  required
                  min={isEdit ? registeredCount : 1}
                  value={totalSeats}
                  onChange={(e) =>
                    setTotalSeats(Math.max(0, parseInt(e.target.value, 10) || 0))
                  }
                  className="w-28 h-[44px] text-center font-bold text-[18px] rounded-[12px] bg-[#F8F7FC] text-ink focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all border border-transparent focus:border-primary/20"
                />
                <button
                  type="button"
                  onClick={() => setTotalSeats((prev) => prev + 1)}
                  className="w-10 h-10 rounded-full bg-[#F8F7FC] text-ink hover:text-primary flex items-center justify-center font-bold text-lg hover:bg-[#F0EBFF] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#F0EBFF]">
              <Link href="/admin">
                <Button variant="ghost" type="button" disabled={submitting}>
                  Cancel
                </Button>
              </Link>
              <Button
                variant="primary"
                type="submit"
                isLoading={submitting}
                className="h-[46px] px-8"
              >
                <Rocket className="w-4 h-4 mr-2" />
                <span>{isEdit ? "Save Changes" : "Publish Event"}</span>
              </Button>
            </div>
          </div>
        </form>

        {/* Right Column: Live Student Preview (5 cols) */}
        <div className="lg:col-span-5 sticky top-24 flex flex-col gap-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-[12px] font-bold text-ink-secondary uppercase tracking-wider">
              Live Student Preview
            </span>
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-emerald-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Syncing in real-time
            </span>
          </div>

          {/* Event Card Preview */}
          <div className="bg-white rounded-[20px] shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300">
            {/* Header Photo with Date Badge */}
            <div className="relative aspect-[16/10] w-full bg-[#EFEAFE] overflow-hidden">
              <Image
                src={previewImage}
                alt="Preview"
                fill
                sizes="(max-width: 600px) 100vw, 400px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />

              <div className="absolute inset-x-0 top-0 p-4 flex items-start justify-between">
                <div className="bg-white rounded-xl shadow-sm px-3.5 py-1 text-center min-w-[50px]">
                  <span className="block font-bold text-[18px] text-ink leading-tight">
                    {dayBadge.day}
                  </span>
                  <span className="block text-[10px] uppercase font-bold tracking-wider text-ink-secondary">
                    {dayBadge.month}
                  </span>
                </div>
                <Badge category={category} />
              </div>

              <div className="absolute bottom-3 left-4 right-4">
                <span className="text-white/90 text-[12px] font-medium truncate block">
                  {venue || "Campus Location"}
                </span>
              </div>
            </div>

            {/* Accent colored line */}
            <div
              className={`h-1 w-full ${
                category === "Hackathon"
                  ? "bg-[#6C3CF0]"
                  : category === "Workshop"
                  ? "bg-[#10B981]"
                  : category === "Symposium"
                  ? "bg-[#F59E0B]"
                  : "bg-[#F43F5E]"
              }`}
            />

            {/* Body */}
            <div className="p-6 flex flex-col gap-4">
              <div>
                <h3 className="font-bold text-[18px] text-ink leading-snug line-clamp-1">
                  {title || "Event Title"}
                </h3>
                <p className="text-[13px] text-ink-secondary mt-1.5 line-clamp-2 leading-relaxed">
                  {description || "Event description will appear here..."}
                </p>
              </div>

              <div className="space-y-2 text-[13px] text-ink-secondary">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    {formatEventDateDisplay(eventDate, startTime) ||
                      "Date and time"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{venue || "Venue location"}</span>
                </div>
              </div>

              {/* Progress bar preview */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-ink-secondary">Capacity</span>
                  <span className="font-semibold text-primary">
                    {totalSeats} seats open
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-[#F0EBFF] overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full"
                    style={{ width: "10%" }}
                  />
                </div>
              </div>

              <Button
                variant="primary"
                disabled
                className="w-full h-[44px] mt-2 opacity-80"
              >
                Register
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
