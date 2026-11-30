"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
}

interface ToastContextType {
  toast: (options: { type?: ToastType; title: string; message?: string }) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({
      type = "success",
      title,
      message,
    }: {
      type?: ToastType;
      title: string;
      message?: string;
    }) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, type, title, message }]);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={() => removeToast(item.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: () => void;
}) {
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />,
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />,
    info: <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />,
  };

  return (
    <div className="pointer-events-auto relative overflow-hidden bg-white rounded-2xl shadow-[0_12px_36px_rgba(20,17,43,0.12)] p-4 flex items-start gap-3 border-l-4 border-l-primary animate-in slide-in-from-top-4 duration-300">
      {icons[item.type]}
      <div className="flex-1 min-w-0 pr-2">
        <h4 className="text-[14px] font-semibold text-ink leading-tight">
          {item.title}
        </h4>
        {item.message && (
          <p className="text-[13px] text-ink-secondary mt-0.5 leading-snug">
            {item.message}
          </p>
        )}
      </div>
      <button
        onClick={onDismiss}
        className="text-ink-secondary hover:text-ink transition-colors p-1"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Shrinking progress timer bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#F0EBFF] overflow-hidden">
        <div className="h-full bg-primary animate-toast-shrink" />
      </div>
    </div>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}
