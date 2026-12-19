"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/providers/AuthProvider";
import { ApiClientError } from "@/services/apiClient";
import {
  addCartItemRequest,
  clearCartRequest,
  fetchCartRequest,
  removeCartItemRequest,
  updateCartItemRequest,
} from "@/services/customerService";
import type { CartDTO } from "@/types/customer";

const EMPTY_CART: CartDTO = {
  items: [],
  storeGroups: [],
  summary: {
    totalItemsCount: 0,
    uniqueItemsCount: 0,
    storeCount: 0,
    subtotal: 0,
    discountAmount: 0,
    deliveryCharge: 0,
    deliveryRule: {
      perStoreCharge: 60,
      freeDeliveryThreshold: 1000,
    },
    totalPayable: 0,
    hasUnavailableItems: false,
  },
};

interface CartContextValue {
  cart: CartDTO;
  cartCount: number;
  isLoading: boolean;
  error: string | null;
  refreshCart: () => Promise<CartDTO>;
  addToCart: (productId: string, quantity?: number) => Promise<CartDTO>;
  updateQuantity: (productId: string, quantity: number) => Promise<CartDTO>;
  removeItem: (productId: string) => Promise<CartDTO>;
  clearCart: () => Promise<CartDTO>;
  resetCartState: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const ownerId = user?.id ?? null;
  const [cartState, setCartState] = useState<{
    ownerId: string | null;
    data: CartDTO;
  }>({ ownerId: null, data: EMPTY_CART });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isCustomer =
    isAuthenticated && user?.role === "customer" && user?.status === "active";

  const refreshCart = useCallback(async (): Promise<CartDTO> => {
    if (!isCustomer || !ownerId) {
      setCartState({ ownerId: null, data: EMPTY_CART });
      setError(null);
      return EMPTY_CART;
    }

    setIsLoading(true);
    try {
      const res = await fetchCartRequest();
      const loaded = res.data?.cart ?? EMPTY_CART;
      setCartState({ ownerId, data: loaded });
      setError(null);
      return loaded;
    } catch (err) {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : "Could not load your shopping cart.";
      setError(msg);
      return EMPTY_CART;
    } finally {
      setIsLoading(false);
    }
  }, [isCustomer, ownerId]);

  useEffect(() => {
    if (authLoading || !isCustomer || !ownerId) return;

    let active = true;
    const load = async () => {
      try {
        const res = await fetchCartRequest();
        if (active) {
          setCartState({ ownerId, data: res.data?.cart ?? EMPTY_CART });
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError
              ? err.message
              : "Could not load your shopping cart."
          );
        }
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [authLoading, isCustomer, ownerId]);

  const addToCart = useCallback(
    async (productId: string, quantity = 1): Promise<CartDTO> => {
      const res = await addCartItemRequest({ productId, quantity });
      const updated = res.data?.cart ?? EMPTY_CART;
      setCartState({ ownerId, data: updated });
      setError(null);
      return updated;
    },
    [ownerId]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number): Promise<CartDTO> => {
      const res = await updateCartItemRequest(productId, quantity);
      const updated = res.data?.cart ?? EMPTY_CART;
      setCartState({ ownerId, data: updated });
      setError(null);
      return updated;
    },
    [ownerId]
  );

  const removeItem = useCallback(
    async (productId: string): Promise<CartDTO> => {
      const res = await removeCartItemRequest(productId);
      const updated = res.data?.cart ?? EMPTY_CART;
      setCartState({ ownerId, data: updated });
      setError(null);
      return updated;
    },
    [ownerId]
  );

  const clearCart = useCallback(async (): Promise<CartDTO> => {
    const res = await clearCartRequest();
    const updated = res.data?.cart ?? EMPTY_CART;
    setCartState({ ownerId, data: updated });
    setError(null);
    return updated;
  }, [ownerId]);

  const resetCartState = useCallback(() => {
    setCartState({ ownerId: null, data: EMPTY_CART });
    setError(null);
  }, []);

  const activeCart =
    isCustomer && ownerId && cartState.ownerId === ownerId
      ? cartState.data
      : EMPTY_CART;
  const activeError = isCustomer ? error : null;

  const value = useMemo<CartContextValue>(
    () => ({
      cart: activeCart,
      cartCount: activeCart.summary.totalItemsCount,
      isLoading,
      error: activeError,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      resetCartState,
    }),
    [
      activeCart,
      isLoading,
      activeError,
      refreshCart,
      addToCart,
      updateQuantity,
      removeItem,
      clearCart,
      resetCartState,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside a CartProvider");
  }
  return context;
}
