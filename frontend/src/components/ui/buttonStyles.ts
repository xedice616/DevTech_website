import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

// The slanted shape, colours and states live in styles/shell.css (.btn); they follow the surface's tokens.
const VARIANTS: Record<ButtonVariant, string> = {
  primary: "btn--primary",
  secondary: "btn--secondary",
  ghost: "btn--ghost",
};

// Both sizes meet the 44×44px touch-target rule.
const SIZES: Record<ButtonSize, string> = {
  md: "min-h-11 px-6 text-[0.9375rem]",
  lg: "min-h-13 px-8 text-base",
};

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/** Button classes, shared by <button> and links styled as buttons. */
export function buttonClasses({ variant = "primary", size = "md", fullWidth, className }: ButtonStyleOptions = {}) {
  return cn("btn", VARIANTS[variant], SIZES[size], fullWidth && "w-full", className);
}
