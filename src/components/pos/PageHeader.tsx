import React from "react";

export default function PageHeader({
  title,
  subtitle,
  icon,
  action,
}: {
  title: string;
  subtitle: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl border border-neutral-200 bg-white shadow-sm flex items-center justify-center shrink-0">
          {icon || (
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="text-[#263f60]"
            >
              <path
                d="M3 7.5A1.5 1.5 0 0 1 4.5 6h6l2 2h7A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-11Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </div>

        <div>
          <h1 className="text-2xl font-bold text-[#182235]">{title}</h1>
          <p className="text-sm text-neutral-500">{subtitle}</p>
        </div>
      </div>

      {action && <div>{action}</div>}
    </div>
  );
}
