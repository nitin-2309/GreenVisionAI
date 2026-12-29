import {
    ShieldCheck,
    ClipboardCheck,
    Award,
    CheckCircle2,
    Bell,
    AlertTriangle,
    FileText,
} from "lucide-react";

import SectionTitle from "./SectionTitle";
import BackButton from "../../common/BackButton";

const ICON_BY_TYPE = {
    REPORT_SUBMITTED: FileText,
    REPORT_APPROVED: ShieldCheck,
    REPORT_REJECTED: AlertTriangle,
    REPORT_RESOLVED: CheckCircle2,
    REPORT_ESCALATED: AlertTriangle,
    REPORT_REASSIGNED: ShieldCheck,
    CLEANUP_TASK_CREATED: ClipboardCheck,
    TASK_ACCEPTED: ClipboardCheck,
    TASK_ASSIGNED: ClipboardCheck,
    CLEANUP_SUBMITTED: ClipboardCheck,
    CLEANUP_UNDER_REVIEW: AlertTriangle,
    CLEANUP_APPROVED: CheckCircle2,
    CLEANUP_REJECTED: AlertTriangle,
    REWARD_CREDITED: Award,
    TASK_DEADLINE_APPROACHING: AlertTriangle,
    TASK_OVERDUE: AlertTriangle,
    SYSTEM: Bell,
};

function formatRelativeTime(dateInput) {
    if (!dateInput) return "";
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) return "";

    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export default function NotificationsView({
    notifications = [],
    loading = false,
    onMarkAsRead,
    onMarkAllAsRead,
    onOpenNotification,
    onBack,
}) {
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return (
        <div className="p-5 md:p-8">
            {onBack && (
                <div className="mb-4">
                    <BackButton onClick={onBack} />
                </div>
            )}
            <SectionTitle
                title="Notifications"
                subtitle="Stay updated on your reports, cleanup tasks, and account activity."
                action={unreadCount > 0 ? "Mark all as read" : undefined}
                onAction={onMarkAllAsRead}
            />

            {/* Notification Summary */}
            <div className="mb-5 flex items-center gap-2 text-sm text-slate-500">
                <Bell size={16} className="text-emerald-600" />
                <span>
                    {unreadCount} unread notification{unreadCount !== 1 ? "s" : ""}
                </span>
            </div>

            {loading ? (
                <div className="max-w-3xl space-y-3">
                    <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                    <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
                </div>
            ) : (
                <div className="max-w-3xl space-y-3">
                    {notifications.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 p-10 text-center">
                            <Bell size={32} className="mx-auto text-slate-300" />

                            <p className="mt-3 font-semibold text-slate-700">No notifications yet</p>

                            <p className="mt-1 text-sm text-slate-500">
                                Updates about your reports, cleanup tasks, and rewards will appear here.
                            </p>
                        </div>
                    ) : (
                        notifications.map((notification) => {
                            const Icon = ICON_BY_TYPE[notification.type] || Bell;
                            const unread = !notification.isRead;

                            return (
                                <button
                                    key={notification._id}
                                    type="button"
                                    onClick={() => {
                                        if (unread) onMarkAsRead?.(notification._id);
                                        onOpenNotification?.(notification);
                                    }}
                                    className={`flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition hover:border-emerald-200 ${
                                        unread
                                            ? "border-emerald-100 bg-emerald-50/50"
                                            : "border-slate-100 bg-white"
                                    }`}
                                >
                                    <span
                                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${
                                            unread
                                                ? "bg-emerald-600 text-white"
                                                : "bg-slate-100 text-slate-500"
                                        }`}
                                    >
                                        <Icon size={18} />
                                    </span>

                                    <span className="min-w-0 flex-1">
                                        <span className="flex flex-wrap justify-between gap-2">
                                            <strong className="text-sm text-slate-800">
                                                {notification.title}
                                            </strong>

                                            <small className="text-xs text-slate-400">
                                                {formatRelativeTime(notification.createdAt)}
                                            </small>
                                        </span>

                                        <span className="mt-1 block text-sm text-slate-500">
                                            {notification.message}
                                        </span>
                                    </span>

                                    {unread && (
                                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            )}
        </div>
    );
}
