// app/superadmin/usuarios/page.tsx
"use client";
import { useState, useEffect } from "react";
import { Users, Search, Shield, User } from "lucide-react";
import { getUsers } from "@/lib/superadmin/actions";
import { updateUserRole } from "@/lib/superadmin/actions";

interface Profile {
  id: string;
  email: string;
  display_name: string | null;
  role: "superadmin" | "customer";
  created_at: string;
}

export default function UsuariosPage() {
  const [users, setUsers] = useState<Profile[]>([]);
  const [search, setSearch] = useState("");

  const loadUsers = async () => {
    const data = await getUsers(search);
    setUsers(data as Profile[]);
  };

  useEffect(() => {
    loadUsers();
  }, [search]);

  const handleRoleChange = async (userId: string, newRole: "superadmin" | "customer") => {
    await updateUserRole(userId, newRole);
    loadUsers();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl text-neutral-900 dark:text-white">
            Usuarios
          </h1>
          <p className="font-body text-neutral-600 dark:text-neutral-400">
            Gestión global de usuarios y roles
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por email o nombre..."
          className="w-full pl-10 pr-4 py-2 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-sm"
        />
      </div>

      {/* Users Table */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-neutral-50 dark:bg-neutral-800">
              <tr>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Usuario
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Email
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Rol
                </th>
                <th className="px-6 py-3 text-left font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Creado
                </th>
                <th className="px-6 py-3 text-right font-body font-semibold text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <Users className="h-12 w-12 text-neutral-300 dark:text-neutral-600 mx-auto mb-3" />
                    <p className="font-body text-neutral-500 dark:text-neutral-400">
                      No hay usuarios
                    </p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-orange-500/10 flex items-center justify-center">
                          <User className="h-4 w-4 text-orange-500" />
                        </div>
                        <div className="font-display font-semibold text-sm text-neutral-900 dark:text-white">
                          {user.display_name || "Sin nombre"}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Shield className="h-4 w-4 text-neutral-400" />
                        <select
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value as "superadmin" | "customer")}
                          className="px-2 py-1 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white font-body text-xs"
                        >
                          <option value="customer">Customer</option>
                          <option value="superadmin">Super Admin</option>
                        </select>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-body text-sm text-neutral-600 dark:text-neutral-400">
                        {new Date(user.created_at).toLocaleDateString("es-ES")}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-body text-xs text-neutral-500 dark:text-neutral-400">
                        {user.id}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-sm text-neutral-500 dark:text-neutral-400">
        Mostrando {users.length} usuarios
      </div>
    </div>
  );
}
