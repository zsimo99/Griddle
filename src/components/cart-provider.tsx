"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatPrice, roundCurrency } from "@/lib/pricing";
import { ModalDialog } from "./modal-dialog";

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  basePrice: number;
  unitPrice: number;
  discountPercent: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  subtotal: number;
  totalSavings: number;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  updateQuantity: (productId: string, delta: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "griddle_cart_v1";
const EMPTY_CART: CartItem[] = [];

let cachedRaw: string | null = null;
let cachedItems: CartItem[] = EMPTY_CART;
const listeners = new Set<() => void>();

function emitCartChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribeCart(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getClientCartSnapshot(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = EMPTY_CART;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as CartItem[];
    cachedItems = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedItems;
  } catch {
    return EMPTY_CART;
  }
}

function getServerCartSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function writeCartStorage(nextItems: CartItem[]) {
  try {
    const serialized = JSON.stringify(nextItems);
    cachedRaw = serialized;
    cachedItems = nextItems;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    emitCartChange();
  } catch {
    // Ignore storage write errors
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeCart,
    getClientCartSnapshot,
    getServerCartSnapshot
  );
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const addItem = useCallback((incoming: Omit<CartItem, "quantity">) => {
    setOrderPlaced(false);
    const prev = getClientCartSnapshot();
    const existingIndex = prev.findIndex(
      (i) => i.productId === incoming.productId
    );
    if (existingIndex === -1) {
      writeCartStorage([...prev, { ...incoming, quantity: 1 }]);
      return;
    }
    const next = [...prev];
    next[existingIndex] = {
      ...incoming,
      quantity: next[existingIndex].quantity + 1,
    };
    writeCartStorage(next);
  }, []);

  const updateQuantity = useCallback((productId: string, delta: number) => {
    const prev = getClientCartSnapshot();
    const next = prev
      .map((item) =>
        item.productId === productId
          ? { ...item, quantity: item.quantity + delta }
          : item
      )
      .filter((item) => item.quantity > 0);
    writeCartStorage(next);
  }, []);

  const removeItem = useCallback((productId: string) => {
    const prev = getClientCartSnapshot();
    writeCartStorage(prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage(EMPTY_CART);
  }, []);

  const { totalCount, subtotal, totalSavings } = useMemo(() => {
    let count = 0;
    let sum = 0;
    let savings = 0;
    for (const item of items) {
      count += item.quantity;
      sum += item.unitPrice * item.quantity;
      savings += Math.max(0, item.basePrice - item.unitPrice) * item.quantity;
    }
    return {
      totalCount: count,
      subtotal: roundCurrency(sum),
      totalSavings: roundCurrency(savings),
    };
  }, [items]);

  const handleCheckout = () => {
    setOrderPlaced(true);
    writeCartStorage(EMPTY_CART);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        totalSavings,
        isCartOpen,
        openCart: () => {
          setOrderPlaced(false);
          setIsCartOpen(true);
        },
        closeCart: () => setIsCartOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}

      <ModalDialog
        open={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        title="Your Griddle Order"
        subtitle={
          totalCount > 0
            ? `${totalCount} item${totalCount === 1 ? "" : "s"} freshly prepared to order`
            : "Add your favorite burgers, fries, and drinks"
        }
        maxWidthClass="max-w-md"
      >
        {orderPlaced ? (
          <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center py-8 text-center"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f2741f]/15 text-[#ff7f24]">
              <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-white">
              Order Sent to the Kitchen!
            </h2>
            <p className="mt-2 max-w-xs text-sm text-[#9e9ea8]">
              Our grill masters are firing up your order right now. Estimated
              pickup time: 15 minutes.
            </p>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-[#f2741f] px-7 text-sm font-bold text-[#111113] transition hover:bg-[#ff8533]"
            >
              Back to Menu
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#2a2a32] bg-[#1c1c22] text-[#9e9ea8]">
              <ShoppingBag className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-4 font-semibold text-white">Your cart is empty</p>
            <p className="mt-1 text-sm text-[#9e9ea8]">
              Tap the orange + button on any dish to add it here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            <ul className="divide-y divide-[#24242c]">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center justify-between gap-3 py-3.5 first:pt-0"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      width={56}
                      height={56}
                      loading="lazy"
                      className="h-14 w-14 shrink-0 rounded-xl border border-[#26262e] object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-white">
                        {item.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-2 text-sm">
                        <span className="font-bold text-[#ff7f24]">
                          {formatPrice(item.unitPrice)}
                        </span>
                        {item.discountPercent > 0 ? (
                          <>
                            <span className="text-xs text-[#7c7c87] line-through">
                              {formatPrice(item.basePrice)}
                            </span>
                            <span className="rounded-full bg-[#f2741f]/15 px-2 py-0.5 text-[11px] font-bold text-[#ff7f24]">
                              -{item.discountPercent}%
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, -1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2e2e36] bg-[#1d1d23] text-white transition hover:border-[#f2741f]"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold text-white">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.productId, 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#2e2e36] bg-[#1d1d23] text-white transition hover:border-[#f2741f]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-full text-[#8e8e99] transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-2 rounded-xl border border-[#26262f] bg-[#111114] p-4">
              {totalSavings > 0 ? (
                <div className="flex items-center justify-between text-sm text-emerald-400">
                  <span>Active Reductions Saved</span>
                  <span className="font-semibold">
                    -{formatPrice(totalSavings)}
                  </span>
                </div>
              ) : null}
              <div className="flex items-center justify-between text-base font-bold text-white">
                <span>Total</span>
                <span className="text-xl text-[#ff7f24]">
                  {formatPrice(subtotal)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={clearCart}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#2c2c35] px-4 text-sm font-medium text-[#b4b4c0] transition hover:border-[#42424f] hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleCheckout}
                className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#f2741f] px-6 text-sm font-bold text-[#111113] transition hover:bg-[#ff8533]"
              >
                Place Order • {formatPrice(subtotal)}
              </button>
            </div>
          </div>
        )}
      </ModalDialog>
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
