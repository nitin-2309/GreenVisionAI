
import { useState } from "react";
import { MoreHorizontal, MapPin, Pencil, Trash2 } from "lucide-react";
import Badge from "./Badge";

export default function ReportCard({
  report,
  onClick,
  onEdit,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const tone =
    report.status === "Resolved"
      ? "green"
      : report.status === "Pending Review"
        ? "amber"
        : "blue";

  return (
    <div
      onClick={onClick}
      className="group flex w-full gap-4 rounded-2xl border border-slate-100 bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md cursor-pointer"
    >
      <img
        src={report.imageUrl}
        alt={report.aiAnalysis?.wasteType || "Waste report"}
        className="h-24 w-24 shrink-0 rounded-xl object-cover"
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">

          <div>
            <p className="truncate font-bold text-slate-800">
              {report.aiAnalysis?.wasteType || "Environmental Report"}
            </p>

            <p className="mt-1 text-xs font-medium text-emerald-600">
              {report.aiAnalysis?.severity || "Unknown"} Severity
            </p>
          </div>

          {/* Action Menu */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen(!menuOpen);
              }}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
            >
              <MoreHorizontal size={20} />
            </button>

            {menuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute right-0 top-8 z-20 w-36 rounded-xl border border-slate-100 bg-white p-1 shadow-lg"
              >
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onEdit?.(report);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onDelete?.(report);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>

        <p className="mt-3 flex items-center gap-1 truncate text-xs text-slate-500">
          <MapPin size={13} />
          {report.location?.address?.split(",").slice(0, 2).join(",") || ""}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Badge tone={tone}>
            {report.status || "Unknown"}
          </Badge>

          <span className="text-[11px] text-slate-400">
            {report.createdAt
              ? new Date(report.createdAt).toLocaleDateString()
              : ""}
          </span>
        </div>
      </div>
    </div>
  );
}
