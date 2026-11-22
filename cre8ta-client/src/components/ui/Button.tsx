import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "gold" | "ghost" | "outline" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ButtonVariant | (string & {});
  size?: ButtonSize | "";
}

export const Button = ({
  children,
  variant = "primary",
  size = "",
  onClick,
  disabled = false,
  className = "",
  style,
  type = "button",
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={`btn btn-${variant} btn-${size || "md"} ${className}`.trim()}
    onClick={onClick}
    disabled={disabled}
    style={{
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? "not-allowed" : "pointer",
      ...style,
    }}
    {...props}
  >
    {children}
  </button>
);