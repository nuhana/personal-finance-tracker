import { cn } from "@/lib/utils";

export default function KPI({
  label,
  value,
  valueClassName,
}: {
  label: string;
  value: string | number;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="text-sm text-slate-500">{label}</div>
      <div
        className={cn(
          "mt-1 truncate font-mono text-2xl font-semibold",
          valueClassName
        )}
      >
        {value}
      </div>
    </div>
  );
}
