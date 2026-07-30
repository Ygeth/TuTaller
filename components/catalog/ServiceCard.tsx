"use client";

import Link from "next/link";
import { Clock, Wrench } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/lib/booking/cart-store";

interface ServiceCardProps {
  id: string;
  title: string;
  price: number;
  duration?: number;
  description?: string;
  image_url?: string;
  category: "service" | "extra" | "material" | "package";
  included_items?: any[];
  all_items?: any[];
  slug: string;
}

const categoryIcons: Record<string, React.ReactNode> = {
  service: "⚙️",
  package: "📦",
  extra: "✨",
  material: "🧴",
};

export function ServiceCard({
  id,
  title,
  price,
  duration,
  description,
  image_url,
  category,
  included_items,
  all_items,
  slug,
}: ServiceCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const { addItem } = useCartStore();

  const handleAddToCart = () => {
    addItem({
      catalog_item_id: id,
      title,
      description: description || null,
      price,
      category,
      duration: duration || null,
      image_url: image_url || null,
      quantity: 1,
    });
  };

  return (
    <div
      className="group relative h-full cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Tarjeta principal */}
      <div className="relative h-full bg-white rounded-2xl border border-neutral-200 overflow-hidden transition-all duration-200 hover:shadow-lg hover:border-orange-500">
        {/* Imagen o badge de categoría */}
        <div
          className={`relative h-32 w-full overflow-hidden ${
            image_url ? "bg-neutral-900" : "bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center"
          }`}
        >
          {image_url ? (
            <>
              <img
                src={image_url}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-200" />
            </>
          ) : (
            <div className="text-4xl">{categoryIcons[category]}</div>
          )}

          {/* Badge de categoría */}
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded-md font-body font-semibold text-[10px] uppercase tracking-wide">
            {category === "service" && "Servicio"}
            {category === "package" && "Paquete"}
            {category === "extra" && "Extra"}
            {category === "material" && "Material"}
          </div>
        </div>

        {/* Contenido */}
        <div className="p-4 flex flex-col">
          <div className="flex-grow">
            {/* Título */}
            <h3 className="font-display font-semibold text-lg text-neutral-900 mb-1.5 leading-tight line-clamp-2">
              {title}
            </h3>

            {/* Descripción */}
            {description && (
              <p className="font-body text-xs text-neutral-600 mb-2 line-clamp-2">
                {description}
              </p>
            )}

            {/* Metadata */}
            <div className="space-y-1.5 mb-3">
              {duration && (
                <div className="flex items-center gap-1.5 text-[11px] text-neutral-600">
                  <Clock className="h-3 w-3 text-orange-500" />
                  <span className="font-body font-medium">{duration} min</span>
                </div>
              )}

              {/* Paquete: ítems incluidos */}
              {category === "package" && included_items && included_items.length > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-body font-semibold text-neutral-700 uppercase tracking-wide">
                    <Wrench className="h-3 w-3 text-orange-500" />
                    Incluye
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {all_items
                      ?.filter((i) => included_items.includes(i.id))
                      ?.slice(0, 2)
                      ?.map((item) => (
                        <span
                          key={item.id}
                          className="text-[10px] bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded font-body font-medium"
                        >
                          {item.title}
                        </span>
                      ))}
                    {included_items.length > 2 && (
                      <span className="text-[10px] bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded font-body font-medium">
                        +{included_items.length - 2} más
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pie de tarjeta: Precio y CTA */}
          <div className="border-t border-neutral-200 pt-3 mt-3 space-y-2">
            <div className="flex justify-between items-baseline">
              <span className="text-[10px] uppercase tracking-wide font-body font-semibold text-neutral-500">
                Precio
              </span>
              <span className="font-display text-2xl font-bold text-orange-500">
                {price.toFixed(2)}€
              </span>
            </div>

            <button
              onClick={handleAddToCart}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 font-body font-semibold text-sm text-center rounded-lg transition-all duration-200 active:scale-95"
            >
              Añadir al carrito
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
