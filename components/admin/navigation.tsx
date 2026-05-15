"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";

interface AdminNavigationProps {
  children: ReactNode;
}

export default function AdminNavigation({ children }: AdminNavigationProps) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");

  // Don't render the public navigation when in admin routes
  if (isAdminRoute) {
    return null;
  }

  return <>{children}</>;
}
