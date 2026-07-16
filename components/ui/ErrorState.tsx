"use client";

import { AlertCircle, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "./Button";

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
};

export function ErrorState({
  title = "Drop data unavailable",
  description = "We couldn't load the drops. This might be a temporary glitch.",
  onRetry,
  isRetrying,
}: ErrorStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-24 px-6 text-center"
    >
      <div className="w-20 h-20 rounded-2xl bg-[#ff444410] border border-[#ff444430] flex items-center justify-center mb-6">
        <AlertCircle size={32} className="text-[#ff4444]" />
      </div>
      <h3 className="text-xl font-semibold text-[#f0f0ff] mb-2">{title}</h3>
      <p className="text-sm text-[#8888aa] max-w-xs mb-8">{description}</p>
      {onRetry && (
        <Button
          variant="secondary"
          onClick={onRetry}
          isLoading={isRetrying}
          loadingText="Retrying..."
        >
          <RotateCcw size={14} />
          Try again
        </Button>
      )}
    </motion.div>
  );
}
