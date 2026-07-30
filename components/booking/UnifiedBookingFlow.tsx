// components/booking/UnifiedBookingFlow.tsx
"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/lib/booking/cart-store";
import { Database } from "@/types/database.types";
import { Plus, Minus, Trash2, Package, Wrench, Droplets, Layers, Calendar, Clock, ShoppingCart, ChevronRight, DollarSign } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { format, addMonths, subMonths } from "date-fns";
import { es } from "date-fns/locale";
import { CatalogCategory } from "@/types/booking";
import { TimeSlotModal } from "./TimeSlotModal";
import { BookingConfirmationModal } from "./BookingConfirmationModal";
import { useAuth } from "@/hooks/use-auth";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
type CatalogItem = Database["public"]["Tables"]["catalog_items"]["Row"];

interface UnifiedBookingFlowProps {
  tenant: Tenant;
  catalogItems: CatalogItem[];
  preSelectedServiceIds?: string[];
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

export function UnifiedBookingFlow({ tenant, catalogItems, preSelectedServiceIds = [] }: UnifiedBookingFlowProps) {
  const { user, profile } = useAuth();
  const { items, addItem, removeItem, updateQuantity, getTotal, getItemCount, setTenantId } = useCartStore();
  
  const [selectedCategory, setSelectedCategory] = useState<CatalogCategory | "all">("all");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [showTimeSlotModal, setShowTimeSlotModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"services" | "summary">("summary");
  const [monthAvailability, setMonthAvailability] = useState<Record<string, { available: boolean; limited: boolean }>>({});

  // Calculate total duration
  const totalDuration = items.reduce((sum, item) => sum + (item.duration || 0) * item.quantity, 0);

  // Initialize cart with tenant ID
  useEffect(() => {
    setTenantId(tenant.id);
  }, [tenant.id, setTenantId]);

  // Fetch month availability for visual indicators
  useEffect(() => {
    if (getItemCount() === 0) return;

    const fetchMonthAvailability = async () => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth() + 1;
      const daysInMonth = new Date(year, month, 0).getDate();
      const availability: Record<string, { available: boolean; limited: boolean }> = {};

      // Only fetch availability for the next 30 days to optimize performance
      const maxDaysToCheck = 30;
      let daysChecked = 0;

      for (let day = 1; day <= daysInMonth && daysChecked < maxDaysToCheck; day++) {
        const date = new Date(year, month - 1, day);
        
        // Skip past days
        if (date < today) {
          continue;
        }
        
        const dateStr = format(date, "yyyy-MM-dd");
        daysChecked++;
        
        try {
          const response = await fetch(
            `/api/t/${tenant.slug}/availability?date=${dateStr}&duration=${totalDuration}`
          );
          if (response.ok) {
            const data = await response.json();
            const hasAvailable = data.slots?.some((s: any) => s.status === "available");
            const hasLimited = data.slots?.some((s: any) => s.status === "limited");
            availability[dateStr] = {
              available: hasAvailable || hasLimited,
              limited: !hasAvailable && hasLimited,
            };
          }
        } catch (error) {
          // Silently fail for individual days
        }
      }

      setMonthAvailability(availability);
    };

    fetchMonthAvailability();
  }, [currentMonth, tenant.slug, totalDuration, getItemCount]);

  // Pre-load services from URL
  useEffect(() => {
    if (preSelectedServiceIds.length > 0 && catalogItems.length > 0 && items.length === 0) {
      preSelectedServiceIds.forEach((serviceId) => {
        const catalogItem = catalogItems.find((item) => item.id === serviceId);
        if (catalogItem) {
          addItem({
            catalog_item_id: catalogItem.id,
            title: catalogItem.title,
            description: catalogItem.description,
            price: catalogItem.price,
            category: catalogItem.category,
            duration: catalogItem.duration,
            image_url: catalogItem.image_url,
            quantity: 1,
          });
        }
      });
    }
  }, [preSelectedServiceIds, catalogItems, addItem, items.length]);

  const filteredItems = selectedCategory === "all"
    ? catalogItems
    : catalogItems.filter((item) => item.category === selectedCategory);

  const categories: (CatalogCategory | "all")[] = ["all", "service", "extra", "material", "package"];

  const handleAddToCart = (item: CatalogItem) => {
    addItem({
      catalog_item_id: item.id,
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      quantity: 1,
      image_url: item.image_url,
      duration: item.duration,
    });
  };

  const handleDateSelect = (date: Date | undefined) => {
    if (date && getItemCount() > 0) {
      setSelectedDate(date);
      setShowTimeSlotModal(true);
    } else if (date && getItemCount() === 0) {
      // Show toast or alert
      alert("Por favor, selecciona al menos un servicio antes de elegir una fecha");
    }
  };

  const handleTimeSlotSelect = (time: string) => {
    setSelectedTimeSlot(time);
    setShowTimeSlotModal(false);
    setShowConfirmationModal(true);
  };

  const isDaySelectable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-neutral-50 via-white to-neutral-100">
        {/* Header */}
        <div className="bg-white border-b border-neutral-200 shadow-sm sticky top-0 z-10">
          <div className="max-w-[1800px] mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display font-bold text-2xl text-neutral-900 mb-0.5">
                  Reserva tu cita
                </h1>
                <p className="font-body text-sm text-neutral-600">
                  {tenant.name} — Selecciona servicios y elige tu horario
                </p>
              </div>
              
              {/* Cart Summary Badge */}
              <div className="flex items-center gap-3">
                {getItemCount() > 0 && (
                  <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-lg px-3 py-2">
                    <ShoppingCart className="w-4 h-4 text-orange-600" />
                    <div className="text-right">
                      <p className="font-display font-semibold text-sm text-orange-900">
                        €{getTotal().toFixed(2)}
                      </p>
                      <p className="text-xs text-orange-600">
                        {getItemCount()} {getItemCount() === 1 ? 'servicio' : 'servicios'}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-[1800px] mx-auto px-4 py-6">
          <div className="grid lg:grid-cols-[1fr,380px] gap-6">
            {/* Left: Calendar (Main) */}
            <div className="space-y-4">
              {/* Calendar Card */}
              <div className="bg-white rounded-xl border border-neutral-200 shadow-md overflow-hidden">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="w-5 h-5" />
                    <h2 className="font-display font-bold text-xl">
                      Selecciona tu fecha
                    </h2>
                  </div>
                  <p className="font-body text-sm text-orange-100">
                    Elige el día que mejor te convenga para tu cita
                  </p>
                </div>

                <div className="p-6">
                  {getItemCount() === 0 ? (
                    <div className="text-center py-12">
                      <Calendar className="w-16 h-16 mx-auto mb-3 text-neutral-300" />
                      <p className="font-body text-base text-neutral-600 mb-1">
                        Primero selecciona servicios
                      </p>
                      <p className="font-body text-sm text-neutral-500">
                        Usa el panel lateral para añadir servicios a tu reserva
                      </p>
                    </div>
                  ) : (
                    <div className="calendar-custom">
                      <style jsx>{`
                        .calendar-custom :global(.rdp) {
                          --rdp-cell-size: 60px;
                          --rdp-accent-color: #f97316;
                        }
                        .calendar-custom :global(.rdp-months) {
                          justify-content: center;
                        }
                        .calendar-custom :global(.rdp-month) {
                          margin: 0;
                        }
                        .calendar-custom :global(.rdp-caption) {
                          display: flex;
                          justify-content: center;
                          align-items: center;
                          padding: 0.5rem 0;
                        }
                        .calendar-custom :global(.rdp-caption_label) {
                          font-family: 'Outfit', sans-serif;
                          font-weight: 700;
                          font-size: 1.125rem;
                          color: #171717;
                        }
                        .calendar-custom :global(.rdp-nav) {
                          position: absolute;
                          width: 100%;
                          display: flex;
                          justify-content: space-between;
                          padding: 0 0.5rem;
                        }
                        .calendar-custom :global(.rdp-nav_button) {
                          width: 2rem;
                          height: 2rem;
                          border-radius: 0.5rem;
                          transition: background-color 0.2s;
                        }
                        .calendar-custom :global(.rdp-nav_button:hover) {
                          background-color: #fed7aa;
                        }
                        .calendar-custom :global(.rdp-table) {
                          width: 100%;
                          border-collapse: collapse;
                          margin-top: 1rem;
                          margin-left: auto;
                          margin-right: auto;
                        }
                        .calendar-custom :global(.rdp-head_cell) {
                          color: #52525b;
                          font-family: 'DM Sans', sans-serif;
                          font-weight: 600;
                          font-size: 0.875rem;
                          text-transform: uppercase;
                          width: 60px;
                          padding: 0.5rem 0;
                        }
                        .calendar-custom :global(.rdp-cell) {
                          padding: 0.25rem;
                        }
                        .calendar-custom :global(.rdp-row) {
                          display: flex;
                          width: 100%;
                          margin-top: 0.5rem;
                          justify-content: center;
                        }
                        .calendar-custom :global(.rdp-day) {
                          width: 60px;
                          height: 60px;
                          border-radius: 0.75rem;
                          font-family: 'DM Sans', sans-serif;
                          font-weight: 500;
                          font-size: 1rem;
                          transition: all 0.2s;
                          cursor: pointer;
                          position: relative;
                        }
                        .calendar-custom :global(.rdp-day:hover:not(.rdp-day_disabled)) {
                          background-color: #fed7aa;
                          transform: scale(1.05);
                        }
                        .calendar-custom :global(.rdp-day_selected) {
                          background-color: #f97316 !important;
                          color: white !important;
                          font-weight: 700;
                          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                        }
                        .calendar-custom :global(.rdp-day_selected:hover) {
                          background-color: #ea580c !important;
                        }
                        .calendar-custom :global(.rdp-day_today:not(.rdp-day_selected)) {
                          background-color: #fed7aa;
                          color: #9a3412;
                          font-weight: 700;
                        }
                        .calendar-custom :global(.rdp-day_outside) {
                          color: #d4d4d8;
                          opacity: 0.3;
                        }
                        .calendar-custom :global(.rdp-day_disabled) {
                          background-color: #f4f4f5 !important;
                          color: #d4d4d8 !important;
                          opacity: 0.6;
                          cursor: not-allowed;
                        }
                        .calendar-custom :global(.rdp-day_disabled:hover) {
                          background-color: #f4f4f5 !important;
                          transform: none !important;
                        }
                        .calendar-custom :global(.day-available:not(.rdp-day_disabled)::after) {
                          content: '';
                          position: absolute;
                          bottom: 4px;
                          left: 50%;
                          transform: translateX(-50%);
                          width: 8px;
                          height: 3px;
                          background-color: #f97316;
                          border-radius: 2px;
                        }
                        .calendar-custom :global(.day-limited:not(.rdp-day_disabled)::after) {
                          content: '';
                          position: absolute;
                          bottom: 4px;
                          left: 50%;
                          transform: translateX(-50%);
                          width: 8px;
                          height: 3px;
                          background-color: #f59e0b;
                          border-radius: 2px;
                        }
                      `}</style>
                      <DayPicker
                        mode="single"
                        selected={selectedDate}
                        onSelect={handleDateSelect}
                        month={currentMonth}
                        onMonthChange={setCurrentMonth}
                        locale={es}
                        disabled={isDaySelectable}
                        modifiers={{
                          available: (date) => {
                            const dateStr = format(date, "yyyy-MM-dd");
                            return monthAvailability[dateStr]?.available && !monthAvailability[dateStr]?.limited || false;
                          },
                          limited: (date) => {
                            const dateStr = format(date, "yyyy-MM-dd");
                            return monthAvailability[dateStr]?.limited || false;
                          },
                        }}
                        modifiersClassNames={{
                          available: "day-available",
                          limited: "day-limited",
                        }}
                      />
                    </div>
                  )}
                </div>

                {getItemCount() > 0 && (
                  <div className="px-6 pb-6 space-y-3">
                    {/* Legend */}
                    <div className="flex flex-wrap gap-3 justify-center text-[11px]">
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-3 bg-orange-500 rounded" />
                        <span className="font-body text-neutral-500">Disponible</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-3 bg-amber-500 rounded" />
                        <span className="font-body text-neutral-500">Pocas plazas</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-3 bg-neutral-200 rounded" />
                        <span className="font-body text-neutral-500">Sin indicador</span>
                      </div>
                    </div>

                    {/* Next step hint */}
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <div className="flex items-start gap-2">
                        <div className="bg-orange-500 rounded-full p-1.5 flex-shrink-0">
                          <Clock className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="font-body font-semibold text-sm text-orange-900">
                            💡 Siguiente paso
                          </p>
                          <p className="font-body text-xs text-orange-800">
                            Haz clic en un día para ver los horarios disponibles
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Info Cards */}
              {getItemCount() > 0 && (
                <div className="grid md:grid-cols-3 gap-3">
                  <div className="bg-white rounded-lg border border-neutral-200 p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 rounded-lg p-1.5">
                        <ShoppingCart className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-body text-xs text-neutral-600">Servicios</p>
                        <p className="font-display font-bold text-xl text-neutral-900">{getItemCount()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg border border-neutral-200 p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 rounded-lg p-1.5">
                        <Clock className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-body text-xs text-neutral-600">Duración</p>
                        <p className="font-display font-bold text-xl text-neutral-900">{totalDuration} min</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg border border-neutral-200 p-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="bg-orange-100 rounded-lg p-1.5">
                        <DollarSign className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-body text-xs text-neutral-600">Total</p>
                        <p className="font-display font-bold text-xl text-orange-600">€{getTotal().toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right: Sidebar with Tabs */}
            <div className="space-y-4">
              {/* Tabs */}
              <div className="bg-white rounded-xl border border-neutral-200 shadow-md overflow-hidden">
                {/* Tab Headers */}
                <div className="flex border-b border-neutral-200">
                  <button
                    onClick={() => setActiveTab("summary")}
                    className={`flex-1 px-4 py-3 font-body text-sm font-semibold transition-all duration-200 ${
                      activeTab === "summary"
                        ? "bg-orange-500 text-white"
                        : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      <span>Resumen</span>
                      {getItemCount() > 0 && (
                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          activeTab === "summary" ? "bg-white text-orange-500" : "bg-orange-500 text-white"
                        }`}>
                          {getItemCount()}
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    onClick={() => setActiveTab("services")}
                    className={`flex-1 px-4 py-3 font-body text-sm font-semibold transition-all duration-200 ${
                      activeTab === "services"
                        ? "bg-orange-500 text-white"
                        : "bg-neutral-50 text-neutral-600 hover:bg-neutral-100"
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <Layers className="w-5 h-5" />
                      <span>Servicios</span>
                    </div>
                  </button>
                </div>

                {/* Tab Content */}
                <div className="p-3 max-h-[calc(100vh-220px)] overflow-y-auto">
                  {activeTab === "summary" ? (
                    /* Summary Tab */
                    <div className="space-y-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <h3 className="font-display font-bold text-sm text-neutral-900">
                          Tu Selección
                        </h3>
                      </div>

                      {items.length === 0 ? (
                        <div className="text-center py-6">
                          <ShoppingCart className="w-10 h-10 mx-auto mb-1.5 text-neutral-300" />
                          <p className="font-body text-sm text-neutral-600 mb-1.5">
                            Tu carrito está vacío
                          </p>
                          <button
                            onClick={() => setActiveTab("services")}
                            className="mt-2 px-3 py-1.5 text-sm bg-orange-500 hover:bg-orange-600 text-white font-body font-semibold rounded-lg transition-colors"
                          >
                            Ver Servicios
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="space-y-1.5">
                            {items.map((item) => (
                              <div
                                key={item.catalog_item_id}
                                className="bg-neutral-50 rounded-lg p-2 border border-neutral-200 hover:border-orange-300 transition-colors"
                              >
                                <div className="flex items-start justify-between mb-1">
                                  <div className="flex-1">
                                    <h4 className="font-body font-semibold text-sm text-neutral-900">
                                      {item.title}
                                    </h4>
                                    <p className="font-body text-xs text-neutral-600">
                                      {item.quantity} × €{item.price.toFixed(2)}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="font-display font-bold text-sm text-neutral-900">
                                      €{(item.price * item.quantity).toFixed(2)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center justify-between pt-1.5 border-t border-neutral-200">
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => updateQuantity(item.catalog_item_id, item.quantity - 1)}
                                      className="w-5 h-5 rounded-lg bg-white border border-neutral-300 hover:border-orange-500 hover:bg-orange-50 flex items-center justify-center transition-all"
                                    >
                                      <Minus className="w-2 h-2" />
                                    </button>
                                    <span className="font-body font-semibold text-sm w-6 text-center">
                                      {item.quantity}
                                    </span>
                                    <button
                                      onClick={() => updateQuantity(item.catalog_item_id, item.quantity + 1)}
                                      className="w-5 h-5 rounded-lg bg-white border border-neutral-300 hover:border-orange-500 hover:bg-orange-50 flex items-center justify-center transition-all"
                                    >
                                      <Plus className="w-2 h-2" />
                                    </button>
                                  </div>
                                  <button
                                    onClick={() => removeItem(item.catalog_item_id)}
                                    className="text-red-500 hover:text-red-600 transition-colors p-1"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="border-t border-neutral-200 pt-2 mt-2 space-y-1.5">
                            <div className="flex justify-between font-body text-xs text-neutral-600">
                              <span>Duración estimada</span>
                              <span className="font-semibold">{totalDuration} min</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="font-display font-bold text-sm text-neutral-900">Total</span>
                              <span className="font-display font-bold text-lg text-orange-600">
                                €{getTotal().toFixed(2)}
                              </span>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ) : (
                    /* Services Tab */
                    <div className="space-y-2">
                      <div>
                        <h3 className="font-display font-bold text-sm text-neutral-900 mb-2">
                          Catálogo de Servicios
                        </h3>
                        
                        {/* Category Filters */}
                        <div className="flex flex-wrap gap-1 mb-2">
                          {categories.map((category) => {
                            const Icon = category === "all" ? Layers : categoryIcons[category];
                            return (
                              <button
                                key={category}
                                onClick={() => setSelectedCategory(category)}
                                className={`flex items-center gap-1 px-2 py-1 rounded-lg font-body text-xs font-medium transition-all duration-200 ${
                                  selectedCategory === category
                                    ? "bg-orange-500 text-white shadow-md"
                                    : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                                }`}
                              >
                                <Icon className="w-2.5 h-2.5" />
                                {category === "all" ? "Todos" : categoryNames[category]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Services List */}
                      <div className="space-y-1.5">
                        {filteredItems.map((item) => {
                          const isInCart = items.some((i) => i.catalog_item_id === item.id);
                          const cartItem = items.find((i) => i.catalog_item_id === item.id);
                          const Icon = categoryIcons[item.category];

                          return (
                            <div
                              key={item.id}
                              className={`bg-neutral-50 rounded-lg border transition-all duration-200 ${
                                isInCart
                                  ? "border-orange-500 shadow-md"
                                  : "border-neutral-200 hover:border-orange-300"
                              }`}
                            >
                              <div className="p-2">
                                <div className="flex items-start gap-1.5">
                                  <div className="flex-1">
                                    <div className="flex items-center gap-1 mb-0.5">
                                      <Icon className="w-2.5 h-2.5 text-orange-500" />
                                      <span className="text-xs font-body font-semibold text-orange-600 uppercase">
                                        {categoryNames[item.category]}
                                      </span>
                                    </div>
                                    <h4 className="font-body font-semibold text-sm text-neutral-900 mb-0.5">
                                      {item.title}
                                    </h4>
                                    {item.description && (
                                      <p className="font-body text-xs text-neutral-600 line-clamp-1 mb-1">
                                        {item.description}
                                      </p>
                                    )}
                                    <div className="flex items-center gap-1.5">
                                      <p className="font-display font-bold text-sm text-neutral-900">
                                        €{item.price.toFixed(2)}
                                      </p>
                                      {item.duration && (
                                        <p className="font-body text-xs text-neutral-500 flex items-center gap-0.5">
                                          <Clock className="w-2 h-2" />
                                          {item.duration} min
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {isInCart && cartItem ? (
                                  <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-neutral-200">
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        onClick={() => updateQuantity(item.id, cartItem.quantity - 1)}
                                        className="w-5 h-5 rounded-lg bg-white border border-neutral-300 hover:border-orange-500 flex items-center justify-center transition-all"
                                      >
                                        <Minus className="w-2 h-2" />
                                      </button>
                                      <span className="font-body font-semibold text-sm w-6 text-center">
                                        {cartItem.quantity}
                                      </span>
                                      <button
                                        onClick={() => updateQuantity(item.id, cartItem.quantity + 1)}
                                        className="w-5 h-5 rounded-lg bg-white border border-neutral-300 hover:border-orange-500 flex items-center justify-center transition-all"
                                      >
                                        <Plus className="w-2 h-2" />
                                      </button>
                                    </div>
                                    <button
                                      onClick={() => removeItem(item.id)}
                                      className="text-red-500 hover:text-red-600 transition-colors"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleAddToCart(item)}
                                    className="w-full mt-1.5 bg-orange-500 hover:bg-orange-600 text-white font-body text-sm font-semibold py-1 rounded-lg transition-all flex items-center justify-center gap-1"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                    Añadir
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}

                        {filteredItems.length === 0 && (
                          <div className="text-center py-6">
                            <Package className="w-10 h-10 mx-auto mb-2 text-neutral-300" />
                            <p className="font-body text-xs text-neutral-500">
                              No hay servicios en esta categoría
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showTimeSlotModal && selectedDate && (
        <TimeSlotModal
          tenantSlug={tenant.slug}
          selectedDate={selectedDate}
          onSelectTime={handleTimeSlotSelect}
          onClose={() => setShowTimeSlotModal(false)}
        />
      )}

      {showConfirmationModal && selectedDate && selectedTimeSlot && (
        <BookingConfirmationModal
          tenant={tenant}
          selectedDate={selectedDate}
          selectedTime={selectedTimeSlot}
          cartItems={items}
          total={getTotal()}
          user={user}
          profile={profile}
          onClose={() => setShowConfirmationModal(false)}
          onConfirm={() => {
            // Handle booking confirmation
            console.log("Booking confirmed");
          }}
        />
      )}
    </>
  );
}
