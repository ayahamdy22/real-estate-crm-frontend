import { useEffect } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../store/store";
import {
  clearNotification,
  type NotificationType,
} from "../../store/slices/uiSlice";

const STYLES: Record<
  NotificationType,
  { container: string; icon: typeof Info; iconColor: string }
> = {
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-900",
    icon: CheckCircle2,
    iconColor: "text-emerald-600",
  },
  error: {
    container: "border-rose-200 bg-rose-50 text-rose-900",
    icon: XCircle,
    iconColor: "text-rose-600",
  },
  warning: {
    container: "border-amber-200 bg-amber-50 text-amber-900",
    icon: AlertTriangle,
    iconColor: "text-amber-600",
  },
  info: {
    container: "border-sky-200 bg-sky-50 text-sky-900",
    icon: Info,
    iconColor: "text-sky-600",
  },
};

export default function GlobalNotification() {
  const dispatch = useAppDispatch();
  const notification = useAppSelector((state) => state.ui.notification);

  useEffect(() => {
    if (!notification) return;

    const timer = setTimeout(() => {
      dispatch(clearNotification());
    }, 4500);

    return () => clearTimeout(timer);
  }, [notification, dispatch]);

  if (!notification) return null;

  const currentStyle = STYLES[notification.type] || STYLES.info;
  const IconComponent = currentStyle.icon;

  return (
    <div
      role="alert"
      className="fixed top-5 right-5 z-50 w-full max-w-sm animate-fade-in"
    >
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 shadow-lg ${currentStyle.container}`}
      >
        <IconComponent
          className={`mt-0.5 h-5 w-5 shrink-0 ${currentStyle.iconColor}`}
        />
        <p className="flex-1 text-sm font-medium leading-relaxed">
          {notification.message}
        </p>
        <button
          type="button"
          onClick={() => dispatch(clearNotification())}
          aria-label="Close notification"
          className="rounded-lg p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
