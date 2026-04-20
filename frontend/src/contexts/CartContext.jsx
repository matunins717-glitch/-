import { createContext, useContext, useMemo, useState } from "react";
import {
  addToCartApi,
  fetchCart,
  removeCartItemApi,
  updateCartItemApi
} from "../services/cartService";
import { createOrder } from "../services/orderService";
import { useAuth } from "./AuthContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const loadCart = async () => {
    if (!user) {
      setItems([]);
      setTotal(0);
      return;
    }
    const { data } = await fetchCart();
    setItems(data.items || []);
    setTotal(data.total || 0);
  };

  const addToCart = async (itemId, quantity = 1) => {
    await addToCartApi(itemId, quantity);
    await loadCart();
  };

  const updateItemQuantity = async (itemId, quantity) => {
    await updateCartItemApi(itemId, quantity);
    await loadCart();
  };

  const removeFromCart = async (itemId) => {
    await removeCartItemApi(itemId);
    await loadCart();
  };

  const checkout = async () => {
    const { data } = await createOrder();
    await loadCart();
    return data;
  };

  const value = useMemo(
    () => ({
      items,
      total,
      loadCart,
      addToCart,
      updateItemQuantity,
      removeFromCart,
      checkout
    }),
    [items, total]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
