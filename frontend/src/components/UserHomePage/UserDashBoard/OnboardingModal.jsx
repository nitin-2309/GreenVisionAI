import {useEffect, useRef} from "react";
import {
    AlertCircle,
    ArrowRight,
    Camera,
    HandHeart,
    Loader2,
    MapPin,
    Sparkles,
    User,
    X,
} from "lucide-react";

const FEATURES = [
    {
        key: "profile",
        title: "Set Up Your Profile",
        description:
            "Complete your profile to personalize your experience and access all available features.",
        Icon: User,
        accent: "bg-emerald-100 text-emerald-700",
    },
    {
        key: "create-report",
        title: "Report Garbage Around You",
        description:
            "Capture a picture of garbage, submit its location and help authorities take action.",
        Icon: Camera,
        accent: "bg-teal-100 text-teal-700",
    },
    {
        key: "volunteer",
        title: "Become a Volunteer",
        description:
            "Accept cleanup tasks, contribute to your community and earn rewards through eligible volunteer activities.",
        Icon: HandHeart,
        accent: "bg-amber-100 text-amber-700",
    },
    {
        key: "map",
        title: "Explore Reports on the Map",
        description:
            "Discover reported garbage locations, explore nearby issues and track cleanup progress.",
        Icon: MapPin,
        accent: "bg-sky-100 text-sky-700",
    },
];

export default function OnboardingModal({
    isOpen,
    onDismiss,
    onSelectFeature,
    isSubmitting = false,
    error = "",
}) {
    const dialogRef = useRef(null);
    const closeButtonRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        const previousOverflow = document.body.style.overflow;
        const previousFocus = document.activeElement;
        document.body.style.overflow = "hidden";

        // Focus the close button for immediate keyboard accessibility
        const focusTimer = setTimeout(() => {
            closeButtonRef.current?.focus();
        }, 0);

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                if (!isSubmitting) {
                    event.preventDefault();
                    onDismiss?.();
                }
                return;
            }

            if (event.key === "Tab" && dialogRef.current) {
                const focusable = dialogRef.current.querySelectorAll(
                    'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
                );
                if (!focusable.length) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (event.shiftKey && document.activeElement === first) {
                    event.preventDefault();
                    last.focus();
                } else if (!event.shiftKey && document.activeElement === last) {
                    event.preventDefault();
                    first.focus();
                }
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            clearTimeout(focusTimer);
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = previousOverflow;
            if (previousFocus && typeof previousFocus.focus === "function") {
                previousFocus.focus();
            }
        };
    }, [isOpen, isSubmitting, onDismiss]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm transition-opacity duration-200 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby="onboarding-modal-title"
            aria-describedby="onboarding-modal-subtitle"
        >
            <div
                ref={dialogRef}
                className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl shadow-emerald-950/20"
            >
                {/* Header */}
                <div className="relative bg-gradient-to-br from-[#073b35] via-emerald-800 to-emerald-700 px-6 py-6 text-white sm:px-8 sm:py-7">
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={onDismiss}
                        disabled={isSubmitting}
                        aria-label="Close welcome guide"
                        className="absolute right-4 top-4 rounded-xl p-2 text-emerald-100 transition hover:bg-white/15 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/60 disabled:cursor-not-allowed disabled:opacity-50 sm:right-5 sm:top-5"
                    >
                        <X size={20} />
                    </button>

                    <div className="flex items-center gap-2.5">
                        <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/15 text-emerald-200 ring-1 ring-white/20">
                            <Sparkles size={18} />
                        </span>
                        <span className="text-sm font-bold tracking-wide text-emerald-100">
                            GreenVision AI
                        </span>
                    </div>

                    <h2
                        id="onboarding-modal-title"
                        className="mt-4 pr-8 text-2xl font-extrabold tracking-tight text-white sm:text-3xl"
                    >
                        Welcome to GreenVision AI!
                    </h2>

                    <p
                        id="onboarding-modal-subtitle"
                        className="mt-1 text-sm font-semibold text-emerald-200 sm:text-base"
                    >
                        Let&apos;s Make Our Planet Cleaner!
                    </p>

                    <p className="mt-2.5 max-w-xl text-xs leading-5 text-emerald-50/90 sm:text-sm sm:leading-6">
                        Discover how you can report environmental issues, support local cleanup drives, and
                        track real community impact from your dashboard.
                    </p>
                </div>

                {/* Feature Cards */}
                <div className="flex-1 overflow-y-auto px-6 py-5 sm:px-8 sm:py-6">
                    <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-4">
                        {FEATURES.map(({key, title, description, Icon, accent}) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onSelectFeature?.(key)}
                                disabled={isSubmitting}
                                className="group flex flex-col gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                <div className="flex w-full items-center justify-between gap-2">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${accent}`}
                                        >
                                            <Icon size={19} aria-hidden="true" />
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
                                    </div>
                                    <ArrowRight
                                        size={15}
                                        aria-hidden="true"
                                        className="shrink-0 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-emerald-600"
                                    />
                                </div>
                                <p className="text-xs leading-5 text-slate-600">{description}</p>
                            </button>
                        ))}
                    </div>

                    {error && (
                        <div
                            role="alert"
                            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
                        >
                            <AlertCircle size={16} className="shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-6 py-4 sm:flex-row sm:px-8 sm:py-5">
                    <p className="text-center text-xs text-slate-500 sm:text-left">
                        You can explore all these features from your dashboard anytime.
                    </p>

                    <button
                        type="button"
                        onClick={onDismiss}
                        disabled={isSubmitting}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                        OK, Let&apos;s Get Started
                    </button>
                </div>
            </div>
        </div>
    );
}
