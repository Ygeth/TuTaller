"use client";

import { useAuth } from "@/hooks/use-auth";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface WorkshopCTAProps {
  variant?: "primary" | "secondary";
  className?: string;
}

export function WorkshopCTA({ variant = "primary", className = "" }: WorkshopCTAProps) {
  const { isAuthenticated, isWorkshopOwner, tenantId, loading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (!mounted || loading) return;

    if (isAuthenticated) {
      e.preventDefault();
      
      if (isWorkshopOwner && !tenantId) {
        // Workshop owner without tenant -> go to onboarding
        router.push("/admin/onboarding");
      } else if (isWorkshopOwner && tenantId) {
        // Workshop owner with tenant -> go to admin
        router.push("/admin");
      } else {
        // Regular customer trying to access workshop features -> redirect to registration as workshop
        router.push("/registro?type=workshop");
      }
    }
    // If not authenticated, let the Link handle navigation to /registro?type=workshop
  };

  const baseClasses = variant === "primary"
    ? "flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-display font-semibold text-lg transition-colors shadow-lg hover:shadow-xl"
    : "inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white hover:bg-neutral-50 text-orange-600 font-display font-semibold text-lg transition-colors shadow-lg";

  if (loading || !mounted) {
    return (
      <div className={`${baseClasses} ${className} opacity-50 cursor-not-allowed`}>
        Cargando...
      </div>
    );
  }

  return (
    <Link
      href="/registro?type=workshop"
      onClick={handleClick}
      className={`${baseClasses} ${className}`}
    >
      {isAuthenticated && isWorkshopOwner && tenantId ? "Ir al Panel" : "Empezar Gratis"}
      <ArrowRight className="h-5 w-5" />
    </Link>
  );
}
