import {
  CheckCircle2,
  Clock3,
  XCircle,
  CalendarX,
} from "lucide-react";

function BookingStatus({ status, isArabic }) {
  const normalizedStatus = String(status || "").toLowerCase();

  const statusConfig = {
    confirmed: {
      label: isArabic ? "مؤكد" : "Confirmed",
      icon: CheckCircle2,
      color: "var(--wasla-success)",
      background: "var(--wasla-success-soft)",
    },

    pending: {
      label: isArabic ? "قيد الانتظار" : "Pending",
      icon: Clock3,
      color: "var(--wasla-warning)",
      background: "var(--wasla-warning-soft)",
    },

    cancelled: {
      label: isArabic ? "ملغي" : "Cancelled",
      icon: XCircle,
      color: "var(--wasla-danger)",
      background: "var(--wasla-danger-soft)",
    },

    expired: {
      label: isArabic ? "منتهي الصلاحية" : "Expired",
      icon: CalendarX,
      color: "#9333EA",
      background: "rgba(147, 51, 234, 0.12)",
    },
  };

  const currentStatus = statusConfig[normalizedStatus];

  if (!currentStatus) {
    return (
      <span className="rounded-full bg-[var(--wasla-surface-alt)] px-3 py-1.5 text-xs font-semibold text-[var(--wasla-muted)]">
        {status}
      </span>
    );
  }

  const Icon = currentStatus.icon;

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
      style={{
        color: currentStatus.color,
        backgroundColor: currentStatus.background,
      }}
    >
      <Icon size={15} />
      {currentStatus.label}
    </span>
  );
}

export default BookingStatus;
