"use client";

import axios from "axios";
import {io} from "socket.io-client";
import {useEffect, useMemo, useState} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import {LogOut, X} from "lucide-react";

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
import OnboardingModal from "./OnboardingModal";

export default function UserDashboard() {
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();

    // Dashboard state
    const [view, setView] = useState(searchParams.get("view") || "dashboard");

    const [reportsOpen, setReportsOpen] = useState(true);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [logout, setLogout] = useState(false);
    const [query, setQuery] = useState("");
    const [selectedReport, setSelectedReport] = useState(null);

    // Data state
    const [user, setUser] = useState(null);
    const [userLoading, setUserLoading] = useState(true);
    const [onboardingOpen, setOnboardingOpen] = useState(false);
    const [onboardingMode, setOnboardingMode] = useState("onboarding");
    const [onboardingSubmitting, setOnboardingSubmitting] = useState(false);
    const [onboardingError, setOnboardingError] = useState("");
    const [reports, setReports] = useState([]);
    const [reportsLoading, setReportsLoading] = useState(true);
    const [reportsError, setReportsError] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [notificationsLoading, setNotificationsLoading] = useState(true);
    const [reportDetailParent, setReportDetailParent] = useState("reports");

    const navigateView = (nextView) => {
        if (nextView === "reportDetail") {
            if (view && view !== "reportDetail") {
                setReportDetailParent(view);
            }
            setView("reportDetail");
            setSearchParams({view: "reportDetail"});
            return;
        }
        setView(nextView);
        if (nextView === "dashboard") {
            setSearchParams({});
        } else {
            setSearchParams({view: nextView});
        }
    };

    // Open reports with a particular filter
    const onOpenReports = (filter = "All") => {
        setSearchParams({
            view: "reports",
            filter,
        });

        setView("reports");
    };

    // Keep URL synchronized with dashboard navigation
    useEffect(() => {
        const urlView = searchParams.get("view");

        if (urlView) {
            setView(urlView);
        }
    }, [searchParams]);

    // Fetch reports
    useEffect(() => {
        const fetchReports = async () => {
            try {
                setReportsLoading(true);
                setReportsError("");

                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5001"}/reports/my-reports`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                setReports(Array.isArray(response.data.reports) ? response.data.reports : []);
            } catch (error) {
                console.error("Error fetching reports:", error);

                setReportsError(error.response?.data?.message || "Failed to fetch reports");
            } finally {
                setReportsLoading(false);
            }
        };

        fetchReports();
    }, [navigate]);

    // Fetch logged-in user's profile
    useEffect(() => {
        const getUserProfile = async () => {
            try {
                setUserLoading(true);
                const token = localStorage.getItem("token");

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await axios.get(`${import.meta.env.VITE_API_URL || "http://localhost:5001"}/me`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                console.log("USER PROFILE:", response.data.user);

                setUser(response.data.user);
            } catch (error) {
                console.error("Error fetching user profile:", error);

                if (error.response?.status === 401) {
                    localStorage.removeItem("token");
                    navigate("/login");
                }
            } finally {
                setUserLoading(false);
            }
        };

        getUserProfile();
    }, [navigate]);

    // Show onboarding modal only once for first-time citizen users after profile loads
    useEffect(() => {
        if (userLoading || !user) return;
        if (user.role === "citizen" && user.onboardingCompleted === false) {
            setOnboardingMode("onboarding");
            setOnboardingError("");
            setOnboardingOpen(true);
        }
    }, [userLoading, user]);

    const handleDismissOnboarding = async () => {
        if (onboardingMode === "guide") {
            setOnboardingOpen(false);
            setOnboardingError("");
            return true;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            navigate("/login");
            return false;
        }

        try {
            setOnboardingSubmitting(true);
            setOnboardingError("");
            const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5001";
            const response = await axios.patch(
                `${apiBase}/onboarding`,
                {},
                {headers: {Authorization: `Bearer ${token}`}}
            );

            if (!response.data?.success) {
                throw new Error(response.data?.message || "Failed to save onboarding status.");
            }

            setUser((prev) => response.data.user || (prev ? {...prev, onboardingCompleted: true} : prev));
            setOnboardingOpen(false);
            return true;
        } catch (err) {
            console.error("Onboarding completion error:", err);
            setOnboardingError(
                err.response?.data?.message ||
                    err.message ||
                    "Could not save your onboarding status. Please try again."
            );
            return false;
        } finally {
            setOnboardingSubmitting(false);
        }
    };

    const handleSelectOnboardingFeature = async (featureKey) => {
        const dismissed = await handleDismissOnboarding();
        if (!dismissed) return;

        if (featureKey === "create-report") {
            navigate("/create-report");
        } else if (featureKey === "profile") {
            setView("profile");
        } else if (featureKey === "volunteer") {
            setView("volunteer");
        } else if (featureKey === "map") {
            setView("map");
        }
    };

    const handleOpenGuide = () => {
        setOnboardingError("");
        setOnboardingMode("guide");
        setOnboardingOpen(true);
    };

    // Fetch notifications & listen for real-time updates
    useEffect(() => {
        const token = localStorage.getItem("token");
        if (!token) return;

        const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5001";

        const fetchNotifications = async () => {
            try {
                setNotificationsLoading(true);
                const res = await axios.get(`${apiBase}/notifications`, {
                    headers: {Authorization: `Bearer ${token}`},
                });
                setNotifications(Array.isArray(res.data?.notifications) ? res.data.notifications : []);
            } catch (err) {
                console.error("Error fetching notifications:", err);
            } finally {
                setNotificationsLoading(false);
            }
        };

        fetchNotifications();

        const socket = io(apiBase, {
            auth: {token},
            withCredentials: true,
        });

        socket.on("notification:new", (newNotification) => {
            if (!newNotification?._id) return;
            setNotifications((prev) =>
                prev.some((n) => n._id === newNotification._id) ? prev : [newNotification, ...prev]
            );
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const unreadCount = useMemo(
        () => notifications.filter((n) => !n.isRead).length,
        [notifications]
    );

    const handleMarkNotificationRead = async (id) => {
        setNotifications((prev) =>
            prev.map((n) => (n._id === id ? {...n, isRead: true, readAt: new Date().toISOString()} : n))
        );
        try {
            const token = localStorage.getItem("token");
            const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5001";
            await axios.patch(
                `${apiBase}/notifications/${id}/read`,
                {},
                {headers: {Authorization: `Bearer ${token}`}}
            );
        } catch (err) {
            console.error("Error marking notification as read:", err);
        }
    };

    const handleMarkAllNotificationsRead = async () => {
        setNotifications((prev) =>
            prev.map((n) => ({...n, isRead: true, readAt: n.readAt || new Date().toISOString()}))
        );
        try {
            const token = localStorage.getItem("token");
            const apiBase = import.meta.env.VITE_API_URL || "http://localhost:5001";
            await axios.patch(
                `${apiBase}/notifications/read-all`,
                {},
                {headers: {Authorization: `Bearer ${token}`}}
            );
        } catch (err) {
            console.error("Error marking all notifications as read:", err);
        }
    };

    const handleOpenNotification = (notification) => {
        const entityType = notification?.relatedEntity?.entityType;
        const entityId = notification?.relatedEntity?.entityId;
        if (entityType === "Report" && entityId) {
            const found = reports.find((r) => String(r._id) === String(entityId));
            if (found) {
                setSelectedReport(found);
                setView("reportDetail");
                return;
            }
            setView("reports");
        } else if (entityType === "CleanupTask") {
            setView("tasks");
        } else if (entityType === "Reward") {
            setView("contribution");
        }
    };

    // Logout
    const handleLogout = () => {
        localStorage.removeItem("token");
        navigate("/login");
    };

    // Report counts for Sidebar
    const reportCounts = useMemo(() => {
        return {
            all: reports.length,

            pending: reports.filter((r) => r.status === "Pending Review").length,

            accepted: reports.filter((r) => r.status === "Accepted by Government").length,

            rejected: reports.filter((r) => r.status === "Rejected by Government").length,

            assigned: reports.filter((r) => r.status === "Assigned Cleanup").length,

            inProgress: reports.filter((r) => r.status === "In Progress").length,

            completed: reports.filter((r) => r.status === "Completed" || r.status === "Resolved").length,
        };
    }, [reports]);

    // Render selected dashboard section
    const content =
        view === "dashboard" ? (
            <Dashboard2
                setView={navigateView}
                query={query}
                reports={reports}
                setSelectedReport={setSelectedReport}
                user={user}
                onOpenReports={onOpenReports}
            />
        ) : view === "reports" ? (
            <ReportsView
                setView={navigateView}
                onBack={() => navigateView("dashboard")}
                query={query}
                setQuery={setQuery}
                setSelectedReport={setSelectedReport}
                reports={reports}
                reportsLoading={reportsLoading}
                reportsError={reportsError}
                initialFilter={searchParams.get("filter") || "All"}
            />
        ) : view === "reportDetail" ? (
            <ReportDetail
                setView={navigateView}
                onBack={() => navigateView(reportDetailParent || "reports")}
                report={selectedReport}
                user={user}
                onReportUpdated={(updated) => {
                    setSelectedReport(updated);
                    setReports((prev) => prev.map((r) => (r._id === updated._id ? updated : r)));
                }}
                onReportDeleted={(deletedId) => {
                    setSelectedReport(null);
                    setReports((prev) => prev.filter((r) => r._id !== deletedId));
                }}
            />
        ) : view === "volunteer" ? (
            <VolunteerView onBack={() => navigateView("dashboard")} />
        ) : view === "tasks" ? (
            <MyCleanupTask user={user} onBack={() => navigateView("dashboard")} />
        ) : view === "map" ? (
            <MapView
                setView={navigateView}
                onBack={() => navigateView("dashboard")}
                reports={reports}
                setSelectedReport={setSelectedReport}
            />
        ) : view === "notifications" ? (
            <NotificationsView
                notifications={notifications}
                loading={notificationsLoading}
                onMarkAsRead={handleMarkNotificationRead}
                onMarkAllAsRead={handleMarkAllNotificationsRead}
                onOpenNotification={handleOpenNotification}
                onBack={() => navigateView("dashboard")}
            />
        ) : view === "profile" ? (
            <ProfileView
                setLogout={setLogout}
                user={user}
                setUser={setUser}
                onBack={() => navigateView("dashboard")}
                reportsCount={reports.length}
            />
        ) : (
            <ContributionView user={user} onBack={() => navigateView("dashboard")} />
        );

    return (
        <div className="min-h-screen bg-[#f7faf8] text-slate-900">
            {/* Sidebar */}
            <Sidebar
                view={view}
                setView={navigateView}
                reportsOpen={reportsOpen}
                setReportsOpen={setReportsOpen}
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                setLogout={setLogout}
                user={user}
                reportCounts={reportCounts}
                reports={reports}
                onOpenReports={onOpenReports}
                unreadCount={unreadCount}
            />

            {/* Main Content */}
            <div className="min-h-screen lg:pl-72">
                <Header
                    setView={navigateView}
                    setMobileOpen={setMobileOpen}
                    query={query}
                    setQuery={setQuery}
                    user={user}
                    unreadCount={unreadCount}
                    onOpenGuide={handleOpenGuide}
                />

                <main>{content}</main>
            </div>

            <OnboardingModal
                isOpen={onboardingOpen}
                onDismiss={handleDismissOnboarding}
                onSelectFeature={handleSelectOnboardingFeature}
                isSubmitting={onboardingSubmitting}
                error={onboardingError}
            />

            {/* Logout Confirmation */}
            {logout && (
                <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/30 p-5">
                    <div className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex items-start justify-between">
                            <div className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-600">
                                <LogOut size={20} />
                            </div>

                            <button onClick={() => setLogout(false)} className="text-slate-400">
                                <X size={18} />
                            </button>
                        </div>

                        <h2 className="mt-5 text-lg font-bold text-slate-900">Are you sure you want to logout?</h2>

                        <p className="mt-2 text-sm leading-6 text-slate-500">
                            You can always sign back in to continue your environmental impact journey.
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
        </div>
    );
}
