import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "destructive";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: ReactNode;
};

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent text-white shadow-sm hover:bg-[#1a5a42] hover:shadow-md active:bg-[#153d2d] active:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 focus-visible:shadow-[0_0_0_3px_rgb(23_77_56_/_0.1)] disabled:bg-neutral-border disabled:text-text-tertiary disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
  secondary:
    "border border-neutral-border bg-white text-text-primary shadow-sm hover:bg-neutral-bg hover:border-neutral-border hover:shadow-md active:bg-[#e8e8e8] active:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 focus-visible:shadow-[0_0_0_3px_rgb(23_77_56_/_0.1)] disabled:border-neutral-border disabled:text-neutral-border disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
  destructive:
    "bg-error text-white shadow-sm hover:bg-[#5a1c1c] hover:shadow-md active:bg-[#3d1212] active:shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-error focus-visible:outline-offset-2 focus-visible:shadow-[0_0_0_3px_rgb(77_23_23_/_0.1)] disabled:bg-neutral-border disabled:text-text-tertiary disabled:cursor-not-allowed disabled:opacity-60 disabled:shadow-none",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-base",
};

export default function Button({
  href,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 ease-in-out",
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  );
}
