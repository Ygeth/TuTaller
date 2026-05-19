// app/admin/citas/crear/page.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createManualAppointment, searchUsers } from "@/lib/appointments/actions";
import { getCatalogItems } from "@/lib/catalog/actions";
import { ArrowLeft, Plus, Trash2, Calendar, Clock, User, Car, Package, CreditCard, FileText, Search as SearchIcon, X } from "lucide-react";
import Link from "next/link";

type CatalogItem = {
  id: string;
  title: string;
  price: number;
  category: string;
  is_active: boolean;
};

type CartItem = {
  catalog_item_id: string;
  title: string;
  quantity: number;
  unit_price: number;
};

type UserProfile = {
  id: string;
  display_name: string | null;
  email: string;
  phone: string | null;
};

export default function CreateAppointmentPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [catalogItems, setCatalogItems] = useState<CatalogItem[]>([]);
  const [bookingType, setBookingType] = useState<"registered" | "guest">("guest");
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userSearchResults, setUserSearchResults] = useState<UserProfile[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [searchingUsers, setSearchingUsers] = useState(false);
  const [formData, setFormData] = useState({
    guest_name: "",
    guest_email: "",
    guest_phone: "",
    date_time: "",
    slot: "",
    car_info: "",
    notes: "",
    payment_method: "cash" as "cash" | "online",
  });
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    loadCatalogItems();
  }, []);

  useEffect(() => {
    if (userSearchQuery.length >= 2) {
      handleUserSearch(userSearchQuery);
    } else {
      setUserSearchResults([]);
    }
  }, [userSearchQuery]);

  useEffect(() => {
    // Clear selected user when switching booking types
    if (bookingType === "guest") {
      setSelectedUser(null);
      setUserSearchQuery("");
      setUserSearchResults([]);
    }
  }, [bookingType]);

  async function handleUserSearch(query: string) {
    try {
      setSearchingUsers(true);
      const results = await searchUsers(query);
      setUserSearchResults(results);
    } catch (error) {
      console.error("Error searching users:", error);
    } finally {
      setSearchingUsers(false);
    }
  }

  async function loadCatalogItems() {
    try {
      const items = await getCatalogItems();
      setCatalogItems(items.filter((i) => i.is_active));
    } catch (error) {
      console.error("Error loading catalog:", error);
    }
  }

  function addToCart(item: CatalogItem) {
    const existing = cart.find((c) => c.catalog_item_id === item.id);
    if (existing) {
      setCart(
        cart.map((c) =>
          c.catalog_item_id === item.id
            ? { ...c, quantity: c.quantity + 1 }
            : c
        )
      );
    } else {
      setCart([
        ...cart,
        {
          catalog_item_id: item.id,
          title: item.title,
          quantity: 1,
          unit_price: item.price,
        },
      ]);
    }
  }

  function removeFromCart(catalogItemId: string) {
    setCart(cart.filter((c) => c.catalog_item_id !== catalogItemId));
  }

  function updateQuantity(catalogItemId: string, quantity: number) {
    if (quantity <= 0) {
      removeFromCart(catalogItemId);
    } else {
      setCart(
        cart.map((c) =>
          c.catalog_item_id === catalogItemId ? { ...c, quantity } : c
        )
      );
    }
  }

  function getCartTotal() {
    return cart.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (cart.length === 0) {
      alert("Añade al menos un servicio al carrito");
      return;
    }

    if (bookingType === "registered" && !selectedUser) {
      alert("Selecciona un cliente registrado");
      return;
    }

    try {
      setLoading(true);
      const result = await createManualAppointment({
        booking_type: bookingType,
        user_id: bookingType === "registered" ? selectedUser?.id : undefined,
        guest_name: bookingType === "guest" ? formData.guest_name : undefined,
        guest_email: bookingType === "guest" ? formData.guest_email : undefined,
        guest_phone: bookingType === "guest" ? formData.guest_phone : undefined,
        date_time: formData.date_time,
        slot: formData.slot,
        car_info: formData.car_info || undefined,
        items: cart,
        notes: formData.notes || undefined,
        payment_method: formData.payment_method,
      });

      if (result.success) {
        router.push(`/admin/citas/${result.appointmentId}`);
      }
    } catch (error) {
      console.error("Error creating appointment:", error);
      alert("Error al crear la cita");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/admin/citas"
          className="p-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="flex-1">
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Crear Cita Manual
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400 mt-1">
            Añade una nueva cita manualmente
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Booking Type */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-orange-500" />
              Tipo de Reserva
            </h2>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setBookingType("guest")}
                className={`flex-1 p-4 rounded-xl border-2 transition-colors ${
                  bookingType === "guest"
                    ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
                    : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600"
                }`}
              >
                <p className="font-display font-semibold text-neutral-900 dark:text-white">
                  Invitado
                </p>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                  Cliente sin cuenta
                </p>
              </button>
              <button
                type="button"
                onClick={() => setBookingType("registered")}
                className={`flex-1 p-4 rounded-xl border-2 transition-colors ${
                  bookingType === "registered"
                    ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
                    : "border-neutral-200 dark:border-neutral-700 hover:border-neutral-300 dark:hover:border-neutral-600"
                }`}
              >
                <p className="font-display font-semibold text-neutral-900 dark:text-white">
                  Registrado
                </p>
                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                  Cliente con cuenta
                </p>
              </button>
            </div>
          </div>

          {/* Guest Information */}
          {bookingType === "guest" && (
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-orange-500" />
                Información del Cliente
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.guest_name}
                    onChange={(e) => setFormData({ ...formData, guest_name: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.guest_email}
                    onChange={(e) => setFormData({ ...formData, guest_email: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={formData.guest_phone}
                    onChange={(e) => setFormData({ ...formData, guest_phone: e.target.value })}
                    className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Registered User Search */}
          {bookingType === "registered" && (
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-orange-500" />
                Cliente Registrado
              </h2>
              <div className="space-y-4">
                {!selectedUser ? (
                  <>
                    <div className="relative">
                      <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                      <input
                        type="text"
                        placeholder="Buscar por email, nombre o teléfono..."
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      {searchingUsers && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-orange-500"></div>
                        </div>
                      )}
                    </div>
                    {userSearchResults.length > 0 && (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {userSearchResults.map((user) => (
                          <button
                            key={user.id}
                            type="button"
                            onClick={() => {
                              setSelectedUser(user);
                              setUserSearchQuery("");
                              setUserSearchResults([]);
                            }}
                            className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-left"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="font-body font-medium text-neutral-900 dark:text-white">
                                  {user.display_name || user.email}
                                </p>
                                <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                                  {user.email}
                                </p>
                                {user.phone && (
                                  <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                                    {user.phone}
                                  </p>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                    {userSearchQuery.length >= 2 && userSearchResults.length === 0 && !searchingUsers && (
                      <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                        No se encontraron usuarios
                      </p>
                    )}
                  </>
                ) : (
                  <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-body font-semibold text-neutral-900 dark:text-white">
                          {selectedUser.display_name || selectedUser.email}
                        </p>
                        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                          {selectedUser.email}
                        </p>
                        {selectedUser.phone && (
                          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                            {selectedUser.phone}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedUser(null)}
                        className="p-2 rounded-lg bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600 transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Date and Time */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-500" />
              Fecha y Hora
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Fecha *
                </label>
                <input
                  type="date"
                  required
                  value={formData.date_time}
                  onChange={(e) => setFormData({ ...formData, date_time: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  Franja horaria *
                </label>
                <input
                  type="time"
                  required
                  value={formData.slot}
                  onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                  className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Vehicle */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Car className="h-5 w-5 text-orange-500" />
              Vehículo
            </h2>
            <div>
              <label className="block font-body text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                Información del vehículo
              </label>
              <input
                type="text"
                placeholder="Ej: Toyota Corolla 2020 - Matrícula: 1234 ABC"
                value={formData.car_info}
                onChange={(e) => setFormData({ ...formData, car_info: e.target.value })}
                className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Services */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-orange-500" />
              Servicios
            </h2>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {catalogItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => addToCart(item)}
                  className="w-full p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800 transition-colors text-left"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-body font-medium text-neutral-900 dark:text-white">
                        {item.title}
                      </p>
                      <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                        {item.category}
                      </p>
                    </div>
                    <p className="font-body font-semibold text-orange-600 dark:text-orange-400">
                      {item.price.toFixed(2)}€
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-orange-500" />
              Notas
            </h2>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
              className="w-full px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Notas adicionales sobre la cita..."
            />
          </div>
        </div>

        {/* Right column - Cart and Payment */}
        <div className="space-y-6">
          {/* Cart */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <Package className="h-5 w-5 text-orange-500" />
              Carrito ({cart.length})
            </h2>
            {cart.length === 0 ? (
              <p className="font-body text-neutral-600 dark:text-neutral-400 text-center py-8">
                Añade servicios desde el catálogo
              </p>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => (
                  <div key={item.catalog_item_id} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800">
                    <div className="flex justify-between items-start mb-2">
                      <p className="font-body font-medium text-neutral-900 dark:text-white flex-1">
                        {item.title}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.catalog_item_id)}
                        className="p-1 text-neutral-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.catalog_item_id, item.quantity - 1)}
                          className="p-1 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600"
                        >
                          -
                        </button>
                        <span className="font-body text-neutral-900 dark:text-white w-8 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.catalog_item_id, item.quantity + 1)}
                          className="p-1 rounded bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-300 dark:hover:bg-neutral-600"
                        >
                          +
                        </button>
                      </div>
                      <p className="font-body font-semibold text-neutral-900 dark:text-white">
                        {(item.quantity * item.unit_price).toFixed(2)}€
                      </p>
                    </div>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-3 border-t border-neutral-200 dark:border-neutral-700">
                  <p className="font-display font-semibold text-neutral-900 dark:text-white">Total</p>
                  <p className="font-display font-bold text-xl text-orange-600 dark:text-orange-400">
                    {getCartTotal().toFixed(2)}€
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <h2 className="font-display font-semibold text-lg text-neutral-900 dark:text-white mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-orange-500" />
              Método de Pago
            </h2>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800">
                <input
                  type="radio"
                  name="payment_method"
                  value="cash"
                  checked={formData.payment_method === "cash"}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as "cash" | "online" })}
                  className="w-4 h-4 text-orange-500"
                />
                <span className="font-body text-neutral-900 dark:text-white">Efectivo</span>
              </label>
              <label className="flex items-center gap-3 p-3 rounded-xl border border-neutral-200 dark:border-neutral-700 cursor-pointer hover:bg-neutral-50 dark:hover:bg-neutral-800">
                <input
                  type="radio"
                  name="payment_method"
                  value="online"
                  checked={formData.payment_method === "online"}
                  onChange={(e) => setFormData({ ...formData, payment_method: e.target.value as "cash" | "online" })}
                  className="w-4 h-4 text-orange-500"
                />
                <span className="font-body text-neutral-900 dark:text-white">Online</span>
              </label>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || cart.length === 0}
            className="w-full px-6 py-4 rounded-xl bg-orange-500 text-white font-display font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creando cita..." : "Crear Cita"}
          </button>
        </div>
      </form>
    </div>
  );
}
