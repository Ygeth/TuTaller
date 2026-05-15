"use client";

import Link from "next/link";
import { Clock, Wrench } from "lucide-react";
import { useState } from "react";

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

  return (
    <div
      className="group relative h-full cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Tarjeta principal */}
      <div className="relative h-full border-3 border-stone-800 bg-white p-0 transition-all duration-300 hover:shadow-2xl hover:scale-105">
        {/* Imagen o badge de categoría */}
        <div
          className={`relative aspect-video w-full overflow-hidden border-b-3 border-stone-800 ${
            image_url ? "bg-stone-900" : "bg-gradient-to-br from-stone-800 to-stone-900 flex items-center justify-center"
          }`}
        >
          {image_url ? (
            <>
              <img
                src={image_url}
                alt={title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
            </>
          ) : (
            <div className="text-6xl">{categoryIcons[category]}</div>
          )}

          {/* Badge de categoría */}
          <div className="absolute top-3 right-3 bg-amber-600 text-white px-3 py-1 border-2 border-stone-800 font-bold text-xs uppercase tracking-widest">
            {category === "service" && "Servicio"}
            {category === "package" && "Paquete"}
            {category === "extra" && "Extra"}
            {category === "material" && "Material"}
          </div>
        </div>

        {/* Contenido */}
        <div className="p-5 flex flex-col h-[calc(100%-theme(spacing.24))]">
          <div className="flex-grow">
            {/* Título */}
            <h3 className="font-['DM_Serif_Display'] text-2xl font-bold text-stone-900 mb-2 leading-tight">
              {title}
            </h3>

            {/* Descripción */}
            {description && (
              <p className="text-sm text-stone-600 mb-3 line-clamp-2 leading-relaxed">
                {description}
              </p>
            )}

            {/* Metadata */}
            <div className="space-y-2 mb-4">
              {duration && (
                <div className="flex items-center gap-2 text-xs text-stone-700">
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                  <span className="font-semibold">{duration} min aprox.</span>
                </div>
              )}

              {/* Paquete: ítems incluidos */}
              {category === "package" && included_items?.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-stone-700 uppercase tracking-wider">
                    <Wrench className="h-3.5 w-3.5 text-amber-600" />
                    Incluye
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {all_items
                      ?.filter((i) => included_items.includes(i.id))
                      ?.slice(0, 2)
                      ?.map((item) => (
                        <span
                          key={item.id}
                          className="text-[10px] bg-stone-100 text-stone-700 px-2 py-1 border border-stone-300 font-semibold"
                        >
                          {item.title}
                        </span>
                      ))}
                    {included_items.length > 2 && (
                      <span className="text-[10px] bg-stone-100 text-stone-700 px-2 py-1 border border-stone-300 font-semibold">
                        +{included_items.length - 2} más
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Pie de tarjeta: Precio y CTA */}
          <div className="border-t-2 border-stone-800 pt-4 space-y-3">
            <div className="flex justify-between items-baseline">
              <span className="text-xs uppercase tracking-widest font-bold text-stone-500">
                Precio
              </span>
              <span className="font-['DM_Serif_Display'] text-3xl font-bold text-amber-600">
                {price.toFixed(2)}€
              </span>
            </div>

            <Link
              href={`/t/${slug}/reservar?service=${id}`}
              className="block w-full bg-stone-900 text-white border-2 border-stone-900 px-4 py-3 font-bold text-sm uppercase tracking-widest text-center transition-all duration-300 hover:bg-amber-600 hover:border-amber-600 active:scale-95"
            >
              Reservar
            </Link>
          </div>
        </div>

        {/* Esquina decorativa (solo en hover) */}
        <div
          className={`absolute -top-2 -right-2 w-6 h-6 bg-amber-600 border-2 border-stone-800 transition-all duration-300 ${
            isHovered ? "opacity-100 scale-100" : "opacity-0 scale-75"
          }`}
        />
      </div>
    </div>
  );
}
