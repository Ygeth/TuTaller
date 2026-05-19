// components/booking/RegisteredUserForm.tsx
"use client";

import { useState, useEffect } from "react";
import { BookingFormData } from "@/types/booking";
import { Car, ChevronLeft, ChevronRight, User, Plus } from "lucide-react";
import { useCars, Car as CarType } from "@/hooks/use-cars";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCar } from "@/lib/cars/actions";

interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: "superadmin" | "customer";
}

interface RegisteredUserFormProps {
  profile: Profile | null;
  formData: BookingFormData;
  onSubmit: (data: Partial<BookingFormData>) => void;
  onNext: () => void;
  onPrevious: () => void;
}

export function RegisteredUserForm({ profile, formData, onSubmit, onNext, onPrevious }: RegisteredUserFormProps) {
  const [localData, setLocalData] = useState<BookingFormData>(formData);
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormData, string>>>({});
  const { cars, loading, refetch } = useCars();
  const [isAddCarDialogOpen, setIsAddCarDialogOpen] = useState(false);
  const [newCarData, setNewCarData] = useState({
    license_plate: "",
    brand: "",
    model: "",
    color: "",
  });
  const [isSubmittingCar, setIsSubmittingCar] = useState(false);

  // Pre-fill form with profile data when available
  useEffect(() => {
    if (profile) {
      setLocalData((prev) => ({
        ...prev,
        name: profile.display_name || "",
        email: profile.email || "",
        phone: profile.phone || "",
      }));
    }
  }, [profile]);

  const handleChange = (field: keyof BookingFormData, value: string | null) => {
    setLocalData((prev) => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleCarSelect = (car: CarType) => {
    setLocalData((prev) => ({
      ...prev,
      car_id: car.id,
      vehicle_info: `${car.brand} ${car.model} - ${car.license_plate}${car.color ? ` (${car.color})` : ""}`,
    }));
  };

  const handleAddCar = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingCar(true);

    try {
      const newCar = await createCar(newCarData);
      handleCarSelect(newCar);
      setIsAddCarDialogOpen(false);
      setNewCarData({ license_plate: "", brand: "", model: "", color: "" });
      refetch();
    } catch (error) {
      console.error("Error adding car:", error);
      alert("Error al añadir el vehículo. Por favor, intenta de nuevo.");
    } finally {
      setIsSubmittingCar(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BookingFormData, string>> = {};

    if (!localData.vehicle_info.trim()) {
      newErrors.vehicle_info = "La información del vehículo es obligatoria";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(localData);
      onNext();
    }
  };

  const handleBack = () => {
    onSubmit(localData);
    onPrevious();
  };

  return (
    <div className="flex flex-col">
      <div className="p-8 border-b border-slate-200">
        <h2 className="text-2xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
          Confirma Tu Reserva
        </h2>
        <p className="text-slate-600">
          Verifica tu información y selecciona tu vehículo
        </p>
      </div>

      <div className="flex-1 p-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* User Info Card */}
          <div className="bg-slate-50 rounded-xl p-6 border border-slate-200">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-slate-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Cuenta registrada</p>
                <p className="font-semibold text-slate-900">{profile?.display_name || profile?.email}</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email
                </label>
                <p className="text-slate-900">{profile?.email}</p>
              </div>
              {profile?.phone && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Teléfono
                  </label>
                  <p className="text-slate-900">{profile.phone}</p>
                </div>
              )}
            </div>
          </div>

          {/* Vehicle Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Selecciona tu vehículo *
            </label>
            
            {loading ? (
              <div className="text-center py-4 text-slate-500">Cargando vehículos...</div>
            ) : cars.length === 0 ? (
              <div className="bg-slate-50 rounded-xl p-6 border border-slate-200 text-center">
                <Car className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 mb-4">No tienes vehículos guardados</p>
                <Button
                  onClick={() => setIsAddCarDialogOpen(true)}
                  variant="outline"
                  className="flex items-center gap-2 mx-auto"
                >
                  <Plus className="w-4 h-4" />
                  Añadir vehículo
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {cars.map((car) => (
                  <button
                    key={car.id}
                    onClick={() => handleCarSelect(car)}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg border-2 transition-all text-left ${
                      localData.car_id === car.id
                        ? "border-amber-500 bg-amber-50"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Car className="w-6 h-6 text-slate-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-slate-900">
                        {car.brand} {car.model}
                      </p>
                      <p className="text-sm text-slate-500">
                        Matrícula: <span className="font-mono">{car.license_plate}</span>
                        {car.color && ` • ${car.color}`}
                      </p>
                    </div>
                  </button>
                ))}
                <Button
                  onClick={() => setIsAddCarDialogOpen(true)}
                  variant="outline"
                  className="w-full flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Añadir otro vehículo
                </Button>
              </div>
            )}

            {errors.vehicle_info && (
              <p className="text-red-500 text-sm mt-1">{errors.vehicle_info}</p>
            )}
          </div>

          {/* Notes (Optional) */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Notas adicionales (opcional)
            </label>
            <textarea
              value={localData.notes || ""}
              onChange={(e) => handleChange("notes", e.target.value)}
              placeholder="Alguna información adicional sobre tu vehículo o el servicio..."
              rows={3}
              className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all resize-none"
            />
          </div>
        </div>
      </div>

      <div className="p-8 border-t border-slate-200 bg-white">
        <div className="max-w-2xl mx-auto flex justify-between">
          <button
            onClick={handleBack}
            className="flex items-center gap-2 px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 transition-colors font-medium"
          >
            <ChevronLeft className="w-5 h-5" />
            Atrás
          </button>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 px-8 py-3 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold transition-colors"
            style={{ fontFamily: 'Oswald, sans-serif' }}
          >
            Continuar
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Add Car Dialog */}
      <Dialog open={isAddCarDialogOpen} onOpenChange={setIsAddCarDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Añadir Vehículo</DialogTitle>
            <DialogDescription>
              Añade un nuevo vehículo para esta reserva y para futuras reservas
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddCar}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="license_plate">Matrícula *</Label>
                <Input
                  id="license_plate"
                  value={newCarData.license_plate}
                  onChange={(e) =>
                    setNewCarData({ ...newCarData, license_plate: e.target.value })
                  }
                  placeholder="1234 ABC"
                  required
                  className="uppercase"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand">Marca</Label>
                <Input
                  id="brand"
                  value={newCarData.brand}
                  onChange={(e) =>
                    setNewCarData({ ...newCarData, brand: e.target.value })
                  }
                  placeholder="Toyota"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Modelo</Label>
                <Input
                  id="model"
                  value={newCarData.model}
                  onChange={(e) =>
                    setNewCarData({ ...newCarData, model: e.target.value })
                  }
                  placeholder="Corolla"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  value={newCarData.color}
                  onChange={(e) =>
                    setNewCarData({ ...newCarData, color: e.target.value })
                  }
                  placeholder="Rojo"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddCarDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmittingCar}
                style={{ fontFamily: 'Oswald, sans-serif' }}
              >
                {isSubmittingCar ? "Añadiendo..." : "Añadir Vehículo"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
