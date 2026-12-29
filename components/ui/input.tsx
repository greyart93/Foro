import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      type={type}
      className={cn(
        "h-12 w-full rounded-2xl border border-line-2 bg-ghost px-4 text-sm text-fg transition placeholder:text-fog/50 hover:border-line-2 focus:border-gold/60 focus:bg-ghost-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        "file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-ink",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-28 w-full rounded-2xl border border-line-2 bg-ghost px-4 py-3 text-sm text-fg transition placeholder:text-fog/50 hover:border-line-2 focus:border-gold/60 focus:bg-ghost-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("mb-2 block text-[11px] font-semibold tracking-[0.16em] text-fog uppercase", className)}
      {...props}
    />
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="mt-1.5 text-xs text-red-400 light:text-red-700">{error}</p> : null}
      {!error && hint ? <p className="mt-1.5 text-xs text-fog/70">{hint}</p> : null}
    </div>
  );
}
