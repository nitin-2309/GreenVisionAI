
import { useEffect, useState } from "react";
import { X, ImagePlus, Pencil } from "lucide-react";

export default function EditReportModal({
    report,
    onClose,
    onSave,
    loading,
    error,
}) {
    const [description, setDescription] = useState("");
    const [latitude, setLatitude] = useState("");
    const [longitude, setLongitude] = useState("");
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    // Load existing report details
    useEffect(() => {
        if (report) {
            setDescription(report.description || "");
            setLatitude(report.location?.latitude ?? "");
            setLongitude(report.location?.longitude ?? "");
            setPreview(report.imageUrl || "");
            setImage(null);
        }
    }, [report]);

    // Handle image selection
    const handleImageChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    // Submit updated report
    const handleSubmit = (e) => {
        e.preventDefault();

        if (!description.trim()) {
            return;
        }

        const formData = new FormData();

        formData.append("description", description.trim());
        formData.append("latitude", latitude);
        formData.append("longitude", longitude);

        if (image) {
            formData.append("image", image);
        }

        onSave(report._id, formData);
    };

    if (!report) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">

            <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 p-5">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                            <Pencil size={20} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-800">
                                Edit Report
                            </h2>

                            <p className="text-xs text-slate-500">
                                Update your environmental report
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5 p-5">

                    {/* Description */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Report Description
                        </label>

                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            required
                            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            placeholder="Describe the environmental issue..."
                        />
                    </div>

                    {/* Image Preview */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Report Image
                        </label>

                        {preview && (
                            <img
                                src={preview}
                                alt="Report preview"
                                className="mb-3 h-48 w-full rounded-xl object-cover"
                            />
                        )}

                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 p-4 text-sm font-medium text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50">
                            <ImagePlus size={18} />
                            {image ? "Change Selected Image" : "Upload New Image"}

                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="hidden"
                            />
                        </label>
                    </div>

                    {/* Latitude */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Latitude
                        </label>

                        <input
                            type="number"
                            step="any"
                            value={latitude}
                            onChange={(e) => setLatitude(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                        />
                    </div>

                    {/* Longitude */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Longitude
                        </label>

                        <input
                            type="number"
                            step="any"
                            value={longitude}
                            onChange={(e) => setLongitude(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {/* Actions */}
                    <div className="flex gap-3 border-t border-slate-100 pt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={loading}
                            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading || !description.trim()}
                            className="flex-1 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}
