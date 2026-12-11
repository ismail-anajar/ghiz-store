import React from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
  children?: React.ReactNode;
}

export default function PageHeader({
  eyebrow,
  title,
  description,
  className,
  children,
}: PageHeaderProps) {
  return (
    <header className={cn("border-b-2 border-foreground pb-8", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-h1 font-extrabold tracking-tight">
        {title}
      </h1>
      {description && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {description}
        </p>
      )}
      {children}
    </header>
  );
}
