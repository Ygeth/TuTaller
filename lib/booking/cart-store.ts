// lib/booking/cart-store.ts
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CartItem } from "@/types/booking";

interface CartStore {
  items: CartItem[];
  tenantId: string | null;
  addItem: (item: CartItem) => void;
  removeItem: (catalogItemId: string) => void;
  updateQuantity: (catalogItemId: string, quantity: number) => void;
  clearCart: () => void;
  setTenantId: (tenantId: string) => void;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      tenantId: null,

      addItem: (item) => {
        set((state) => {
          const existingItem = state.items.find(
            (i) => i.catalog_item_id === item.catalog_item_id
          );

          if (existingItem) {
            // Update quantity if item already exists
            return {
              items: state.items.map((i) =>
                i.catalog_item_id === item.catalog_item_id
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            };
          }

          // Add new item
          return {
            items: [...state.items, item],
          };
        });
      },

      removeItem: (catalogItemId) => {
        set((state) => ({
          items: state.items.filter((i) => i.catalog_item_id !== catalogItemId),
        }));
      },

      updateQuantity: (catalogItemId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(catalogItemId);
          return;
        }

        set((state) => ({
          items: state.items.map((i) =>
            i.catalog_item_id === catalogItemId ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => {
        set({ items: [], tenantId: null });
      },

      setTenantId: (tenantId) => {
        set({ tenantId });
      },

      getTotal: () => {
        const state = get();
        return state.items.reduce(
          (total, item) => total + item.price * item.quantity,
          0
        );
      },

      getItemCount: () => {
        const state = get();
        return state.items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    {
      name: "tutaller-booking-cart",
    }
  )
);
