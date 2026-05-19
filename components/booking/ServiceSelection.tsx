// components/booking/ServiceSelection.tsx
"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/booking/cart-store";
import { CartItem, CatalogCategory } from "@/types/booking";
import { Plus, Minus, Trash2, Package, Wrench, Droplets, Layers } from "lucide-react";
import { Database } from "@/types/database.types";

type CatalogItem = Database["public"]["Tables"]["catalog_items"]["Row"];

interface ServiceSelectionProps {
  catalogItems: CatalogItem[];
  onNext: () => void;
  onStepChange: (step: "services" | "datetime" | "contact" | "confirm") => void;
}

const categoryIcons: Record<CatalogCategory, any> = {
  service: Wrench,
  extra: Layers,
  material: Droplets,
  package: Package,
};

const categoryNames: Record<CatalogCategory, string> = {
  service: "Servicios",
  extra: "Extras",
  material: "Materiales",
  package: "Paquetes",
};

export function ServiceSelection({ catalogItems, onNext, onStepChange }: ServiceSelectionProps) {
  const { items, addItem, removeItem, updateQuantity, getTotal, getItemCount } = useCartStore();
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory | "all">("all");

  const filteredItems =
    selectedCategory === "all"
      ? catalogItems
      : catalogItems.filter((item) => item.category === selectedCategory);

  const categories: (CatalogCategory | "all")[] = ["all", "service", "extra", "material", "package"];

  const handleAddToCart = (item: CatalogItem) => {
    const cartItem: CartItem = {
      catalog_item_id: item.id,
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      quantity: 1,
      image_url: item.image_url,
      duration: item.duration,
    };
    addItem(cartItem);
  };

  const handleRemoveFromCart = (catalogItemId: string) => {
    removeItem(catalogItemId);
  };

  const handleUpdateQuantity = (catalogItemId: string, quantity: number) => {
    updateQuantity(catalogItemId, quantity);
  };

  const handleContinue = () => {
    if (getItemCount() > 0) {
      onNext();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-[600px]">
      {/* Left Panel - Catalog */}
      <div className="flex-1 p-8 border-r border-slate-200">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => {
            const Icon = category === "all" ? Layers : categoryIcons[category];
            return (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                  selectedCategory === category
                    ? "bg-slate-900 text-white shadow-lg"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                <Icon className="w-4 h-4" />
                {category === "all" ? "Todos" : categoryNames[category]}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isInCart = items.some((i) => i.catalog_item_id === item.id);
            const cartItem = items.find((i) => i.catalog_item_id === item.id);
            const Icon = categoryIcons[item.category];

            return (
              <div
                key={item.id}
                className={`bg-white border rounded-xl overflow-hidden transition-all duration-200 hover:shadow-lg ${
                  isInCart ? "border-amber-500 ring-2 ring-amber-200" : "border-slate-200"
                }`}
              >
                {item.image_url && (
                  <div className="h-32 bg-slate-100 relative overflow-hidden">
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Icon className="w-4 h-4 text-slate-400" />
                        <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                          {categoryNames[item.category]}
                        </span>
                      </div>
                      <h3 className="font-semibold text-slate-900">{item.title}</h3>
                      {item.description && (
                        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">
                        €{item.price.toFixed(2)}
                      </p>
                      {item.duration && (
                        <p className="text-xs text-slate-400">{item.duration} min</p>
                      )}
                    </div>
                  </div>

                  {isInCart && cartItem ? (
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, cartItem.quantity - 1)}
                          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-medium text-slate-900 w-8 text-center">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, cartItem.quantity + 1)}
                          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item.id)}
                        className="text-red-500 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCart(item)}
                      className="w-full mt-3 bg-amber-500 hover:bg-amber-600 text-white font-medium py-2 rounded-lg transition-colors"
                    >
                      Añadir
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12 text-slate-400">
            <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No hay servicios en esta categoría</p>
          </div>
        )}
      </div>

      {/* Right Panel - Cart Sidebar */}
      <div className="w-full lg:w-96 bg-slate-50 p-6 flex flex-col">
        <h2 className="text-xl font-bold text-slate-900 mb-4" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Tu Carrito
        </h2>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
            <Package className="w-16 h-16 mb-4 opacity-50" />
            <p>Tu carrito está vacío</p>
            <p className="text-sm mt-1">Añade servicios para continuar</p>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto space-y-3 mb-4">
              {items.map((item) => (
                <div
                  key={item.catalog_item_id}
                  className="bg-white rounded-lg p-3 shadow-sm border border-slate-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium text-slate-900 text-sm">{item.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">
                        {item.quantity} × €{item.price.toFixed(2)}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">
                        €{(item.price * item.quantity).toFixed(2)}
                      </p>
                      <button
                        onClick={() => handleRemoveFromCart(item.catalog_item_id)}
                        className="text-red-500 hover:text-red-600 transition-colors mt-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Subtotal</span>
                <span>€{getTotal().toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold text-slate-900">
                <span>Total</span>
                <span className="text-amber-600">€{getTotal().toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={handleContinue}
              disabled={getItemCount() === 0}
              className="w-full mt-4 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-colors"
              style={{ fontFamily: 'Oswald, sans-serif' }}
            >
              Continuar ({getItemCount()} {getItemCount() === 1 ? 'servicio' : 'servicios'})
            </button>
          </>
        )}
      </div>
    </div>
  );
}
