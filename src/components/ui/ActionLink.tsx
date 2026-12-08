"use client";

import Link, { useLinkStatus, type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { Spinner } from "./Spinner";

interface ActionLinkProps
  extends LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
  children: ReactNode;
  /** Optional replacement content while Next.js is navigating to this link. */
  pendingChildren?: ReactNode;
  /** Where to render the default spinner when pendingChildren is omitted. */
  spinnerPlacement?: "start" | "end" | "replace";
  spinnerClassName?: string;
}

function ActionLinkInner({
  children,
  pendingChildren,
  spinnerPlacement,
  spinnerClassName,
}: {
  children: ReactNode;
  pendingChildren?: ReactNode;
  spinnerPlacement: "start" | "end" | "replace";
  spinnerClassName: string;
}) {
  const { pending } = useLinkStatus();

  if (!pending) {
    return <>{children}</>;
  }

  if (pendingChildren !== undefined) {
    return <>{pendingChildren}</>;
  }

  if (spinnerPlacement === "replace") {
    return <Spinner className={spinnerClassName} />;
  }

  return (
    <span className="inline-flex items-center justify-center gap-1.5 opacity-85">
      {spinnerPlacement === "start" ? <Spinner className={spinnerClassName} /> : null}
      {children}
      {spinnerPlacement === "end" ? <Spinner className={spinnerClassName} /> : null}
    </span>
  );
}

export function ActionLink({
  children,
  pendingChildren,
  spinnerPlacement = "start",
  spinnerClassName = "h-3.5 w-3.5",
  className = "",
  ...props
}: ActionLinkProps) {
  return (
    <Link
      {...props}
      className={`transition-all duration-100 active:scale-[0.97] active:opacity-85 ${className}`}
    >
      <ActionLinkInner
        pendingChildren={pendingChildren}
        spinnerPlacement={spinnerPlacement}
        spinnerClassName={spinnerClassName}
      >
        {children}
      </ActionLinkInner>
    </Link>
  );
}
