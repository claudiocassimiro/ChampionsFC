import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const variants = {
  primary:
    "bg-[var(--accent)] text-[var(--pitch-deep)] hover:brightness-110 shadow-[0_0_0_1px_rgba(163,230,53,0.3)]",
  secondary:
    "bg-white/10 text-[var(--cream)] hover:bg-white/15 border border-white/15",
  danger: "bg-red-600/90 text-white hover:bg-red-500",
  ghost: "bg-transparent text-[var(--cream)] hover:bg-white/10",
};

const sizes = {
  sm: "h-9 px-3 text-sm",
  md: "h-11 px-4 text-sm",
  lg: "h-12 px-6 text-base",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
}) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md font-semibold tracking-wide transition disabled:opacity-40 disabled:pointer-events-none",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
