import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { VehiclesSection } from "@/components/profile/VehiclesSection";
import { BookingsHistory } from "@/components/profile/BookingsHistory";
import { SubscriptionsSection } from "@/components/profile/SubscriptionsSection";

export default async function ProfilePage() {
  const supabase = await createClient();
  
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Oswald, sans-serif' }}>
            Mi Perfil
          </h1>
          <p className="text-gray-600">Gestiona tu información personal y vehículos</p>
        </div>

        {/* Profile Info Card */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Información Personal</h2>
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="w-24 h-24 rounded-full object-cover border-2 border-gray-200"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-slate-100 flex items-center justify-center border-2 border-gray-200">
                  <span className="text-3xl font-semibold text-slate-600">
                    {profile?.display_name?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            {/* Info */}
            <div className="flex-1 space-y-3">
              <div>
                <label className="text-sm font-medium text-gray-500">Nombre</label>
                <p className="text-gray-900">{profile?.display_name || "No especificado"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Email</label>
                <p className="text-gray-900">{profile?.email}</p>
              </div>
              {profile?.phone && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Teléfono</label>
                  <p className="text-gray-900">{profile.phone}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vehicles Section */}
        <VehiclesSection />

        {/* Bookings History */}
        <BookingsHistory />

        {/* Subscriptions */}
        <SubscriptionsSection />
      </div>
    </div>
  );
}
