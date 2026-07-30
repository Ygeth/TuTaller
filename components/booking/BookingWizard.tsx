// components/booking/BookingWizard.tsx
"use client";

import { useState, useEffect } from "react";
import { useCartStore } from "@/lib/booking/cart-store";
import { BookingStep, BookingState } from "@/types/booking";
import { ServiceSelection } from "./ServiceSelection";
import { DateTimeSelection } from "./DateTimeSelection";
import { GuestContactForm } from "./GuestContactForm";
import { RegisteredUserForm } from "./RegisteredUserForm";
import { BookingSummary } from "./BookingSummary";
import { useAuth } from "@/hooks/use-auth";
import { Database } from "@/types/database.types";

type Tenant = Database["public"]["Tables"]["tenants"]["Row"];
type CatalogItem = Database["public"]["Tables"]["catalog_items"]["Row"];

interface BookingWizardProps {
  tenant: Tenant;
  catalogItems: CatalogItem[];
  preSelectedServiceIds?: string[];
}

export function BookingWizard({ tenant, catalogItems, preSelectedServiceIds = [] }: BookingWizardProps) {
  const [step, setStep] = useState<BookingStep>("services");
  const [bookingState, setBookingState] = useState<BookingState>({
    step: "services",
    selectedDate: null,
    selectedSlot: null,
    formData: {
      name: "",
      email: "",
      phone: "",
      car_id: null,
      vehicle_info: "",
      notes: "",
    },
  });

  const { user, profile } = useAuth();
  const { setTenantId, clearCart, addItem, items } = useCartStore();

  // Initialize cart with tenant ID
  useEffect(() => {
    setTenantId(tenant.id);
  }, [tenant.id, setTenantId]);

  // Pre-load services from URL
  useEffect(() => {
    if (preSelectedServiceIds.length > 0 && catalogItems.length > 0) {
      // Only add if cart is empty to avoid duplicates
      if (items.length === 0) {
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
    }
  }, [preSelectedServiceIds, catalogItems, addItem, items.length]);

  const handleNextStep = () => {
    const steps: BookingStep[] = ["services", "datetime", "contact", "confirm"];
    const currentIndex = steps.indexOf(step);
    if (currentIndex < steps.length - 1) {
      setStep(steps[currentIndex + 1]);
    }
  };

  const handlePreviousStep = () => {
    const steps: BookingStep[] = ["services", "datetime", "contact", "confirm"];
    const currentIndex = steps.indexOf(step);
    if (currentIndex > 0) {
      setStep(steps[currentIndex - 1]);
    }
  };

  const handleStepChange = (newStep: BookingStep) => {
    setStep(newStep);
  };

  const handleDateTimeSelect = (date: Date, slot: string) => {
    setBookingState((prev) => ({
      ...prev,
      selectedDate: date,
      selectedSlot: slot,
    }));
  };

  const handleFormSubmit = (formData: Partial<BookingState["formData"]>) => {
    setBookingState((prev) => ({
      ...prev,
      formData: { ...prev.formData, ...formData },
    }));
  };

  const handleBookingComplete = () => {
    clearCart();
    // Navigate to confirmation page will be handled by the summary component
  };

  const isGuest = !user;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Reservar Cita
        </h1>
        <p className="text-slate-600 text-lg">
          {tenant.name} — Completa tu reserva en unos simples pasos
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="mb-12">
        <div className="flex items-center justify-between max-w-3xl mx-auto">
          {[
            { key: "services", label: "Servicios" },
            { key: "datetime", label: "Fecha y Hora" },
            { key: "contact", label: isGuest ? "Tus Datos" : "Confirmar" },
            { key: "confirm", label: "Resumen" },
          ].map((item, index) => {
            const stepIndex = ["services", "datetime", "contact", "confirm"].indexOf(
              step
            );
            const isActive = step === item.key;
            const isCompleted = stepIndex > index;

            return (
              <div key={item.key} className="flex-1 flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                    isActive
                      ? "bg-amber-500 text-white ring-4 ring-amber-200"
                      : isCompleted
                      ? "bg-slate-800 text-white"
                      : "bg-slate-200 text-slate-400"
                  }`}
                >
                  {isCompleted ? "✓" : index + 1}
                </div>
                <span
                  className={`mt-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-amber-600"
                      : isCompleted
                      ? "text-slate-800"
                      : "text-slate-400"
                  }`}
                >
                  {item.label}
                </span>
                {index < 3 && (
                  <div
                    className={`hidden sm:block absolute left-1/2 w-full h-0.5 top-5 -translate-y-1/2 ${
                      isCompleted ? "bg-slate-800" : "bg-slate-200"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step Content */}
      <div className="bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-200">
        {step === "services" && (
          <ServiceSelection
            catalogItems={catalogItems}
            onNext={handleNextStep}
            onStepChange={handleStepChange}
          />
        )}

        {step === "datetime" && (
          <DateTimeSelection
            tenantSlug={tenant.slug}
            selectedDate={bookingState.selectedDate}
            selectedSlot={bookingState.selectedSlot}
            onDateTimeSelect={handleDateTimeSelect}
            onNext={handleNextStep}
            onPrevious={handlePreviousStep}
          />
        )}

        {step === "contact" && (
          <>
            {isGuest ? (
              <GuestContactForm
                formData={bookingState.formData}
                onSubmit={handleFormSubmit}
                onNext={handleNextStep}
                onPrevious={handlePreviousStep}
              />
            ) : (
              <RegisteredUserForm
                profile={profile}
                formData={bookingState.formData}
                onSubmit={handleFormSubmit}
                onNext={handleNextStep}
                onPrevious={handlePreviousStep}
              />
            )}
          </>
        )}

        {step === "confirm" && (
          <BookingSummary
            tenant={tenant}
            bookingState={bookingState}
            isGuest={isGuest}
            onComplete={handleBookingComplete}
            onPrevious={handlePreviousStep}
          />
        )}
      </div>
    </div>
  );
}
