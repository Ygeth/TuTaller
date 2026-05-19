"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle2 } from "lucide-react";

interface ClaimWorkshopFormProps {
  workshopName: string;
  workshopSlug: string;
}

export function ClaimWorkshopForm({
  workshopName,
  workshopSlug,
}: ClaimWorkshopFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    workshopName: workshopName,
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // TODO: Implement actual submission logic
    // For now, just simulate submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
    }, 1000);
  };

  if (isSubmitted) {
    return (
      <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
        <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto mb-4" />
        <h3 className="font-semibold text-lg text-green-900 mb-2">
          ¡Solicitud enviada!
        </h3>
        <p className="text-green-700">
          Nos pondremos en contacto contigo pronto para ayudarte a integrar tu taller en TuTaller.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Tu nombre *</Label>
        <Input
          id="name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Juan García"
        />
      </div>

      <div>
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="juan@ejemplo.com"
        />
      </div>

      <div>
        <Label htmlFor="phone">Teléfono</Label>
        <Input
          id="phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          placeholder="+34 600 000 000"
        />
      </div>

      <div>
        <Label htmlFor="workshopName">Nombre del taller *</Label>
        <Input
          id="workshopName"
          type="text"
          required
          value={formData.workshopName}
          onChange={(e) =>
            setFormData({ ...formData, workshopName: e.target.value })
          }
          placeholder={workshopName}
        />
      </div>

      <div>
        <Label htmlFor="message">Mensaje (opcional)</Label>
        <Textarea
          id="message"
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Cuéntanos más sobre tu taller..."
          rows={3}
        />
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-orange-500 hover:bg-orange-600"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Enviando...
          </>
        ) : (
          "Enviar solicitud"
        )}
      </Button>

      <p className="text-xs text-gray-500 text-center">
        Al enviar este formulario, aceptas que TuTaller te contacte para informarte sobre
        nuestros servicios.
      </p>
    </form>
  );
}
