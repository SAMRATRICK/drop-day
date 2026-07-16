"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from "lucide-react";
import { useUiStore, type Toast, type ToastVariant } from "@/stores/uiStore";

const icons: Record<ToastVariant, React.ReactNode> = {
  success: <CheckCircle2 size={16} className="text-[#00e5a0] shrink-0" />,
  error: <XCircle size={16} className="text-[#ff4444] shrink-0" />,
  warning: <AlertTriangle size={16} className="text-[#ffb800] shrink-0" />,
  info: <Info size={16} className="text-[#6c63ff] shrink-0" />,
};

const borderColors: Record<ToastVariant, string> = {
  success: "border-[#00e5a040]",
  error: "border-[#ff444440]",
  warning: "border-[#ffb80040]",
  info: "border-[#6c63ff40]",
};

function ToastItem({ toast }: { toast: Toast }) {
  const removeToast = useUiStore((s) => s.removeToast);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      role="alert"
      aria-live="polite"
      className={[
        "flex items-start gap-3 px-4 py-3 rounded-xl",
        "bg-[#0f0f1a] border backdrop-blur-sm",
        "shadow-[0_8px_32px_#00000080]",
        "max-w-sm w-full",
        borderColors[toast.variant],
      ].join(" ")}
    >
      {icons[toast.variant]}
      <p className="text-sm text-[#f0f0ff] leading-snug flex-1">{toast.message}</p>
      <button
        onClick={() => removeToast(toast.id)}
        aria-label="Dismiss notification"
        className="text-[#4a4a6a] hover:text-[#f0f0ff] transition-colors shrink-0 cursor-pointer"
      >
        <X size={14} />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);

  return (
    <div
      aria-label="Notifications"
      className="fixed bottom-6 right-6 z-[200] flex flex-col gap-2 items-end"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </div>
  );
}
