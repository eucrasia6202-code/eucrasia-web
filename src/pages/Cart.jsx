import React from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useCart } from "../context/CartContext";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { ArrowRightIcon, CartIcon } from "../components/Icons";
import "./Cart.css";
import { updateSEO } from "../utils/seo";

const Cart = () => {
  const {
    items,
    itemCount,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
    formatCurrency,
  } = useCart();

  React.useEffect(() => {
    const prevTitle = updateSEO({
      title: "Shopping Cart | Eucrasia",
      description: "Review your selected herbal combo packs and proceed to checkout for a healthier journey."
    }, "/cart");
    return () => { document.title = prevTitle; };
  }, []);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, x: -20, transition: { duration: 0.2 } }
  };

  if (!itemCount) {
    return (
      <div className="cart-page">
        <section className="empty-cart-container mx-auto max-w-4xl px-6">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="empty-cart-icon"
          >
            <CartIcon className="w-10 h-10" />
          </motion.div>
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="cart-chip"
          >
            Your Cart
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 text-4xl font-semibold md:text-5xl font-['Made_Avenue']"
          >
            Your cart is empty
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-4 text-slate-500 max-w-md mx-auto"
          >
            It looks like you haven't added anything to your cart yet. Explore our premium herbal combo packs to get started on your wellness journey.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Link
              to="/combo-packs"
              className="btn-checkout mt-8 inline-flex max-w-xs items-center justify-center gap-2"
            >
              Browse Wellness Combo packs <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </motion.div>
        </section>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <section className="section-spacing mx-auto max-w-6xl px-6 py-20">
        <header className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="cart-chip">Overview</span>
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl font-['Made_Avenue']">
              Shopping Cart
            </h1>
            <p className="mt-2 text-slate-500">
              You have <span className="font-bold text-emerald-600">{itemCount}</span> {itemCount === 1 ? "item" : "items"} in your selection.
            </p>
          </div>
          <button
            className="btn-clear flex items-center gap-2"
            type="button"
            onClick={clearCart}
          >
            Clear selection
          </button>
        </header>

        <div className="flex flex-col gap-10 lg:flex-row items-start">
          <div className="flex-1 w-full">
            <motion.div 
              className="cart-card"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <AnimatePresence mode="popLayout">
                {items.map((item) => (
                  <motion.div
                    key={item.kit.id}
                    layout
                    variants={itemVariants}
                    exit="exit"
                    className="cart-item"
                  >
                    <div className="cart-item-image-wrapper">
                      <img
                        src={getOptimizedImageUrl(item.kit.image, "thumbnail")}
                        alt={item.kit.title}
                        loading="lazy"
                        className="cart-item-image"
                      />
                    </div>
                    
                    <div className="cart-item-info">
                      <h3 className="cart-item-title">{item.kit.title}</h3>
                      <p className="cart-item-subtitle">{item.kit.subtitle}</p>
                      <p className="cart-item-price">{item.kit.price}</p>
                    </div>

                    <div className="flex items-center gap-6 md:gap-12">
                      <div className="cart-qty">
                        <button
                          type="button"
                          className="cart-qty-btn"
                          onClick={() => updateQuantity(item.kit.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="cart-qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          className="cart-qty-btn"
                          onClick={() => updateQuantity(item.kit.id, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      
                      <div className="text-right min-w-[100px]">
                        <p className="text-lg font-bold text-slate-900">
                          {formatCurrency(item.lineTotal)}
                        </p>
                        <button
                          type="button"
                          className="btn-remove mt-1"
                          onClick={() => removeItem(item.kit.id)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </div>

          <aside className="w-full lg:w-[380px] lg:sticky lg:top-24">
            <motion.div 
              className="summary-card"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <h2 className="summary-title text-2xl">Order Summary</h2>
              
              <div className="space-y-1">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span className="font-bold text-slate-900">{formatCurrency(subtotal)}</span>
                </div>
                <div className="summary-row">
                  <span>Estimated Shipping</span>
                  <span className="italic">Calculated at next step</span>
                </div>
                <div className="summary-row">
                  <span>Tax</span>
                  <span className="italic">Included in price</span>
                </div>
              </div>

              <div className="summary-row total">
                <span>Grand Total</span>
                <span className="text-2xl font-bold text-emerald-600">{formatCurrency(subtotal)}</span>
              </div>

              <Link
                to="/checkout"
                className="btn-checkout inline-block w-full"
              >
                Secure Checkout
              </Link>
              
              <Link
                to="/combo-packs"
                className="btn-continue inline-block w-full"
              >
                Continue Shopping
              </Link>

              <div className="mt-8 flex items-center justify-center gap-4 text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                <span className="flex items-center gap-1">🔒 SECURE</span>
                <span className="flex items-center gap-1">🌿 PURE</span>
                <span className="flex items-center gap-1">📦 FAST DELIVERY</span>
              </div>
            </motion.div>
          </aside>
        </div>
      </section>
    </div>
  );
};

export default Cart;
