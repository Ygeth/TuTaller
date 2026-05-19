// app/admin/layout.tsx
"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, Calendar, Users, Settings, Menu, X, Wrench, ChevronRight, ChevronLeft, Receipt } from "lucide-react";
import Link from "next/link";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isTenantAdmin, loading, isAuthenticated, tenantId } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [sidebarHovered, setSidebarHovered] = useState(false);

  // Allow access to onboarding page even without tenant
  const isOnboarding = pathname === "/admin/onboarding";

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    } else if (!loading && !isTenantAdmin && !isOnboarding) {
      router.push("/"); 
    }
  }, [loading, isAuthenticated, isTenantAdmin, isOnboarding, router]);

  if (loading || (!isTenantAdmin && !isOnboarding)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-900">
        <div className="animate-pulse flex flex-col items-center gap-3">
          <Wrench className="h-8 w-8 text-orange-500" />
          <span className="font-body text-neutral-600 dark:text-neutral-400">Cargando...</span>
        </div>
      </div>
    );
  }

  const navItems = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/catalogo", label: "Catálogo", icon: Package },
    { href: "/admin/calendario", label: "Calendario", icon: Calendar },
    { href: "/admin/citas", label: "Citas", icon: Calendar },
    { href: "/admin/facturas", label: "Facturas", icon: Receipt },
    { href: "/admin/clientes", label: "Clientes", icon: Users, disabled: true },
    { href: "/admin/configuracion", label: "Configuración", icon: Settings },
  ];

  const isSidebarExpanded = sidebarExpanded || sidebarHovered;

  return (
    <div className="flex min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Mobile menu button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-white dark:bg-neutral-800 shadow-lg border border-neutral-200 dark:border-neutral-700"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 transform transition-all duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${mobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}
          ${isSidebarExpanded ? 'lg:w-64' : 'lg:w-16'}
          bg-[#0f172a] border-r border-neutral-800
        `}
        onMouseEnter={() => setSidebarHovered(true)}
        onMouseLeave={() => setSidebarHovered(false)}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Brand Section */}
          <div className="h-16 border-b border-neutral-800 flex items-center justify-center lg:justify-start lg:px-4">
            <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center flex-shrink-0">
              <Wrench className="h-5 w-5 text-white" />
            </div>
            {isSidebarExpanded && (
              <div className="ml-3 overflow-hidden">
                <h1 className="font-display font-bold text-sm text-white whitespace-nowrap">TuTaller</h1>
                <p className="font-body text-[10px] text-neutral-400 whitespace-nowrap">Admin</p>
              </div>
            )}
          </div>

          {/* Navigation */}
          <TooltipProvider delayDuration={0}>
            <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                const navLink = (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`
                      flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                      font-body font-medium text-xs
                      ${item.disabled
                        ? 'text-neutral-600 cursor-not-allowed opacity-50'
                        : isActive
                          ? 'bg-orange-500 text-white'
                          : 'text-neutral-400 hover:bg-neutral-800 hover:text-white'
                      }
                    `}
                    {...(item.disabled && { onClick: (e) => e.preventDefault() })}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {isSidebarExpanded && (
                      <>
                        <span className="whitespace-nowrap">{item.label}</span>
                        {item.disabled && (
                          <span className="ml-auto text-[10px] text-neutral-500">Próx.</span>
                        )}
                      </>
                    )}
                  </Link>
                );

                if (!isSidebarExpanded && !item.disabled) {
                  return (
                    <Tooltip key={item.href}>
                      <TooltipTrigger asChild>{navLink}</TooltipTrigger>
                      <TooltipContent side="right" className="bg-neutral-900 text-white border-neutral-800">
                        {item.label}
                      </TooltipContent>
                    </Tooltip>
                  );
                }
                return navLink;
              })}
            </nav>
          </TooltipProvider>

          {/* Sidebar Toggle & Footer */}
          <div className="p-2 border-t border-neutral-800">
            {/* Toggle button for desktop */}
            <button
              onClick={() => setSidebarExpanded(!sidebarExpanded)}
              className="hidden lg:flex w-full items-center justify-center p-2 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors"
              aria-label="Toggle sidebar"
            >
              {isSidebarExpanded ? (
                <ChevronLeft className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
            {isSidebarExpanded && (
              <div className="mt-2 text-[10px] text-neutral-500 font-body text-center">
                © 2026 TuTaller
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0">
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}
