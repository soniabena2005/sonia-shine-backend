import { createContext, useContext, useMemo, useReducer } from "react";

const CartContext = createContext(null);

function reducer(items, action) {
  switch (action.type) {
    case "add": {
      const { product, quantity } = action;
      const existing = items.find((i) => i.id === product.id);
      const wanted = (existing ? existing.quantity : 0) + quantity;
      const next = Math.min(wanted, product.stock);
      if (existing) return items.map((i) => (i.id === product.id ? { ...i, stock: product.stock, quantity: next } : i));
      return [
        ...items,
        { id: product.id, name: product.name, price: product.price, imageUrl: product.imageUrl, stock: product.stock, quantity: next },
      ];
    }
    case "setQuantity":
      return items.map((i) => (i.id === action.id ? { ...i, quantity: Math.max(1, Math.min(action.quantity, i.stock)) } : i));
    case "remove":
      return items.filter((i) => i.id !== action.id);
    case "clear":
      return [];
    default:
      return items;
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(reducer, []);

  const value = useMemo(
    () => ({
      items,
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
      addToCart: (product, quantity = 1) => dispatch({ type: "add", product, quantity }),
      setQuantity: (id, quantity) => dispatch({ type: "setQuantity", id, quantity }),
      removeFromCart: (id) => dispatch({ type: "remove", id }),
      clearCart: () => dispatch({ type: "clear" }),
    }),
    [items]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  return useContext(CartContext);
}
