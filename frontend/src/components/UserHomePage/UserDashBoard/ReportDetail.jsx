import { useState } from "react";
import axios from "axios";
import {
    MapPin,
    CalendarDays,
    ShieldCheck,
    Sparkles,
    ArrowLeft,
    Pencil,
    Trash2,
    Camera,
    Upload,
    X,
} from "lucide-react";

import Badge from "./Badge";
import Timeline from "./Timeline";
import CleanupPanel from "./CleanupPanel";
import CameraCaptureModal from "../../common/CameraCaptureModal";
import {getSeverityConfig} from "../../.././utils/severity";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function ReportDetail({setView, report, user, onReportUpdated, onReportDeleted}) {
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [cameraOpen, setCameraOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [actionError, setActionError] = useState("");
    const [editForm, setEditForm] = useState({});
    const [newImageFile, setNewImageFile] = useState(null);
    const [newImagePreview, setNewImagePreview] = useState("");
    if (!report) {
        return (
            <div className="p-8">
                <p className="text-slate-500">No report selected.</p>
                <button
                    type="button"
                    onClick={() => setView("reports")}
                    className="mt-3 font-semibold text-emerald-600"
                >
                    Back to My Reports
                </button>
            </div>
        );
    }

    const latitude = report.location?.latitude;
    const longitude = report.location?.longitude;

    const hasCoordinates = latitude !== null && latitude !== undefined && longitude !== null && longitude !== undefined;

    const locationText =
        report.location?.address || (hasCoordinates ? `${latitude}, ${longitude}` : "Location not available");

    const submittedDate = report.createdAt ? new Date(report.createdAt) : null;

    const formattedDate =
        submittedDate && !Number.isNaN(submittedDate.getTime())
            ? submittedDate.toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
              })
            : "Unknown date";

    const confidence = report.aiAnalysis?.confidence;
    const confidenceText = confidence !== null && confidence !== undefined ? `${confidence}%` : "N/A";

    const status = report.status || "Unknown";
    const severity = getSeverityConfig(report.aiAnalysis?.severity);
    const ownerId = report.userId?._id || report.userId;
    const currentUserId = user?._id || user?.id;
    const isOwner = !currentUserId || !ownerId || String(ownerId) === String(currentUserId);
    const canModify = isOwner && status === "Pending Review";

    const openEditModal = () => {
        setActionError("");
        setNewImageFile(null);
        setNewImagePreview("");
        setEditForm({
            description: report.description || "",
            address: report.location?.address || "",
            city: report.location?.city || "",
            latitude: report.location?.latitude ?? "",
            longitude: report.location?.longitude ?? "",
            priority: report.priority || "Medium",
            wasteType: report.aiAnalysis?.wasteType || "",
            severity: report.aiAnalysis?.severity || "Medium",
        });
        setEditOpen(true);
    };

    const handleSelectImage = (file) => {
        if (!file) return;
        setNewImageFile(file);
        setNewImagePreview(URL.createObjectURL(file));
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setActionError("");
        try {
            const token = localStorage.getItem("token");
            const payload = new FormData();
            payload.append("description", editForm.description);
            payload.append("address", editForm.address);
            payload.append("city", editForm.city);
            if (editForm.latitude !== "") payload.append("latitude", editForm.latitude);
            if (editForm.longitude !== "") payload.append("longitude", editForm.longitude);
            payload.append("priority", editForm.priority);
            payload.append("wasteType", editForm.wasteType);
            payload.append("severity", editForm.severity);
            if (newImageFile) {
                payload.append("image", newImageFile);
            }

            const res = await axios.patch(`${API_BASE}/reports/update-report/${report._id}`, payload, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });

            if (res.data?.success && res.data?.report) {
                onReportUpdated?.(res.data.report);
            }
            setEditOpen(false);
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to update report.");
        } finally {
            setSaving(false);
        }
    };

    const handleConfirmDelete = async () => {
        setDeleting(true);
        setActionError("");
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${API_BASE}/reports/delete-report/${report._id}`, {
                headers: {Authorization: `Bearer ${token}`},
            });
            setDeleteOpen(false);
            onReportDeleted?.(report._id);
            setView("reports");
        } catch (err) {
            setActionError(err.response?.data?.message || "Failed to delete report.");
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50/70 p-5 md:p-8">
            {/* Back Button */}
            <button
                onClick={() => setView("reports")}
                className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-600"
            >
                <ArrowLeft size={17} />
                Back to My Reports
            </button>

            {/* Report Header */}
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-600">
                        Report #{report._id || "N/A"}
                    </p>

                    <h2 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">
                        {report.aiAnalysis?.wasteType || "Environmental Report"}
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">Submitted on {formattedDate}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="blue">{status}</Badge>

                    <span
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${severity.badge}`}
                    >
                        <span className={`h-2 w-2 rounded-full ${severity.dot}`} />
                        {severity.label} Severity
                    </span>

                    {canModify && (
                        <>
                            <button
                                type="button"
                                onClick={openEditModal}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-xs transition hover:border-emerald-300 hover:text-emerald-700"
                            >
                                <Pencil size={14} />
                                Edit
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setActionError("");
                                    setDeleteOpen(true);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100"
                            >
                                <Trash2 size={14} />
                                Delete
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
                {/* Left Section */}
                <div className="space-y-6">
                    {/* Report Information */}
                    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md">
                        <div className="relative">
                            <img
                                src={report.imageUrl || "/default-report.png"}
                                alt={report.title || "Environmental report"}
                                className="h-64 w-full object-cover md:h-96"
                            />

                            <div className="absolute bottom-4 left-4 rounded-xl bg-black/60 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm">
                                <Sparkles size={13} className="mr-1 inline" />
                                Report Image
                            </div>
                        </div>

                        <div className="grid gap-6 p-6 md:grid-cols-2">
                            {/* Description */}
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Description</p>

                                <p className="mt-3 text-sm leading-7 text-slate-600">
                                    {report.description || "No description provided."}
                                </p>
                            </div>

                            {/* Location Details */}
                            <div className="space-y-5">
                                <div className="flex items-start gap-3">
                                    <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                                        <MapPin size={18} />
                                    </span>

                                    <div>
                                        <p className="text-xs font-semibold text-slate-400">Location</p>
                                        <p className="mt-1 text-sm font-medium text-slate-700">{locationText}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <span className="rounded-xl bg-blue-50 p-2 text-blue-600">
                                        <CalendarDays size={18} />
                                    </span>

                                    <div>
                                        <p className="text-xs font-semibold text-slate-400">Submission Date</p>
                                        <p className="mt-1 text-sm font-medium text-slate-700">{formattedDate}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3">
                                    <span className="rounded-xl bg-purple-50 p-2 text-purple-600">
                                        <ShieldCheck size={18} />
                                    </span>

                                    <div>
                                        <p className="text-xs font-semibold text-slate-400">Coordinates</p>
                                        <p className="mt-1 text-sm font-medium text-slate-700">
                                            {hasCoordinates ? `${latitude}°, ${longitude}°` : "Coordinates unavailable"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* AI Environmental Analysis */}
                    <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition hover:shadow-md">
                        <div className="flex items-center gap-3">
                            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-100">
                                <Sparkles size={20} />
                            </span>

                            <div>
                                <h3 className="font-bold text-slate-900">AI Environmental Analysis</h3>
                                <p className="text-xs text-slate-500">Analysis completed automatically</p>
                            </div>
                        </div>

                        {/* AI Metrics */}
                        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4">
                            <div className="rounded-2xl bg-slate-50 p-4 transition hover:bg-emerald-50">
                                <p className="text-xs font-semibold text-slate-500">Waste Type</p>
                                <p className="mt-2 text-sm font-bold text-slate-800">
                                    {report.aiAnalysis?.wasteType || "N/A"}
                                </p>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-4 transition hover:bg-blue-50">
                                <p className="text-xs font-semibold text-slate-500">Confidence</p>
                                <p className="mt-2 text-sm font-bold text-slate-800">{confidenceText}</p>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-4 transition hover:bg-amber-50">
                                <p className="text-xs font-semibold text-slate-500">AI Severity</p>
                                <div className="mt-2 flex items-center gap-2">
                                    <span className={`h-2.5 w-2.5 rounded-full ${severity.dot}`} />
                                    <span className={`text-sm font-bold ${severity.text}`}>{severity.label}</span>
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-4 transition hover:bg-purple-50">
                                <p className="text-xs font-semibold text-slate-500">Estimated Waste</p>
                                <p className="mt-2 text-sm font-bold text-slate-800">
                                    {report.aiAnalysis?.estimatedWasteKg ?? "N/A"}
                                    {report.aiAnalysis?.estimatedWasteKg != null ? " kg" : ""}
                                </p>
                            </div>
                        </div>

                        {/* AI Summary */}
                        <div className="mt-6 rounded-2xl bg-emerald-50/70 p-5">
                            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
                                AI Summary
                            </p>

                            <p className="text-sm leading-7 text-slate-600">
                                {report.aiAnalysis?.summary || "No AI summary available for this report."}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Right Sidebar */}
                <div className="space-y-6">
                    <Timeline report={report} />
                    <CleanupPanel report={report} />
                </div>
            </div>

            {/* Edit Report Modal */}
            {editOpen && (
                <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-xs">
                    <form
                        onSubmit={handleSaveEdit}
                        className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Edit Pending Report</h3>
                                <p className="text-xs text-slate-500">
                                    Submitted on {formattedDate} (submission date cannot be changed)
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditOpen(false)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {actionError && (
                            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                                {actionError}
                            </div>
                        )}

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">Waste Type</label>
                            <input
                                type="text"
                                value={editForm.wasteType}
                                onChange={(e) => setEditForm({...editForm, wasteType: e.target.value})}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">Severity</label>
                                <select
                                    value={editForm.severity}
                                    onChange={(e) => setEditForm({...editForm, severity: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">Priority</label>
                                <select
                                    value={editForm.priority}
                                    onChange={(e) => setEditForm({...editForm, priority: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                >
                                    <option value="Low">Low</option>
                                    <option value="Medium">Medium</option>
                                    <option value="High">High</option>
                                    <option value="Critical">Critical</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">Description</label>
                            <textarea
                                rows={3}
                                value={editForm.description}
                                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">Address</label>
                                <input
                                    type="text"
                                    value={editForm.address}
                                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">City</label>
                                <input
                                    type="text"
                                    value={editForm.city}
                                    onChange={(e) => setEditForm({...editForm, city: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">Latitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={editForm.latitude}
                                    onChange={(e) => setEditForm({...editForm, latitude: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="mb-1.5 block text-xs font-bold text-slate-700">Longitude</label>
                                <input
                                    type="number"
                                    step="any"
                                    value={editForm.longitude}
                                    onChange={(e) => setEditForm({...editForm, longitude: e.target.value})}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1.5 block text-xs font-bold text-slate-700">
                                Replace Image (Optional)
                            </label>
                            {newImagePreview && (
                                <img
                                    src={newImagePreview}
                                    alt="New report preview"
                                    className="mb-2 h-36 w-full rounded-xl object-cover"
                                />
                            )}
                            <div className="flex flex-wrap gap-2">
                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-emerald-400">
                                    <Upload size={14} className="text-emerald-600" />
                                    Choose from Gallery
                                    <input
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={(e) => handleSelectImage(e.target.files?.[0])}
                                    />
                                </label>
                                <button
                                    type="button"
                                    onClick={() => setCameraOpen(true)}
                                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
                                >
                                    <Camera size={14} />
                                    Capture Photo
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setEditOpen(false)}
                                disabled={saving}
                                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-100 hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteOpen && (
                <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/40 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-start justify-between">
                            <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                <Trash2 size={20} />
                            </div>
                            <button
                                type="button"
                                onClick={() => setDeleteOpen(false)}
                                className="text-slate-400 hover:text-slate-600"
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <h3 className="mt-4 text-lg font-bold text-slate-900">Delete this report?</h3>
                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            This will permanently remove the pending report from GreenVision AI. This action cannot be
                            undone.
                        </p>
                        {actionError && (
                            <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                                {actionError}
                            </p>
                        )}
                        <div className="mt-6 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setDeleteOpen(false)}
                                disabled={deleting}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDelete}
                                disabled={deleting}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50"
                            >
                                {deleting ? "Deleting..." : "Delete Report"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <CameraCaptureModal
                isOpen={cameraOpen}
                onClose={() => setCameraOpen(false)}
                onCapture={handleSelectImage}
            />
        </div>
    );
}
