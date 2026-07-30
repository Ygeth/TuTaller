"use client";

import { ShoppingCart, X, Trash2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useCartStore } from "@/lib/booking/cart-store";

interface CartSidebarProps {
  slug: string;
}

export function CartSidebar({ slug }: CartSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { items, removeItem, getItemCount, getTotal } = useCartStore();
  const totalItems = getItemCount();
  const totalPrice = getTotal();

  return (
    <>
      {/* Botón flotante del carrito */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-full shadow-2xl transition-all duration-200 hover:scale-110 active:scale-95"
        aria-label="Abrir carrito"
      >
        <ShoppingCart className="w-6 h-6" />
        {totalItems > 0 && (
          <div className="absolute -top-1 -right-1 bg-neutral-900 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
            {totalItems}
          </div>
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-50 transition-opacity duration-200"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Panel lateral */}
      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-96 bg-white z-50 shadow-2xl transform transition-transform duration-300 ease-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-neutral-200">
            <h2 className="font-display font-bold text-xl text-neutral-900">
              Tu Carrito
            </h2>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-neutral-100 rounded-lg transition-colors"
              aria-label="Cerrar carrito"
            >
              <X className="w-5 h-5 text-neutral-600" />
            </button>
          </div>

          {/* Contenido del carrito */}
          <div className="flex-1 overflow-y-auto p-4">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center">
                <ShoppingCart className="w-16 h-16 text-neutral-300 mb-4" />
                <p className="font-body text-neutral-600 mb-2">
                  Tu carrito está vacío
                </p>
                <p className="font-body text-sm text-neutral-500">
                  Añade servicios para comenzar
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {items.map((item) => (
                  <div
                    key={item.catalog_item_id}
                    className="bg-neutral-50 rounded-xl p-3 border border-neutral-200"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h3 className="font-body font-semibold text-sm text-neutral-900 mb-1">
                          {item.title}
                        </h3>
                        {item.duration && (
                          <p className="font-body text-xs text-neutral-500">
                            {item.duration} min
                          </p>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        <span className="font-display font-bold text-orange-500">
                          {item.price.toFixed(2)}€
                        </span>
                        <button
                          onClick={() => removeItem(item.catalog_item_id)}
                          className="p-1 hover:bg-red-100 rounded transition-colors"
                          aria-label="Eliminar del carrito"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer con total y CTA */}
          {items.length > 0 && (
            <div className="border-t border-neutral-200 p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-body font-semibold text-neutral-700">
                  Total
                </span>
                <span className="font-display font-bold text-2xl text-orange-500">
                  {totalPrice.toFixed(2)}€
                </span>
              </div>
              <Link
                href={`/t/${slug}/reservar?services=${items.map(item => item.catalog_item_id).join(',')}`}
                onClick={() => setIsOpen(false)}
                className="block w-full bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 font-body font-semibold text-center rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
              >
                Reservar Cita
              </Link>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
