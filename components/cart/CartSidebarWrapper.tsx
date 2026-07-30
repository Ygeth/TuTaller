"use client";

import { usePathname } from "next/navigation";
import { CartSidebar } from "./CartSidebar";

interface CartSidebarWrapperProps {
  slug: string;
}

export function CartSidebarWrapper({ slug }: CartSidebarWrapperProps) {
  const pathname = usePathname();
  
  // Don't show cart on /reservar pages
  if (pathname?.includes("/reservar")) {
    return null;
  }

  return <CartSidebar slug={slug} />;
}
