import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { supabase } from "../supabaseClient";
import { kits as localKits } from "../data/kits";
import { doctorProducts as localDoctors } from "../data/doctorProducts";

const CartContext = createContext(null);
const STORAGE_KEY = "eucrasia-cart";

const parsePrice = (value) => {
  const numeric = Number(String(value).replace(/[^0-9.]/g, ""));
  return Number.isFinite(numeric) ? numeric : 0;
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);

export const CartProvider = ({ children }) => {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState(null);

  // Listen to Auth Changes explicitly here or import useAuth
  // Importing useAuth might cause circular dependency if AuthProvider uses CartProvider (unlikely but possible).
  // Safer to just listen to supabase auth state directly here.
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Sync with DB or LocalStorage when User changes
  useEffect(() => {
    if (user) {
      // Logged In: Merge guest cart from localStorage into DB, then fetch
      mergeGuestCartAndFetch(user.id);
    } else {
      // Logged Out: Load from LocalStorage for guest cart
      setItems(getLocalCart());
    }
  }, [user]);

  const getLocalCart = () => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  };

  const mergeGuestCartAndFetch = async (userId) => {
    const guestCart = getLocalCart();
    if (guestCart.length > 0) {
      const { data: existingItems } = await supabase
        .from("cart_items")
        .select("product_id, quantity")
        .eq("user_id", userId);
      const dbMap = (existingItems || []).reduce((acc, i) => {
        acc[i.product_id] = i.quantity;
        return acc;
      }, {});
      for (const item of guestCart) {
        const productId = item.id || item.product_id;
        if (!productId) continue;
        const guestQty = item.quantity || 1;
        const dbQty = dbMap[productId] || 0;
        const mergedQty = guestQty + dbQty;
        await supabase.from("cart_items").upsert(
          {
            user_id: userId,
            product_id: productId,
            quantity: mergedQty,
          },
          { onConflict: "user_id, product_id" }
        );
      }
      saveToLocal([]);
    }
    fetchCartFromDB(userId);
  };

  const fetchCartFromDB = async (userId) => {
    // We need product details too. For now, we might assume products are consistent.
    // But actually, we need to join with products table OR store product metadata in cart_items (not ideal) OR fetch products.
    // Easiest is to fetch cart_items and then fetch the products for those items.

    const { data: cartItems, error } = await supabase
      .from('cart_items')
      .select('product_id, quantity')
      .eq('user_id', userId);

    if (error || !cartItems) {
      console.error("Error fetching cart", error);
      return;
    }

    if (cartItems.length === 0) {
      setItems([]);
      return;
    }

    const productIds = cartItems.map(i => i.product_id);
    const { data: products } = await supabase
      .from("products")
      .select("id, title, image, price, weight")
      .in("id", productIds);

    const productMap = (products || []).reduce((acc, p) => ({ ...acc, [p.id]: p }), {});

    const merged = cartItems.map(item => {
      const dbProduct = productMap[item.product_id];
      const localProduct = localKits.find(k => k.id === item.product_id) || 
                          localDoctors.find(p => p.id === item.product_id);

      if (!dbProduct && !localProduct) return null;

      // Prioritize local assets for images if DB is a relative path or missing
      const product = {
        ...(localProduct || {}),
        ...(dbProduct || {}),
        image: (dbProduct?.image?.includes('supabase.co')) 
          ? dbProduct.image 
          : (localProduct?.image || dbProduct?.image)
      };

      return { ...item, id: item.product_id, kit: product };
    }).filter(Boolean);

    setItems(merged);
  };

  const saveToLocal = (newItems) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems));
    }
  };

  const addItem = async (kitId, productData = null, quantity = 1) => {
    if (productData && productData.stock === 0) return;
    // Optimistic Update
    let newItems = [];
    setItems((prev) => {
      const existing = prev.find((item) => item.id === kitId);
      if (existing) {
        newItems = prev.map((item) =>
          item.id === kitId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      } else {
        // Need productData if it's new
        if (!productData) {
          // If we don't have productData (e.g. added from list without passing object), 
          // we might need to rely on what's already in state or fetch it.
          // Assuming callers pass it now.
          console.warn("addItem called without productData for new item");
          return prev;
        }
        newItems = [...prev, { id: kitId, quantity: Math.max(1, quantity), kit: productData }];
      }
      return newItems;
    });

    // Persist
    if (user) {
      // DB Upsert
      // We only persist ID and Quantity.
      const existingItem = newItems.find(i => i.id === kitId);
      const newQuantity = existingItem ? existingItem.quantity : quantity;

      await supabase.from('cart_items').upsert({
        user_id: user.id,
        product_id: kitId,
        quantity: newQuantity
      }, { onConflict: 'user_id, product_id' });
    } else {
      // Local Persist
      saveToLocal(newItems);
    }
  };

  const updateQuantity = async (kitId, quantity) => {
    const nextQuantity = Math.max(0, Number(quantity) || 0);

    setItems((prev) => {
      const updated = nextQuantity === 0
        ? prev.filter((item) => item.id !== kitId)
        : prev.map((item) =>
          item.id === kitId ? { ...item, quantity: nextQuantity } : item
        );

      if (!user) saveToLocal(updated);
      return updated;
    });

    if (user) {
      if (nextQuantity === 0) {
        await supabase.from('cart_items').delete().match({ user_id: user.id, product_id: kitId });
      } else {
        await supabase.from('cart_items').update({ quantity: nextQuantity }).match({ user_id: user.id, product_id: kitId });
      }
    }
  };

  const removeItem = async (kitId) => {
    setItems((prev) => {
      const updated = prev.filter((item) => item.id !== kitId);
      if (!user) saveToLocal(updated);
      return updated;
    });

    if (user) {
      await supabase.from('cart_items').delete().match({ user_id: user.id, product_id: kitId });
    }
  };

  const clearCart = async () => {
    setItems([]);
    if (!user) {
      saveToLocal([]);
    } else {
      await supabase.from("cart_items").delete().eq("user_id", user.id);
    }
  };

  const detailedItems = useMemo(
    () =>
      items
        .map((item) => {
          // Item should already have 'kit' (product) data attached from fetch or add
          const kit = item.kit;
          if (!kit) return null;

          const priceValue = parsePrice(kit.price);
          return {
            ...item,
            priceValue,
            lineTotal: priceValue * item.quantity,
          };
        })
        .filter(Boolean),
    [items]
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => detailedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [detailedItems]
  );

  const value = {
    items: detailedItems,
    itemCount,
    subtotal,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    formatCurrency,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};
