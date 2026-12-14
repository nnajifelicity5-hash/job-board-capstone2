import {
  cn,
  getApplicationStatusBadgeClass,
  getEmploymentTypeBadgeClass,
} from "@/lib/utils";

export function ApplicationStatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        getApplicationStatusBadgeClass(status)
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function EmploymentTypeBadge({ type }: { type: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        getEmploymentTypeBadgeClass(type)
      )}
    >
      {type}
    </span>
  );
}

export function JobStatusBadge({ status }: { status: string }) {
  const isOpen = status === "Open";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-semibold",
        isOpen
          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
          : "bg-slate-100 text-slate-600 border-slate-200"
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 rounded-full",
          isOpen ? "bg-emerald-600" : "bg-slate-400"
        )}
      />
      {status}
    </span>
  );
}
