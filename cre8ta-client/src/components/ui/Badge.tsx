import { type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export type BadgeVariant = "gray" | "pink" | "purple" | "gold" | "green" | "blue" | "red";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant | (string & {});
  icon?: IconName | (string & {});
}

export const Badge = ({ children, variant = "gray", icon }: BadgeProps) => (
  <span className={`badge badge-${variant}`}>
    {icon && <Icon name={icon} size={12} />}
    {children}
  </span>
);