import { cn } from "@/lib/utils";

const GRADIENTS = [
  "from-blue-600 to-indigo-700",
  "from-indigo-600 to-violet-700",
  "from-emerald-600 to-teal-700",
  "from-slate-700 to-slate-900",
  "from-sky-600 to-blue-700",
];

export function CompanyLogoBadge({
  companyName,
  size = "md",
}: {
  companyName: string;
  size?: "sm" | "md" | "lg";
}) {
  const initials = companyName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  const colorIdx =
    companyName.split("").reduce((sum, ch) => sum + ch.charCodeAt(0), 0) %
    GRADIENTS.length;

  const sizeClass =
    size === "sm"
      ? "h-9 w-9 text-xs rounded-lg"
      : size === "lg"
      ? "h-14 w-14 text-lg rounded-2xl"
      : "h-11 w-11 text-sm rounded-xl";

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center bg-gradient-to-br font-heading font-bold text-white shadow-sm",
        GRADIENTS[colorIdx],
        sizeClass
      )}
    >
      {initials || "CO"}
    </div>
  );
}
