import type { InputHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

import { cn } from "@/lib/utils";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: boolean;
  errorMessage?: string;
  label?: string;
  helperText?: string;
};

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, errorMessage, label, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
    
    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "h-11 w-full rounded-lg border px-4 text-sm transition-all duration-150 ease-in-out",
            "bg-white text-text-primary placeholder:text-text-tertiary shadow-sm",
            error
              ? "border-error focus:border-error focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-1 focus:shadow-[0_0_0_3px_rgb(77_23_23_/_0.1)]"
              : "border-neutral-border focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1 focus:shadow-[0_0_0_3px_rgb(23_77_56_/_0.1)]",
            "disabled:bg-neutral-bg disabled:border-neutral-border disabled:text-neutral-border disabled:cursor-not-allowed disabled:shadow-none",
            className
          )}
          aria-invalid={error}
          aria-describedby={errorMessage ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {error && errorMessage && (
          <p
            id={`${inputId}-error`}
            className="mt-1.5 text-sm text-error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        {!error && helperText && (
          <p
            id={`${inputId}-helper`}
            className="mt-1.5 text-sm text-text-tertiary"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export default Input;
