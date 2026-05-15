// app/admin/layout.tsx
"use client";
import { useAuth } from "@/hooks/use-auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Package, Calendar, Users, Settings, Menu, X, Wrench } from "lucide-react";
import Link from "next/link";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isTenantAdmin, loading, isAuthenticated, tenantId } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    } else if (!loading && !isTenantAdmin) {
      router.push("/"); 
    }
  }, [loading, isAuthenticated, isTenantAdmin, router]);

  if (loading || !isTenantAdmin) {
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
    { href: "/admin/citas", label: "Citas", icon: Calendar, disabled: true },
    { href: "/admin/clientes", label: "Clientes", icon: Users, disabled: true },
    { href: "/admin/configuracion", label: "Configuración", icon: Settings, disabled: true },
  ];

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
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 transform transition-transform duration-300 ease-in-out
        lg:relative lg:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
        bg-[#0f172a] border-r border-neutral-800
      `}>
        <div className="flex flex-col h-full">
          {/* Logo/Brand Section */}
          <div className="p-6 border-b border-neutral-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
                <Wrench className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg text-white">TuTaller</h1>
                <p className="font-body text-xs text-neutral-400">Panel de Administración</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                    font-body font-medium text-sm
                    ${item.disabled
                      ? 'text-neutral-600 cursor-not-allowed opacity-50'
                      : isActive
                        ? 'bg-orange-500 text-white shadow-lg'
                        : 'text-neutral-300 hover:bg-neutral-800 hover:text-white'
                    }
                  `}
                  {...(item.disabled && { onClick: (e) => e.preventDefault() })}
                >
                  <Icon className="h-5 w-5" />
                  <span>{item.label}</span>
                  {item.disabled && (
                    <span className="ml-auto text-xs text-neutral-500">Próximamente</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-neutral-800">
            <div className="text-xs text-neutral-500 font-body">
              <p>© 2026 TuTaller</p>
              <p className="mt-1">v1.0.0</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-0">
        <div className="p-4 lg:p-8">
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
