"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/booking/cart-store";

interface ReserveButtonProps {
  slug: string;
  variant?: "primary" | "secondary";
  className?: string;
  children?: React.ReactNode;
}

export function ReserveButton({ 
  slug, 
  variant = "primary",
  className = "",
  children = "Reservar Cita"
}: ReserveButtonProps) {
  const { items } = useCartStore();
  
  const href = items.length > 0 
    ? `/t/${slug}/reservar?services=${items.map((item) => item.catalog_item_id).join(',')}`
    : `/t/${slug}/reservar`;

  const baseStyles = "inline-flex items-center gap-2 font-body font-semibold text-sm rounded-xl shadow-md hover:shadow-lg transition-all duration-200";
  
  const variantStyles = variant === "primary"
    ? "bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5"
    : "bg-neutral-900 hover:bg-orange-500 text-white px-6 py-3";

  return (
    <Link
      href={href}
      className={`${baseStyles} ${variantStyles} ${className}`}
    >
      {children}
      <ArrowRight className="w-4 h-4" />
    </Link>
  );
}
