"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { GateStatus } from "@/lib/approvals";

const styles: Record<GateStatus, { className: string; label: string }> = {
  pending: { className: "pill pill-amber", label: "Pending" },
  approved: { className: "pill pill-emerald", label: "Approved" },
  rejected: { className: "pill pill-coral", label: "Rejected" },
  blocked: { className: "pill pill-coral", label: "Blocked" },
};

export function StatusPill({ status }: { status: GateStatus }) {
  const reduce = useReducedMotion();
  const item = styles[status];
  if (reduce) return <span className={item.className}>{item.label}</span>;

  return (
    <motion.span
      key={status}
      className={item.className}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {item.label}
    </motion.span>
  );
}
