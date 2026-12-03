import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const base =
  "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50";
const variants = {
  primary: "bg-emerald-700 text-white hover:bg-emerald-800",
  secondary: "bg-white text-emerald-800 ring-1 ring-emerald-700/30 hover:bg-emerald-50",
  danger: "bg-white text-red-700 ring-1 ring-red-300 hover:bg-red-50",
  line: "bg-[#06C755] text-white hover:brightness-95",
};
type Variant = keyof typeof variants;

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function LinkButton({
  variant = "primary",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant }) {
  return <Link className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 ${className}`}>{children}</div>;
}

export function Notice({ tone = "info", children }: { tone?: "info" | "error" | "success" | "warning"; children: ReactNode }) {
  const tones = {
    info: "bg-sky-50 text-sky-900 ring-sky-200",
    error: "bg-red-50 text-red-900 ring-red-200",
    success: "bg-emerald-50 text-emerald-900 ring-emerald-200",
    warning: "bg-amber-50 text-amber-900 ring-amber-200",
  };
  return <div className={`rounded-lg px-4 py-3 text-sm ring-1 ${tones[tone]}`}>{children}</div>;
}

const statusLabel = {
  pending: ["未契約", "bg-gray-100 text-gray-700"],
  active: ["有効", "bg-emerald-100 text-emerald-800"],
  past_due: ["予約ロック", "bg-amber-100 text-amber-900"],
  canceled: ["解約", "bg-gray-200 text-gray-600"],
} as const;

export function StatusBadge({ status }: { status: keyof typeof statusLabel }) {
  const [label, cls] = statusLabel[status];
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}
