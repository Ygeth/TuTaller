"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import CatalogTable from "./CatalogTable";
import { CatalogItemForm } from "./CatalogItemForm";

interface CatalogViewProps {
  initialItems: any[];
}

export function CatalogView({ initialItems }: CatalogViewProps) {
  const [activeTab, setActiveTab] = useState("service");
  const [isFormOpen, setIsFormOpen] = useState(false);

  // Filtrar ítems por la pestaña seleccionada
  const services = initialItems.filter((i) => i.category === "service");
  const extras = initialItems.filter((i) => i.category === "extra");
  const materials = initialItems.filter((i) => i.category === "material");
  const packages = initialItems.filter((i) => i.category === "package");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="space-y-1">
          <h1 className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
            Catálogo
          </h1>
          <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
            Gestiona los servicios, extras y paquetes que ofreces a tus clientes.
          </p>
        </div>
        <Button 
          onClick={() => setIsFormOpen(true)}
          className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm rounded-lg transition-colors"
        >
          <Plus className="mr-2 h-4 w-4" /> Nuevo Ítem
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-4 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg">
          <TabsTrigger 
            value="service" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Servicios ({services.length})
          </TabsTrigger>
          <TabsTrigger 
            value="extra" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Extras ({extras.length})
          </TabsTrigger>
          <TabsTrigger 
            value="material" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Materiales ({materials.length})
          </TabsTrigger>
          <TabsTrigger 
            value="package" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Paquetes ({packages.length})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="service" className="animate-fade-in">
          <CatalogTable items={services} />
        </TabsContent>
        <TabsContent value="extra" className="animate-fade-in">
          <CatalogTable items={extras} />
        </TabsContent>
        <TabsContent value="material" className="animate-fade-in">
          <CatalogTable items={materials} />
        </TabsContent>
        <TabsContent value="package" className="animate-fade-in">
          <CatalogTable items={packages} />
        </TabsContent>
      </Tabs>

      <CatalogItemForm 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen} 
        categoryFilter={activeTab}
      />
    </div>
  );
}
