import {useEffect, useState} from "react";
import {MapPin, Mail, Phone, Save, RefreshCw} from "lucide-react";
import axios from "axios";
import BackButton from "../common/BackButton";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5001";

export default function Profile({profile, setProfile, notify, chooseNav, onBack, reportsCount = 0, tasksCount = 0}) {
    const [stats, setStats] = useState(null);
    const [statsLoading, setStatsLoading] = useState(true);
    const [statsError, setStatsError] = useState("");

    const [draft, setDraft] = useState({
        name: profile?.name || "",
        city: profile?.location?.city || "",
        email: profile?.email || "",
        phone: profile?.phone || "",
    });

    useEffect(() => {
        if (!profile) return;
        setDraft({
            name: profile.name || "",
            city: profile.location?.city || "",
            email: profile.email || "",
            phone: profile.phone || "",
        });
    }, [profile]);

    const fetchOfficerStats = async () => {
        const token = localStorage.getItem("token");
        if (!token) {
            setStatsError("Authentication token missing.");
            setStatsLoading(false);
            return;
        }

        try {
            setStatsError("");
            const response = await axios.get(`${API_BASE}/volunteer/govt-officer-stats`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (!response.data?.success || !response.data?.stats) {
                throw new Error(response.data?.message || "Invalid statistics response.");
            }

            setStats(response.data.stats);
        } catch (error) {
            console.error("Failed to fetch government statistics:", error.response?.data || error.message);
            setStatsError(error.response?.data?.message || "Unable to load profile statistics.");
        } finally {
            setStatsLoading(false);
        }
    };

    useEffect(() => {
        setStatsLoading(true);
        fetchOfficerStats();

        const interval = setInterval(fetchOfficerStats, 30000);
        return () => clearInterval(interval);
    }, [reportsCount, tasksCount]);

    const saveNewProfile = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.patch(
                `${API_BASE}/update-user`,
                {
                    name: draft.name,
                    city: draft.city,
                    email: draft.email,
                    phone: draft.phone,
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            const updatedUser = response.data.user;
            setDraft({
                name: updatedUser.name || "",
                city: updatedUser.location?.city || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || "",
            });
            setProfile(updatedUser);
            notify("Profile Updated Successfully");
        } catch (error) {
            console.log(error);
        }
    };
    return (
        <>
            <div className="mb-4">
                <BackButton onClick={onBack || (() => chooseNav?.("dashboard"))} to="/government-page" />
            </div>
            <div className="mb-6">
                <p className="text-sm font-semibold text-green-600">Account center</p>
                <h1 className="mt-1 text-3xl font-bold text-slate-900">My profile</h1>
            </div>
            <div className="grid gap-6 lg:grid-cols-[.7fr_1.3fr]">
                <div className="rounded-2xl border border-border bg-card p-6">
                    <div className="flex size-20 items-center justify-center rounded-3xl bg-primary text-2xl font-bold text-primary-foreground">
                        {profile?.name?.charAt(0).toUpperCase() || "GO"}
                    </div>
                    <h2 className="mt-5 text-2xl font-bold">{draft.name || "Government Officer"}</h2>

                    <div className="mt-6 flex flex-col gap-3 text-sm">
                        <p>
                            <MapPin className="mr-2 inline text-primary" size={16} />
                            {draft.city || "Not set"}
                        </p>
                        <p>
                            <Mail className="mr-2 inline text-primary" size={16} />
                            {draft.email || "Not set"}
                        </p>
                        <p>
                            <Phone className="mr-2 inline text-primary" size={16} />
                            {draft.phone || "Not set"}
                        </p>
                    </div>

                    {statsLoading && !stats ? (
                        <div className="mt-6 grid grid-cols-3 gap-3">
                            {[1, 2, 3].map((item) => (
                                <div key={item} className="h-16 animate-pulse rounded-xl bg-muted" />
                            ))}
                        </div>
                    ) : statsError ? (
                        <div className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                            <p>{statsError}</p>
                            <button
                                type="button"
                                onClick={() => {
                                    setStatsLoading(true);
                                    fetchOfficerStats();
                                }}
                                className="mt-2 inline-flex items-center gap-1 font-bold text-rose-800 hover:underline"
                            >
                                <RefreshCw size={12} />
                                Retry
                            </button>
                        </div>
                    ) : (
                        <div className="mt-6 grid grid-cols-3 gap-3">
                            <div className="rounded-xl bg-muted p-3">
                                <p className="text-xs text-muted-foreground">Total reports</p>
                                <b className="text-xl">{stats?.totalReports ?? 0}</b>
                            </div>

                            <div className="rounded-xl bg-muted p-3">
                                <p className="text-xs text-muted-foreground">Reports reviewed</p>
                                <b className="text-xl">{stats?.reviewedReports ?? stats?.totalReportsReviewed ?? 0}</b>
                            </div>

                            <div className="rounded-xl bg-muted p-3">
                                <p className="text-xs text-muted-foreground">Tasks published</p>
                                <b className="text-xl">{stats?.totalTasksPublished ?? 0}</b>
                            </div>
                        </div>
                    )}
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        saveNewProfile();
                    }}
                    className="rounded-2xl border border-border bg-card p-6"
                >
                    <h3 className="text-lg font-bold">Edit account details</h3>
                    <p className="mt-1 text-sm text-muted-foreground">Keep your civic operations profile up to date.</p>
                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        {[
                            ["name", "Full name"],
                            ["city", "City"],
                            ["email", "Email"],
                            ["phone", "Phone"],
                        ].map(([key, label]) => (
                            <label className="flex flex-col gap-2 text-sm font-semibold" key={key}>
                                {label}
                                <input
                                    value={draft[key]}
                                    onChange={(e) => setDraft({...draft, [key]: e.target.value})}
                                    className="rounded-xl border border-input bg-background px-3 py-2.5 font-normal outline-none focus:ring-2 focus:ring-ring"
                                />
                            </label>
                        ))}
                    </div>
                    <button
                        onClick={saveNewProfile}
                        className="mt-6 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
                    >
                        <Save className="mr-2 inline" size={16} />
                        Save profile
                    </button>
                </form>
            </div>
        </>
    );
}
