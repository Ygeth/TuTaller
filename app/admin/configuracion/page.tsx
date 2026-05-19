// app/admin/configuracion/page.tsx
import { getTenantConfig, updateTenantConfig, uploadTenantLogo, uploadTenantCover, getStripeAccountStatus } from "@/lib/admin/actions";
import { Building2, Mail, Phone, MapPin, Save, Upload, CreditCard, CheckCircle, AlertCircle, ExternalLink } from "lucide-react";
import { revalidatePath } from "next/cache";
import ImageUpload from "@/components/admin/ImageUpload";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default async function ConfiguracionPage() {
  const tenant = await getTenantConfig();
  const stripeStatus = await getStripeAccountStatus();

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="font-display font-bold text-2xl text-neutral-900 dark:text-white">
          Configuración del Taller
        </h1>
        <p className="font-body text-sm text-neutral-600 dark:text-neutral-400">
          Gestiona la información básica de tu taller
        </p>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="general" className="w-full">
        <TabsList className="mb-4 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-lg">
          <TabsTrigger 
            value="general" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            General
          </TabsTrigger>
          <TabsTrigger 
            value="contacto" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Contacto
          </TabsTrigger>
          <TabsTrigger 
            value="direccion" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Dirección
          </TabsTrigger>
          <TabsTrigger 
            value="branding" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Branding
          </TabsTrigger>
          <TabsTrigger 
            value="stripe" 
            className="font-body font-medium text-xs data-[state=active]:bg-white dark:data-[state=active]:bg-neutral-900 data-[state=active]:shadow-sm"
          >
            Stripe
          </TabsTrigger>
        </TabsList>
        
        {/* General Tab */}
        <TabsContent value="general" className="animate-fade-in">
          <form action={async (formData) => {
            "use server";
            const data = {
              name: formData.get("name") as string,
              description: formData.get("description") as string,
            };
            await updateTenantConfig(data);
            revalidatePath("/admin/configuracion");
          }} className="space-y-4">
            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Name */}
                <div className="md:col-span-2">
                  <label htmlFor="name" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Nombre del Taller *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    defaultValue={tenant.name}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Ej: Taller López"
                  />
                </div>

                {/* Description */}
                <div className="md:col-span-2">
                  <label htmlFor="description" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Descripción
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    defaultValue={tenant.description || ""}
                    rows={3}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all resize-none"
                    placeholder="Describe brevemente tu taller y los servicios que ofreces..."
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors"
              >
                <Save className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </form>
        </TabsContent>

        {/* Contact Tab */}
        <TabsContent value="contacto" className="animate-fade-in">
          <form action={async (formData) => {
            "use server";
            const notificationEmailsStr = formData.get("notification_emails") as string;
            const notificationEmails = notificationEmailsStr
              ? notificationEmailsStr.split(",").map(e => e.trim()).filter(e => e.length > 0)
              : [];
            
            const data = {
              phone: formData.get("phone") as string,
              email: formData.get("email") as string,
              notification_emails: notificationEmails,
            };
            await updateTenantConfig(data);
            revalidatePath("/admin/configuracion");
          }} className="space-y-4">
            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Email */}
                <div>
                  <label htmlFor="email" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Email de Contacto *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    defaultValue={tenant.email || ""}
                    required
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="contacto@taller.com"
                  />
                </div>

                {/* Phone */}
                <div>
                  <label htmlFor="phone" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    defaultValue={tenant.phone || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="+34 600 000 000"
                  />
                </div>

                {/* Notification Emails */}
                <div className="md:col-span-2">
                  <label htmlFor="notification_emails" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Emails de Notificación (separados por coma)
                  </label>
                  <input
                    type="text"
                    id="notification_emails"
                    name="notification_emails"
                    defaultValue={tenant.notification_emails?.join(", ") || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="admin@taller.com, manager@taller.com"
                  />
                  <p className="font-body text-[10px] text-neutral-500 dark:text-neutral-400 mt-1">
                    Estos emails recibirán notificaciones de nuevas reservas y cancelaciones
                  </p>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors"
              >
                <Save className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </form>
        </TabsContent>

        {/* Address Tab */}
        <TabsContent value="direccion" className="animate-fade-in">
          <form action={async (formData) => {
            "use server";
            const data = {
              address: formData.get("address") as string,
              city: formData.get("city") as string,
              province: formData.get("province") as string,
              postal_code: formData.get("postal_code") as string,
            };
            await updateTenantConfig(data);
            revalidatePath("/admin/configuracion");
          }} className="space-y-4">
            <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Address */}
                <div className="md:col-span-2">
                  <label htmlFor="address" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Dirección
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    defaultValue={tenant.address || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Calle Principal 123"
                  />
                </div>

                {/* City */}
                <div>
                  <label htmlFor="city" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Ciudad
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    defaultValue={tenant.city || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Castellón"
                  />
                </div>

                {/* Province */}
                <div>
                  <label htmlFor="province" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Provincia
                  </label>
                  <input
                    type="text"
                    id="province"
                    name="province"
                    defaultValue={tenant.province || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="Castellón"
                  />
                </div>

                {/* Postal Code */}
                <div>
                  <label htmlFor="postal_code" className="block font-body font-medium text-xs text-neutral-700 dark:text-neutral-300 mb-1">
                    Código Postal
                  </label>
                  <input
                    type="text"
                    id="postal_code"
                    name="postal_code"
                    defaultValue={tenant.postal_code || ""}
                    className="w-full px-3 py-2 rounded-lg border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all"
                    placeholder="12100"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-orange-500 hover:bg-orange-600 text-white font-body font-medium text-sm transition-colors"
              >
                <Save className="h-4 w-4" />
                Guardar
              </button>
            </div>
          </form>
        </TabsContent>

        {/* Branding Tab */}
        <TabsContent value="branding" className="animate-fade-in">
          <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Upload className="h-4 w-4 text-purple-500" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-sm text-neutral-900 dark:text-white">
                  Branding
                </h2>
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">Logo y foto de portada</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Logo Upload */}
              <ImageUpload
                currentImage={tenant.logo_url}
                onUpload={async (file) => {
                  "use server";
                  await uploadTenantLogo(file);
                  revalidatePath("/admin/configuracion");
                }}
                label="Logo"
                aspectRatio="square"
                maxSizeMB={2}
                size="small"
              />

              {/* Cover Upload */}
              <ImageUpload
                currentImage={tenant.cover_url}
                onUpload={async (file) => {
                  "use server";
                  await uploadTenantCover(file);
                  revalidatePath("/admin/configuracion");
                }}
                label="Foto de Portada"
                aspectRatio="wide"
                maxSizeMB={5}
                size="medium"
              />
            </div>
          </div>
        </TabsContent>

        {/* Stripe Tab */}
        <TabsContent value="stripe" className="animate-fade-in">
          <div className="p-4 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-indigo-500" />
              </div>
              <div>
                <h2 className="font-display font-semibold text-sm text-neutral-900 dark:text-white">
                  Stripe Connect
                </h2>
                <p className="font-body text-xs text-neutral-500 dark:text-neutral-400">Estado de la cuenta de pagos</p>
              </div>
            </div>

            <div className="space-y-3">
              {/* Status Card */}
              <div className={`p-3 rounded-lg border ${
                stripeStatus.hasAccount
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                  : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
              }`}>
                <div className="flex items-center gap-2">
                  {stripeStatus.hasAccount ? (
                    <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                  )}
                  <div>
                    <p className="font-body font-medium text-xs text-neutral-900 dark:text-white">
                      {stripeStatus.hasAccount ? 'Cuenta Verificada' : 'Cuenta No Configurada'}
                    </p>
                    <p className="font-body text-[10px] text-neutral-600 dark:text-neutral-400">
                      {stripeStatus.hasAccount
                        ? 'Tu cuenta de Stripe está activa y lista para recibir pagos'
                        : 'Completa el onboarding de Stripe para empezar a recibir pagos'
                      }
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              {stripeStatus.hasAccount ? (
                <a
                  href={`https://dashboard.stripe.com/${stripeStatus.accountId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-white font-body font-medium text-sm transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  Abrir Dashboard de Stripe
                </a>
              ) : (
                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-800 text-center">
                  <p className="font-body text-xs text-neutral-600 dark:text-neutral-400">
                    Contacta con soporte para configurar tu cuenta de Stripe Connect
                  </p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
