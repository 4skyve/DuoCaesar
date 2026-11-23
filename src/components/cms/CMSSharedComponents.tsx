"use client";

import React from "react";

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  badge,
  badgeType = "info",
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: string;
  badgeType?: "success" | "warning" | "danger" | "info" | "neutral";
}) {
  const badgeClasses = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
    neutral: "bg-neutral-100 text-neutral-600 border-neutral-200",
  }[badgeType];

  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">{title}</span>
          <div className="text-2xl font-bold text-[#182235] mt-1">{value}</div>
        </div>
        {icon && (
          <div className="w-10 h-10 rounded-lg bg-neutral-50 border border-neutral-200/60 flex items-center justify-center text-[#263f60] shrink-0">
            {icon}
          </div>
        )}
      </div>
      {(subtitle || badge) && (
        <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-neutral-100 text-xs">
          {subtitle && <span className="text-neutral-400">{subtitle}</span>}
          {badge && (
            <span className={`px-2 py-0.5 rounded-full border text-[11px] font-semibold ${badgeClasses}`}>
              {badge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ContentCard({
  title,
  subtitle,
  children,
  action,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`bg-white border border-neutral-200 rounded-xl shadow-sm overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="px-5 py-4 border-b border-neutral-100 flex items-center justify-between gap-4">
          <div>
            {title && <h3 className="font-bold text-[#182235] text-base">{title}</h3>}
            {subtitle && <p className="text-xs text-neutral-500 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function StatusBadge({
  status,
}: {
  status: "Published" | "Draft" | "Belum diisi" | "Perlu diperbarui";
}) {
  const styles = {
    Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Draft: "bg-neutral-100 text-neutral-700 border-neutral-200",
    "Belum diisi": "bg-rose-50 text-rose-700 border-rose-200",
    "Perlu diperbarui": "bg-amber-50 text-amber-700 border-amber-200",
  }[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles}`}>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          status === "Published"
            ? "bg-emerald-500"
            : status === "Perlu diperbarui"
            ? "bg-amber-500"
            : status === "Belum diisi"
            ? "bg-rose-500"
            : "bg-neutral-400"
        }`}
      />
      {status}
    </span>
  );
}

export function ConfirmationModal({
  isOpen,
  title,
  message,
  confirmLabel = "Hapus",
  cancelLabel = "Batal",
  isDanger = false,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  isDanger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white rounded-xl border border-neutral-200 shadow-xl max-w-md w-full p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
              isDanger ? "bg-rose-50 text-rose-600" : "bg-neutral-100 text-neutral-600"
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 9v4m0 4h.01M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <h4 className="text-base font-bold text-[#182235]">{title}</h4>
            <p className="text-sm text-neutral-500 mt-1">{message}</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-lg transition"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition ${
              isDanger ? "bg-rose-600 hover:bg-rose-700" : "bg-[#1F416B] hover:bg-[#183456]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ToastNotification({
  message,
  type = "success",
  onClose,
}: {
  message: string;
  type?: "success" | "info" | "warning";
  onClose: () => void;
}) {
  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#182235] text-white rounded-xl shadow-lg border border-neutral-700 text-sm animate-in slide-in-from-bottom-3 duration-200">
      <div className="w-2 h-2 rounded-full bg-emerald-400" />
      <span>{message}</span>
      <button onClick={onClose} className="text-neutral-400 hover:text-white ml-2">
        ✕
      </button>
    </div>
  );
}
