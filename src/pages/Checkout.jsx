import { useState, useEffect } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import { invalidateCache } from "../utils/fetchCache";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import "./Checkout.css";
import { updateSEO } from "../utils/seo";

const API_URL = import.meta.env.VITE_API_URL || "https://api.eucrasia.in";

const loadRazorpay = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve();
    script.onerror = () => resolve();
    document.body.appendChild(script);
  });
};

const Checkout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, itemCount, subtotal, formatCurrency, clearCart } = useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pinCode: "",
  });

  useEffect(() => {
    if (user?.email) {
      setFormData((prev) => ({ ...prev, email: user.email || prev.email }));
    }
  }, [user]);

  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Checkout | Eucrasia",
      description: "Securely complete your purchase of premium Ayurvedic wellness products."
    }, "/checkout");
    return () => { document.title = prevTitle; };
  }, []);

  // Pre-load the heavy Razorpay script in the background immediately when Checkout page opens
  useEffect(() => {
    loadRazorpay().catch(() => {});
  }, []);



  const total = subtotal;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePayWithRazorpay = async (e) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setError("Please log in to place an order.");
      return;
    }
    if (!itemCount || items.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    if (!formData.firstName || !formData.phone || !formData.address || !formData.city || !formData.pinCode) {
      setError("Please fill all required shipping details.");
      return;
    }

    setPlacing(true);
    try {
      // Run stock checks in parallel instead of sequentially
      await Promise.all(items.map(async (item) => {
        const { data: product } = await supabase
          .from("products")
          .select("stock")
          .eq("id", item.id)
          .single();
        const available = product?.stock;
        if (available !== null && available !== undefined && available < item.quantity) {
          throw new Error(`${item.kit?.title || item.id} has insufficient stock. Available: ${available}`);
        }
      }));

      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) {
        throw new Error("Your session has expired. Please log in again.");
      }

      const res = await fetch(`${API_URL}/api/create-order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          user_id: user.id,
          items: items.map((i) => ({ id: i.id, kit: i.kit, quantity: i.quantity, price: i.kit?.price })),
          shipping_address: formData,
          shipping_amount: 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message || "Failed to create order");

      // Now this instantly returns if the preload useEffect finished downloading it
      await loadRazorpay();

      const options = {
        key: data.key_id,
        amount: data.amount,
        currency: "INR",
        name: "Eucrasia",
        description: "Ayurvedic wellness products",
        order_id: data.razorpay_order_id,
        prefill: {
          name: `${formData.firstName || ""} ${formData.lastName || ""}`.trim(),
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: "#047857",
        },
        handler: async (response) => {
          try {
            const verifyRes = await fetch(`${API_URL}/api/verify-payment`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id: data.order_id,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyData.error || verifyData.message || "Payment verification failed");

            invalidateCache("products:");
            invalidateCache("admin:products:");
            invalidateCache("admin:orders:");
            await clearCart();
            navigate("/orders", { state: { orderSuccess: true } });
          } catch (err) {
            setError(err.message || "Payment verification failed.");
          } finally {
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => setPlacing(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", () => {
        setError("Payment failed. Please try again.");
        setPlacing(false);
      });
      rzp.open();
    } catch (err) {
      console.error("Checkout error:", err);
      setError(err.message || "Failed to initiate payment. Please try again.");
      setPlacing(false);
    }
  };

  if (!user && itemCount) {
    return <Navigate to="/login?redirect=/checkout" replace />;
  }

  if (!itemCount) {
    return (
      <div className="checkout-page bg-white text-slate-900">
        <section className="section-spacing mx-auto max-w-4xl px-6 text-center">
          <span className="chip-pill">Checkout</span>
          <h1 className="mt-6 text-3xl font-semibold md:text-4xl">
            Your cart is empty
          </h1>
          <p className="mt-3 text-base text-slate-600">
            Add a combo pack to your cart before continuing to checkout.
          </p>
          <Link
            to="/combo-packs"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-emerald-700 px-6 py-2 text-base font-semibold text-white"
          >
            Browse combo packs
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="checkout-page bg-white text-slate-900 overflow-x-hidden pt-24 pb-12 lg:pt-32">
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 text-center md:text-left">
          <span className="chip-pill">Checkout</span>
          <h1 className="mt-4 text-3xl font-semibold md:text-4xl">
            Confirm your order
          </h1>
          <p className="mt-2 text-base text-slate-600">
            Provide shipping details and pay securely.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
            {error}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-2 xl:grid-cols-[1.4fr_0.9fr]">
          <div className="card-base p-5 md:p-6 shadow-sm border border-slate-100">
            <h2 className="text-xl font-semibold">Shipping details</h2>
            <form className="mt-6 grid gap-5" onSubmit={handlePayWithRazorpay}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="checkout-field">
                  <span>First name <span className="text-red-500">*</span></span>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} placeholder="Asha" required />
                </label>
                <label className="checkout-field">
                  <span>Last name</span>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} placeholder="Kulkarni" />
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="checkout-field">
                  <span>Email <span className="text-red-500">*</span></span>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} placeholder="asha@email.com" required />
                </label>
                <label className="checkout-field">
                  <span>Phone <span className="text-red-500">*</span></span>
                  <input type="tel" name="phone" value={formData.phone} onChange={handleInputChange} placeholder="+91 98765 43210" required />
                </label>
              </div>
              <label className="checkout-field">
                <span>Address <span className="text-red-500">*</span></span>
                <input type="text" name="address" value={formData.address} onChange={handleInputChange} placeholder="Street address" required />
              </label>
              <div className="grid gap-4 sm:grid-cols-3">
                <label className="checkout-field">
                  <span>City <span className="text-red-500">*</span></span>
                  <input type="text" name="city" value={formData.city} onChange={handleInputChange} placeholder="Pune" required />
                </label>
                <label className="checkout-field">
                  <span>State</span>
                  <input type="text" name="state" value={formData.state} onChange={handleInputChange} placeholder="Maharashtra" />
                </label>
                <label className="checkout-field">
                  <span>PIN code <span className="text-red-500">*</span></span>
                  <input type="text" name="pinCode" value={formData.pinCode} onChange={handleInputChange} placeholder="411001" required />
                </label>
              </div>
              <button
                type="submit"
                disabled={placing || !user}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-emerald-700 px-6 py-3 text-base font-semibold text-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-800"
              >
                {placing ? "Opening payment..." : "Pay Now"}
              </button>
              <p className="text-sm text-slate-500">
                Secure payment via Razorpay. Cards, UPI, net banking supported.
              </p>
            </form>
          </div>

          <aside className="card-base p-6">
            <h2 className="text-xl font-semibold">Order summary</h2>
            <div className="mt-4 space-y-4 text-base text-slate-600">
              {items.map((item) => (
                <div key={item.kit?.id || item.id} className="flex items-start gap-3">
                  <div className="h-14 w-14 overflow-hidden rounded-xl bg-emerald-50">
                    <img
                      src={getOptimizedImageUrl(item.kit?.image, "thumbnail")}
                      alt={item.kit?.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-900 text-base">
                      {item.kit?.title}
                    </p>
                    <p className="text-sm text-slate-500">
                      Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatCurrency(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-6 space-y-2 text-base text-slate-600">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span className="font-semibold text-emerald-700">Free</span>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between text-lg font-semibold text-slate-900">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>
            <Link
              to="/cart"
              className="mt-5 inline-flex w-full items-center justify-center rounded-full border border-emerald-200 px-6 py-3 text-base font-semibold text-emerald-800"
            >
              Back to cart
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Checkout;
