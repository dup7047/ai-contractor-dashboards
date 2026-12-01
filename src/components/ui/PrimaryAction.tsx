import type { ButtonHTMLAttributes } from "react";

export function PrimaryAction({ children, className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      data-testid="primary-action"
      {...rest}
      className={`flex w-full items-center justify-start gap-3 rounded-xl bg-teal-700 px-5 py-4 text-left text-base font-semibold text-white shadow-card transition-all hover:bg-teal-800 hover:shadow-lift disabled:opacity-60 ${className}`}
    >
      <span>{children}</span>
      <span aria-hidden="true">&gt;</span>
    </button>
  );
}

export function SecondaryButton({ className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-lg border border-teal-700 bg-card px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-surface disabled:opacity-50 ${className}`}
    />
  );
}

export function SolidButton({ className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-lg bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 ${className}`}
    />
  );
}
