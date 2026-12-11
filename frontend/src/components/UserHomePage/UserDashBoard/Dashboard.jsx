
"use client";

import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { LogOut, X } from "lucide-react";


import Sidebar from "./Sidebar";
import Header from "./Header";
import Dashboard2 from "./Dashboard2";
import ReportsView from "./ReportsView";
import VolunteerView from "./VolunteerView";
import ReportDetail from "./ReportDetail";
import MapView from "./MapView";
import NotificationsView from "./NotificationsView";
import ProfileView from "./ProfileView";
import ContributionView from "./ContributionView";
import MyCleanupTask from "./MyCleanuptask.jsx";
import EditReportModal from "./EditReportModal";

export default function UserDashboard() {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    // Dashboard State
    const [view, setView] = useState(
        searchParams.get("view") || "dashboard"
    );

    const [reportsOpen, setReportsOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [logout, setLogout] = useState(false);

    // Search State
    const [query, setQuery] = useState("");

    // User State
    const [user, setUser] = useState(null);

    // Reports State
    const [reports, setReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportsError, setReportsError] = useState("");

    // Selected Report
    const [selectedReport, setSelectedReport] = useState(null);

    const [editingReport, setEditingReport] = useState(null);
const [deletingReport, setDeletingReport] = useState(null);
const [actionLoading, setActionLoading] = useState(false);
const [actionError, setActionError] = useState("");

    // Open Reports with Filter
    const onOpenReports = (filter = "All") => {
        setSearchParams({
            view: "reports",
            filter: filter,
        });

        setView("reports");
    };

    // Keep URL synchronized with selected view
    useEffect(() => {
        const urlView = searchParams.get("view");

        if (urlView) {
            setView(urlView);
        }
    }, [searchParams]);

    // Fetch Reports
    useEffect(() => {
        const fetchReports = async () => {
            try {
                setReportsLoading(true);
                setReportsError("");

                const token = localStorage.getItem("token");

                if (!token) {
                    setReportsError("Please login to continue.");
                    return;
                }

                const response = await axios.get(
                    "http://localhost:5001/reports/my-reports",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                setReports(
                    Array.isArray(response.data.reports)
                        ? response.data.reports
                        : []
                );

            } catch (error) {
                console.error("Error fetching reports:", error);

                setReportsError(
                    error.response?.data?.message ||
                    "Failed to fetch reports"
                );

            } finally {
                setReportsLoading(false);
            }
        };

        fetchReports();
    }, []);

    // Fetch User Profile
    useEffect(() => {
        const getUserProfile = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(
                    "http://localhost:5001/me",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                console.log("USER PROFILE:", response.data.user);

                setUser(response.data.user);

            } catch (error) {
                console.error(
                    "Error fetching user profile:",
                    error
                );

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                }
            }
        };

        getUserProfile();
    }, [navigate]);

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    const handleUpdateReport = async (reportId, formData) => {
    try {
        setActionLoading(true);
        setActionError("");

        const token = localStorage.getItem("token");

        const response = await axios.patch(
            `http://localhost:5001/reports/update-report/${reportId}`,
            formData,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        const updatedReport = response.data.report;

        setReports((prev) =>
            prev.map((report) =>
                report._id === reportId
                    ? updatedReport
                    : report
            )
        );

        setSelectedReport((prev) =>
            prev?._id === reportId ? updatedReport : prev
        );

        setEditingReport(null);

        alert("Report updated successfully!");

    } catch (error) {
        console.error("UPDATE REPORT ERROR:", error);

        setActionError(
            error.response?.data?.message ||
            "Failed to update report"
        );

    } finally {
        setActionLoading(false);
    }
};

const handleDeleteReport = async () => {
    if (!deletingReport) return;

    try {
        setActionLoading(true);
        setActionError("");

        const token = localStorage.getItem("token");

        await axios.delete(
            `http://localhost:5001/reports/delete-report/${deletingReport._id}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            }
        );

        setReports((prev) =>
            prev.filter(
                (report) => report._id !== deletingReport._id
            )
        );

        setDeletingReport(null);

        alert("Report deleted successfully!");

    } catch (error) {
        console.error("DELETE REPORT ERROR:", error);

        setActionError(
            error.response?.data?.message ||
            "Failed to delete report"
        );

    } finally {
        setActionLoading(false);
    }
};

    // Report Counts
    const reportCounts = useMemo(() => {
        return {
            all: reports.length,

            pending: reports.filter(
                (r) => r.status === "Pending Review"
            ).length,

            accepted: reports.filter(
                (r) => r.status === "Accepted by Government"
            ).length,

            rejected: reports.filter(
                (r) => r.status === "Rejected by Government"
            ).length,

            assigned: reports.filter(
                (r) => r.status === "Assigned Cleanup"
            ).length,

            inProgress: reports.filter(
                (r) => r.status === "In Progress"
            ).length,

            completed: reports.filter(
                (r) =>
                    r.status === "Completed" ||
                    r.status === "Resolved"
            ).length,
        };
    }, [reports]);

    // Render Selected View
    const content =
        view === "dashboard" ? (
            <Dashboard2
                setView={setView}
                query={query}
                reports={reports}
                setSelectedReport={setSelectedReport}
                user={user}
                onOpenReports={onOpenReports}
            />
        ) : view === "reports" ? (
            <ReportsView
                setView={setView}
                query={query}
                setQuery={setQuery}
                setSelectedReport={setSelectedReport}
                reports={reports}
                reportsLoading={reportsLoading}
                reportsError={reportsError}
                initialFilter={searchParams.get("filter") || "All"}
                 onEdit={(report) => {
        setActionError("");
        setEditingReport(report);
    }}
    onDelete={setDeletingReport}
            />
        ) : view === "reportDetail" ? (
            <ReportDetail
                setView={setView}
                report={selectedReport}
            />
        ) : view === "volunteer" ? (
            <VolunteerView />
        ) : view === "tasks" ? (
            <MyCleanupTask user={user} />
        ) : view === "map" ? (
            <MapView
                setView={setView}
                reports={reports}
                setSelectedReport={setSelectedReport}
            />
        ) : view === "notifications" ? (
            <NotificationsView />
        ) : view === "profile" ? (
            <ProfileView
                setLogout={setLogout}
                user={user}
                setUser={setUser}
            />
        ) : (
            <ContributionView user={user} />
        );

    return (
        <div className="min-h-screen bg-[#f7faf8] text-slate-900">

            {/* Sidebar */}
            <Sidebar
                view={view}
                setView={setView}
                reportsOpen={reportsOpen}
                setReportsOpen={setReportsOpen}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                setLogout={setLogout}
                user={user}
                reportCounts={reportCounts}
                reports={reports}
                onOpenReports={onOpenReports}
            />

            {/* Main Content */}
            <div className="min-h-screen lg:pl-72">

                <Header
                    setView={setView}
                    setMobileOpen={setMobileOpen}
                    query={query}
                    setQuery={setQuery}
                    user={user}
                />

                <main>
                    {content}
                </main>

            </div>

            {/* Logout Confirmation */}
            {logout && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30 p-5">

                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">

                        <div className="flex items-start justify-between">

                            <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                <LogOut size={20} />
                            </div>

                            <button
                                onClick={() => setLogout(false)}
                                className="text-slate-400"
                            >
                                <X size={18} />
                            </button>

                        </div>

                        <h2 className="mt-5 text-lg font-bold text-slate-900">
                            Are you sure you want to logout?
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            You can always sign back in to continue your
                            environmental impact journey.
                        </p>

                        <div className="mt-6 flex gap-3">

                            <button
                                onClick={() => setLogout(false)}
                                className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleLogout}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white"
                            >
                                Logout
                            </button>

                        </div>

                    </div>
                </div>
            )}
            {editingReport && (
    <EditReportModal
        report={editingReport}
        onClose={() => {
            if (!actionLoading) {
                setEditingReport(null);
                setActionError("");
            }
        }}
        onSave={handleUpdateReport}
        loading={actionLoading}
        error={actionError}
    />
)}

        </div>
    );
}
