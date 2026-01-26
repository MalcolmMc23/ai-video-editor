import type { TextareaHTMLAttributes } from "react";
import { forwardRef, useId } from "react";

import { cn } from "@/lib/utils";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: boolean;
  errorMessage?: string;
  label?: string;
  helperText?: string;
};

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    { className, error, errorMessage, label, helperText, id, ...props },
    ref
  ) => {
    const generatedId = useId();
    // Only use ID if we actually need it (for labels, error messages, etc.) or if one is provided
    const needsId = id || label || errorMessage || helperText;
    const textareaId = needsId ? (id || generatedId) : undefined;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={textareaId}
            className="mb-1.5 block text-sm font-medium text-text-primary"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          {...(textareaId && { id: textareaId })}
          className={cn(
            "min-h-[96px] w-full resize-none rounded-lg border px-4 py-3 text-sm transition-all duration-150 ease-in-out",
            "bg-white text-text-primary placeholder:text-text-tertiary shadow-sm",
            error
              ? "border-error focus:border-error focus:outline-none focus:ring-2 focus:ring-error focus:ring-offset-1 focus:shadow-[0_0_0_3px_rgb(77_23_23_/_0.1)]"
              : "border-neutral-border focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-1 focus:shadow-[0_0_0_3px_rgb(23_77_56_/_0.1)]",
            "disabled:bg-neutral-bg disabled:border-neutral-border disabled:text-neutral-border disabled:cursor-not-allowed disabled:shadow-none",
            className
          )}
          aria-invalid={error}
          aria-describedby={
            errorMessage
              ? `${textareaId}-error`
              : helperText
                ? `${textareaId}-helper`
                : undefined
          }
          {...props}
        />
        {error && errorMessage && (
          <p
            id={`${textareaId}-error`}
            className="mt-1.5 text-sm text-error"
            role="alert"
          >
            {errorMessage}
          </p>
        )}
        {!error && helperText && (
          <p
            id={`${textareaId}-helper`}
            className="mt-1.5 text-sm text-text-tertiary"
          >
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = "Textarea";

export default Textarea;
