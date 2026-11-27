import type { ReactNode } from "react";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  align?: "left" | "center";
  headingLevel?: "h1" | "h2";
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Shared page intro used across the archive routes for consistent rhythm. */
export default function PageHeader({
  eyebrow,
  title,
  subtitle,
  align = "left",
  headingLevel = "h1",
  icon,
  children,
  className = "",
}: PageHeaderProps) {
  const Heading = headingLevel;

  return (
    <header className={`archive-header archive-header--${align} ${className}`}>
      <div className="archive-header__top">
        <span className="archive-eyebrow">{eyebrow}</span>
        {icon && <span className="archive-header__icon" aria-hidden="true">{icon}</span>}
      </div>
      <Heading className="archive-title">{title}</Heading>
      <div className="archive-divider" aria-hidden="true" />
      {subtitle && <p className="archive-subtitle">{subtitle}</p>}
      {children}
    </header>
  );
}
