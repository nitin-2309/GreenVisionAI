import {ArrowLeft} from "lucide-react";
import {useNavigate} from "react-router-dom";

export default function BackButton({
    onClick,
    to,
    label = "Back",
    className = "",
}) {
    const navigate = useNavigate();

    const handleClick = () => {
        if (typeof onClick === "function") {
            onClick();
            return;
        }
        if (to) {
            navigate(to);
            return;
        }
        navigate("/user-home-page");
    };

    return (
        <button
            type="button"
            onClick={handleClick}
            aria-label={label}
            className={`group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:-translate-x-0.5 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 sm:text-sm ${className}`}
        >
            <ArrowLeft
                size={16}
                aria-hidden="true"
                className="shrink-0 text-slate-500 transition group-hover:text-emerald-700"
            />
            <span>{label}</span>
        </button>
    );
}
