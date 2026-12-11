
import { useState } from "react";
import axios from "axios";

import {
  AlertTriangle,
  Check,
  ClipboardCheck,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";

import Badge from "./Badge";
import statusTone from "./statusTone";
import { getSeverityConfig } from "../../utils/severity";

export default function ReportModal({
  report,
  onClose,
  onTask,
  onAction,
  onApprove,
  onReject,
  formatDate,
}) {
  const severity = getSeverityConfig(
    report?.aiAnalysis?.severity
  );

  if (!report) return null;

  const aiAnalysis = report.aiAnalysis || {};
  const location = report.location || {};

  const details = [
    ["Report ID", report._id || "N/A"],
    ["User ID", report.userId || "N/A"],
    ["Created", formatDate?.(report.createdAt) || "N/A"],
    ["Deadline", formatDate?.(report.deadline) || "N/A"],
    ["Latitude", location.latitude ?? "N/A"],
    ["Longitude", location.longitude ?? "N/A"],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/35 p-0 backdrop-blur-sm sm:items-center sm:p-5">
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">

        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-5 py-4 backdrop-blur sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">
              Report details
            </p>

            <h3 className="mt-1 text-lg font-bold">
              #{report._id}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main Content */}
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.95fr_1.05fr]">

          {/* Left Section */}
          <div>
            <img
              src={report.imageUrl}
              alt="Reported environmental issue"
              className="aspect-4/3 w-full rounded-2xl object-cover"
            />

            {/* Status and Severity */}
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone={statusTone(report.status)}>
                {report.status}
              </Badge>

              <span
                className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${severity.badge}`}
              >
                {severity.label} Severity
              </span>
            </div>

            {/* Description */}
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {report.description || "No description provided."}
            </p>

            {/* Report Information */}
            <div className="mt-5 grid grid-cols-2 gap-3">
              {details.map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-slate-50 p-3"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                    {label}
                  </p>

                  <p className="mt-1 break-all text-xs font-semibold text-slate-700">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Location */}
            {location.latitude != null &&
              location.longitude != null && (
                <a
                  href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-900"
                >
                  <MapPin size={16} />
                  View location on Google Maps
                </a>
              )}
          </div>

          {/* Right Section */}
          <div>
            {/* AI Analysis */}
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">

              <div className="flex flex-wrap items-center gap-2 text-emerald-800">
                <div className="flex size-8 items-center justify-center rounded-lg bg-white">
                  <Sparkles size={16} />
                </div>

                <p className="text-sm font-bold">
                  AI analysis
                </p>

                <Badge tone="emerald">
                  Vision verified
                </Badge>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">

                {/* Waste Type */}
                <div>
                  <p className="text-[10px] font-semibold uppercase text-emerald-800/55">
                    Waste type
                  </p>

                  <p className="text-sm font-bold text-emerald-950">
                    {aiAnalysis.wasteType || "Not detected"}
                  </p>
                </div>

                {/* Confidence */}
                <div>
                  <p className="text-[10px] font-semibold uppercase text-emerald-800/55">
                    Confidence
                  </p>

                  <p className="mt-1 text-sm font-bold text-emerald-950">
                    {aiAnalysis.confidence ?? "N/A"}
                  </p>
                </div>

                {/* Severity */}
                <div>
                  <p className="text-[10px] font-semibold uppercase text-emerald-800/55">
                    Severity
                  </p>

                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${severity.dot}`}
                    />

                    <p
                      className={`text-sm font-bold ${severity.text}`}
                    >
                      {severity.label}
                    </p>
                  </div>
                </div>

                {/* Estimated Waste */}
                <div>
                  <p className="text-[10px] font-semibold uppercase text-emerald-800/55">
                    Est. waste
                  </p>

                  <p className="mt-1 text-sm font-bold text-emerald-950">
                    {aiAnalysis.estimatedWaste ??
                      aiAnalysis.wasteType ??
                      "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-5 rounded-2xl border border-slate-200 p-5">
              <h4 className="text-sm font-bold text-slate-800">
                Report actions
              </h4>

              <div className="mt-4 flex flex-wrap gap-3">

                {onApprove && (
                  <button
                    onClick={() => onApprove(report)}
                    className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check size={16} />
                    Approve
                  </button>
                )}

                {onReject && (
                  <button
                    onClick={() => onReject(report)}
                    className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    <X size={16} />
                    Reject
                  </button>
                )}

                {onTask && (
                  <button
                    onClick={() => onTask(report)}
                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                  >
                    <ClipboardCheck size={16} />
                    Assign Task
                  </button>
                )}

                {onAction && (
                  <button
                    onClick={() => onAction(report)}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <AlertTriangle size={16} />
                    Take Action
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
