"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { CheckCircle2, XCircle, Info, Loader2 } from "lucide-react";

type ToastType = "success" | "error" | "info" | "loading";

type ToastItem = {
  id: number;
  type: ToastType;
  message: string;
};

type ToastContextValue = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  loading: (message: string) => number;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef<Record<number, number>>({});

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    (type: ToastType, message: string) => {
      counter += 1;
      const id = counter;
      setToasts((prev) => [...prev.slice(-4), { id, type, message }]);
      
      if (type !== "loading") {
        timers.current[id] = window.setTimeout(() => dismiss(id), 4000);
      }
      return id;
    },
    [dismiss]
  );

  useEffect(() => {
    const t = timers.current;
    return () => {
      Object.values(t).forEach((timer) => clearTimeout(timer));
    };
  }, []);

  const value: ToastContextValue = {
    success: useCallback((m) => push("success", m), [push]),
    error: useCallback((m) => push("error", m), [push]),
    info: useCallback((m) => push("info", m), [push]),
    loading: useCallback((m) => push("loading", m), [push]),
    dismiss,
  };

  const iconFor = (type: ToastType) => {
    switch (type) {
      case "success": return <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />;
      case "error": return <XCircle className="h-6 w-6 text-rose-500 shrink-0" />;
      case "loading": return <Loader2 className="h-6 w-6 text-primary-600 animate-spin shrink-0" />;
      default: return <Info className="h-6 w-6 text-sky-500 shrink-0" />;
    }
  };

  const borderFor = (type: ToastType) => {
    switch (type) {
      case "success": return "border-l-emerald-500";
      case "error": return "border-l-rose-500";
      case "loading": return "border-l-primary-500";
      default: return "border-l-sky-500";
    }
  };

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fixed inset-x-0 bottom-4 z-[200] flex flex-col items-center gap-3 px-4 pointer-events-none sm:inset-x-auto sm:right-5 sm:bottom-5 sm:items-end sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-[380px] items-start gap-3.5 bg-white border border-neutral-200 border-l-4 ${borderFor(
              toast.type
            )} rounded-xl shadow-xl px-4 py-3.5 animate-in slide-in-from-bottom-3 fade-in duration-200 sm:slide-in-from-right-3`}
          >
            <div className="mt-0.5 shrink-0">{iconFor(toast.type)}</div>
            <div className="min-w-0 flex-1 pr-1">
              <p className="text-sm font-bold text-primary-900 leading-5">
                {toast.type === "success"
                  ? "Berhasil"
                  : toast.type === "error"
                    ? "Gagal"
                    : toast.type === "loading"
                      ? "Memproses..."
                      : "Informasi"}
              </p>
              <p className="mt-0.5 break-words text-sm leading-5 text-neutral-600">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="shrink-0 rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
            >
              <span aria-hidden="true">✕</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast harus dipakai di dalam ToastProvider");
  }
  return ctx;
}
