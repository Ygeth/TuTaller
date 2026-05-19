// components/profile/VehiclesSection.tsx
"use client";

import { useState, useEffect } from "react";
import { useCars, Car } from "@/hooks/use-cars";
import { createCar, updateCar, deleteCar } from "@/lib/cars/actions";
import { Car as CarIcon, Plus, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function VehiclesSection() {
  const { cars, loading, error, refetch } = useCars();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [formData, setFormData] = useState({
    license_plate: "",
    brand: "",
    model: "",
    color: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOpenDialog = (car?: Car) => {
    if (car) {
      setEditingCar(car);
      setFormData({
        license_plate: car.license_plate,
        brand: car.brand || "",
        model: car.model || "",
        color: car.color || "",
      });
    } else {
      setEditingCar(null);
      setFormData({
        license_plate: "",
        brand: "",
        model: "",
        color: "",
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingCar(null);
    setFormData({
      license_plate: "",
      brand: "",
      model: "",
      color: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      if (editingCar) {
        await updateCar(editingCar.id, formData);
      } else {
        await createCar(formData);
      }
      handleCloseDialog();
      refetch();
    } catch (error) {
      console.error("Error saving car:", error);
      alert("Error al guardar el vehículo. Por favor, intenta de nuevo.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (carId: string) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este vehículo?")) {
      return;
    }

    try {
      await deleteCar(carId);
      refetch();
    } catch (error) {
      console.error("Error deleting car:", error);
      alert("Error al eliminar el vehículo. Por favor, intenta de nuevo.");
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
            <CarIcon className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Mis Vehículos</h2>
            <p className="text-sm text-gray-500">Gestiona tus vehículos para reservas más rápidas</p>
          </div>
        </div>
        <Button
          onClick={() => handleOpenDialog()}
          className="flex items-center gap-2"
          style={{ fontFamily: 'Oswald, sans-serif' }}
        >
          <Plus className="w-4 h-4" />
          Añadir
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Cargando vehículos...</div>
      ) : error ? (
        <div className="text-center py-8 text-red-500">Error al cargar vehículos: {error}</div>
      ) : cars.length === 0 ? (
        <div className="text-center py-12">
          <CarIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 mb-4">No tienes vehículos guardados</p>
          <Button
            onClick={() => handleOpenDialog()}
            variant="outline"
            className="flex items-center gap-2 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Añadir mi primer vehículo
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {cars.map((car) => (
            <div
              key={car.id}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
                  <CarIcon className="w-6 h-6 text-slate-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">
                    {car.brand} {car.model}
                  </p>
                  <p className="text-sm text-gray-500">
                    Matrícula: <span className="font-mono">{car.license_plate}</span>
                    {car.color && ` • ${car.color}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => handleOpenDialog(car)}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                >
                  <Pencil className="w-4 h-4" />
                </Button>
                <Button
                  onClick={() => handleDelete(car.id)}
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCar ? "Editar Vehículo" : "Añadir Vehículo"}
            </DialogTitle>
            <DialogDescription>
              {editingCar
                ? "Actualiza la información de tu vehículo"
                : "Añade un nuevo vehículo a tu perfil"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="license_plate">Matrícula *</Label>
                <Input
                  id="license_plate"
                  value={formData.license_plate}
                  onChange={(e) =>
                    setFormData({ ...formData, license_plate: e.target.value })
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
                  value={formData.brand}
                  onChange={(e) =>
                    setFormData({ ...formData, brand: e.target.value })
                  }
                  placeholder="Toyota"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="model">Modelo</Label>
                <Input
                  id="model"
                  value={formData.model}
                  onChange={(e) =>
                    setFormData({ ...formData, model: e.target.value })
                  }
                  placeholder="Corolla"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="color">Color</Label>
                <Input
                  id="color"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  placeholder="Rojo"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                style={{ fontFamily: 'Oswald, sans-serif' }}
              >
                {isSubmitting
                  ? "Guardando..."
                  : editingCar
                  ? "Guardar Cambios"
                  : "Añadir Vehículo"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
