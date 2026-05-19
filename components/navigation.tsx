"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { signOut } from "@/lib/auth/actions";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { user, isAuthenticated, isTenantAdmin } = useAuth();

  const navItems = [
    { href: "/", label: "Inicio" },
    { href: "/buscar", label: "Buscar Talleres" },
    { href: "/como-funciona", label: "Cómo Funciona" },
    { href: "/para-talleres", label: "Para Talleres" },
  ];

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    try {
      const result = await signOut();
      if (result?.success && result?.redirectTo) {
        // Use router for client-side navigation
        router.push(result.redirectTo);
        router.refresh();
      } else if (result?.error) {
        console.error("Logout error:", result.error);
        setIsLoggingOut(false);
      }
    } catch (err) {
      console.error("Logout error:", err);
      setIsLoggingOut(false);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200 dark:bg-gray-900/80 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
              <span className="text-white font-bold text-xl" style={{ fontFamily: "Outfit, sans-serif" }}>T</span>
            </div>
            <span className="font-bold text-xl text-gray-900 dark:text-white group-hover:text-orange-500 transition-colors" style={{ fontFamily: "Outfit, sans-serif" }}>
              TuTaller
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-sm font-medium transition-colors hover:text-orange-500 ${
                  pathname === item.href
                    ? "text-orange-500"
                    : "text-gray-600 dark:text-gray-400"
                }`}
                style={{ fontFamily: "DM Sans, sans-serif" }}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                {isTenantAdmin && (
                  <Link
                    href="/admin"
                    className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  >
                    Panel Admin
                  </Link>
                )}
                <Link
                  href="/perfil"
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "DM Sans, sans-serif" }}
                >
                  Mi Perfil
                </Link>
                <button
                  onClick={handleSignOut}
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "DM Sans, sans-serif" }}
                >
                  Cerrar Sesión
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "DM Sans, sans-serif" }}
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/registro"
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors"
                  style={{ fontFamily: "DM Sans, sans-serif" }}
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {mobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-4 border-t border-gray-200 dark:border-gray-800">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block text-sm font-medium transition-colors hover:text-orange-500 ${
                  pathname === item.href
                    ? "text-orange-500"
                    : "text-gray-600 dark:text-gray-400"
                }`}
                style={{ fontFamily: "DM Sans, sans-serif" }}
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-4 space-y-3">
              {isAuthenticated ? (
                <>
                  {isTenantAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                      style={{ fontFamily: "DM Sans, sans-serif" }}
                    >
                      Panel Admin
                    </Link>
                  )}
                  <Link
                    href="/perfil"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  >
                    Mi Perfil
                  </Link>
                  <button
                    onClick={() => {
                      handleSignOut();
                      setMobileMenuOpen(false);
                    }}
                    className="block text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors w-full text-left"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  >
                    Cerrar Sesión
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-orange-500 transition-colors"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  >
                    Iniciar Sesión
                  </Link>
                  <Link
                    href="/registro"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors text-center"
                    style={{ fontFamily: "DM Sans, sans-serif" }}
                  >
                    Registrarse
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
