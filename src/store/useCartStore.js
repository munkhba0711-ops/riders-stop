import { create } from "zustand";

export const useCartStore = create((set) => ({
  items: [],
  addItem: (product, customConfig = {}) =>
    set((state) => {
      const optionLabel = customConfig.optionLabel || "";
      const extraMnt = Number(customConfig.extraMnt || 0);
      const extraUsd = Number(customConfig.extraUsd || 0);
      const addQty = Number(customConfig.qty || 1);

      const finalPriceMnt = product.priceMnt + extraMnt;
      const finalPriceUsd = Number((product.priceUsd + extraUsd).toFixed(2));
      const key = `${product.id}::${optionLabel}`;

      const existing = state.items.find((i) => i.key === key);
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.key === key ? { ...i, qty: i.qty + addQty } : i,
          ),
        };
      }

      return {
        items: [
          ...state.items,
          {
            ...product,
            key,
            selectedOption: optionLabel,
            priceMnt: finalPriceMnt,
            priceUsd: finalPriceUsd,
            qty: addQty,
          },
        ],
      };
    }),
  removeItem: (key) =>
    set((state) => ({
      items: state.items.filter((i) => i.key !== key),
    })),
  clearCart: () => set({ items: [] }),
}));
