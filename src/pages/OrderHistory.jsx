import { useEffect, useState, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/Icons";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../supabaseClient";
import { usePaginatedFetch } from "../hooks/usePaginatedFetch";
import { invalidateCache } from "../utils/fetchCache";
import { getOptimizedImageUrl } from "../utils/imageUrl";
import { kits as localKits } from "../data/kits";
import { doctorProducts as localDoctors } from "../data/doctorProducts";

import "./OrderHistory.css";
import { updateSEO } from "../utils/seo";

const API_URL = import.meta.env.VITE_API_URL || "https://api.eucrasia.in";

const ORDER_COLUMNS = "id, status, total_amount, shipping_address, items, razorpay_payment_id, awb_code, shipment_status, shiprocket_order_id, delivered_at, estimated_delivery_date, created_at";

const formatOrderId = (id) => String(id || "").slice(-8).toUpperCase();

const getTrackingUrl = (awb) =>
  awb ? `https://shiprocket.in/shipment-tracking?awb=${encodeURIComponent(awb)}` : "https://shiprocket.in/shipment-tracking";

const parsePrice = (val) => {
  if (!val) return 0;
  const num = Number(String(val).replace(/[^0-9.]/g, ""));
  return isNaN(num) ? 0 : num;
};

const OrderHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [refreshingId, setRefreshingId] = useState(null);
  const [cancelingId, setCancelingId] = useState(null);
  const location = useLocation();
  const [showSuccess, setShowSuccess] = useState(location.state?.orderSuccess || false);

  useEffect(() => {
    const prevTitle = updateSEO({
      title: "Order History | Eucrasia",
      description: "Track your orders and view your purchase history with Eucrasia."
    }, "/orders");
    return () => { document.title = prevTitle; };
  }, []);

  useEffect(() => {
    if (location.state?.orderSuccess) {
      navigate('/orders', { replace: true, state: {} });
      const t = setTimeout(() => setShowSuccess(false), 5000);
      return () => clearTimeout(t);
    }
  }, [location, navigate]);

  const {
    data: orders,
    loading,
    page,
    totalPages,
    nextPage,
    prevPage,
    refresh,
  } = usePaginatedFetch("orders", ORDER_COLUMNS, {
    orderBy: "created_at",
    orderAsc: false,
    filter: user ? { user_id: user.id } : {},
    cacheKey: user ? `user:orders:${user.id}` : "user:orders:guest",
    pageSize: 10,
    disableCache: true,
  });

  const [productDetails, setProductDetails] = useState({});

  useEffect(() => {
    if (!orders || orders.length === 0) return;
    const fetchProducts = async () => {
      const pIds = new Set();
      orders.forEach(o => {
        (o.items || []).forEach(it => {
          if (it.product_id) pIds.add(it.product_id);
          else if (it.id) pIds.add(it.id);
        });
      });
      if (pIds.size === 0) return;
      
      const { data } = await supabase
        .from('products')
        .select('id, image, price')
        .in('id', Array.from(pIds));
        
      if (data) {
        const map = {};
        data.forEach(p => { 
          const local = localKits.find(k => k.id === p.id) || localDoctors.find(dp => dp.id === p.id);
          map[p.id] = {
            ...(local || {}),
            ...p,
            image: (p.image?.includes('supabase.co')) ? p.image : (local?.image || p.image)
          };
        });
        setProductDetails(prev => ({ ...prev, ...map }));
      }
    };
    fetchProducts();
  }, [orders]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const autoFetchedRef = useRef(new Set());

  useEffect(() => {
    if (!orders || orders.length === 0) return;

    const autoFetchTracking = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) return;

      const ordersToUpdate = orders.filter(o => {
        if (autoFetchedRef.current.has(o.id)) return false;
        
        const isPaid = !!o.razorpay_payment_id;
        const isDelivered = o.status?.toLowerCase().includes('deliv') || o.shipment_status?.toLowerCase().includes('deliv');
        const isCanceled = o.status?.toLowerCase().includes('cancel') || o.shipment_status?.toLowerCase().includes('cancel');

        return isPaid && !isDelivered && !isCanceled;
      });

      if (ordersToUpdate.length === 0) return;

      ordersToUpdate.forEach(o => autoFetchedRef.current.add(o.id));

      let updated = false;
      for (const order of ordersToUpdate) {
        try {
          const res = await fetch(`${API_URL}/api/shiprocket/order/${order.id}`, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (res.ok) {
            updated = true;
          }
        } catch (err) {
          console.error("Auto tracking fetch failed for", order.id, err);
        }
      }
      
      if (updated) {
        invalidateCache(`user:orders:${user?.id}:`);
        refresh();
      }
    };

    autoFetchTracking();
  }, [orders, user?.id, refresh]);

  const refreshTracking = async (orderId) => {
    setRefreshingId(orderId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) return;
      const res = await fetch(`${API_URL}/api/shiprocket/order/${orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        invalidateCache(`user:orders:${user?.id}:`);
        refresh();
      }
    } catch (err) {
      console.error("Refresh tracking failed:", err);
    } finally {
      setRefreshingId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm("Are you sure you want to cancel this order? This action cannot be undone.")) return;
    
    setCancelingId(orderId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      if (!token) return;
      
      const res = await fetch(`${API_URL}/api/shiprocket/cancel/${orderId}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to cancel order");
      }
      
      alert("Order canceled successfully.");
      invalidateCache(`user:orders:${user?.id}:`);
      refresh();
    } catch (err) {
      console.error("Cancel failed:", err);
      alert(err.message);
    } finally {
      setCancelingId(null);
    }
  };

  if (!user) return null;

  return (
    <div className="order-history-page bg-white text-slate-900">
      <section className="order-history-section mx-auto max-w-4xl px-6 py-16">
        {showSuccess && (
          <div className="mb-8 p-4 bg-emerald-100/50 border border-emerald-200 text-emerald-800 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span className="font-medium text-sm sm:text-base">You have successfully placed your order! Thank you.</span>
            </div>
            <button type="button" onClick={() => setShowSuccess(false)} className="text-emerald-700 hover:text-emerald-900 ml-4 p-1">
              <span className="sr-only">Close</span>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}
        <h1 className="text-2xl font-semibold text-emerald-900 mb-8">Order History</h1>
        <Link to="/profile" className="text-slate-600 hover:text-emerald-700 text-sm mb-6 inline-flex items-center gap-2">
          <ArrowLeftIcon className="w-4 h-4" /> Back to profile
        </Link>

        {loading ? (
          <p className="text-slate-500">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="card-base p-8 text-center">
            <p className="text-slate-600 mb-4">You haven&apos;t placed any orders yet.</p>
            <Link to="/combo-packs" className="text-emerald-700 font-medium hover:text-emerald-800 inline-flex items-center gap-2">
              Browse combo packs <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isPaid = !!order.razorpay_payment_id;
              const isCanceled = order.status === 'Cancelled' || order.status === 'Canceled' || order.shipment_status === 'CANCELED';
              const orderDate = new Date(order.created_at);
              const diffHours = (Date.now() - orderDate.getTime()) / (1000 * 60 * 60);
              const isCancelable = !order.awb_code && !isCanceled && diffHours <= 12;

              return (
                <div key={order.id} className="order-card card-base rounded-2xl p-6 sm:p-8 mb-8 border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all">
                  
                  {/* Header Section */}
                  <div className="flex flex-wrap items-start justify-between gap-4 mb-6 pb-6 border-b border-slate-100">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900 mb-1">Order #{formatOrderId(order.id)}</h3>
                      <p className="text-sm text-slate-500">Placed on {new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "numeric", month: "long", year: "numeric", hour: '2-digit', minute: '2-digit'
                      })}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase ${
                        (order.shipment_status || order.status || "").toLowerCase().includes("deliv")
                          ? "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200"
                          : isCanceled
                          ? "bg-red-50 text-red-800 ring-1 ring-red-200"
                          : (order.shipment_status || order.status || "").toLowerCase().includes("ship")
                          ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                          : "bg-amber-50 text-amber-800 ring-1 ring-amber-200"
                      }`}>
                        {order.shipment_status || order.status}
                      </span>
                      {isPaid && (
                        <span className="px-4 py-1.5 rounded-full text-xs font-bold tracking-wide uppercase bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200">
                          Paid
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Body Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Items Section */}
                    <div className="lg:col-span-2 space-y-4">
                      <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-4">Items Ordered</h4>
                      <div className="space-y-3">
                        {order.items?.map((item, i) => {
                          const pId = item.product_id || item.id;
                          const pDetails = productDetails[pId];
                          const imageSrc = item.image || item.kit?.image || pDetails?.image;
                          const itemPrice = parsePrice(item.price || pDetails?.price || 0);

                          return (
                            <div key={i} className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-xl bg-slate-50 border border-slate-100 transition hover:bg-slate-100/50">
                              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-white border border-slate-200">
                                {imageSrc ? (
                                  <img 
                                    src={getOptimizedImageUrl(imageSrc, "thumbnail")} 
                                    alt={item.title || "Item"}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400 text-xs text-center p-1">No Image</div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-base font-semibold text-slate-900 truncate">
                                  {item.title || item.name || pDetails?.kit?.title || "Item"}
                                </p>
                                <p className="text-sm text-slate-500 mt-0.5">
                                  Qty: {item.quantity || 1} {itemPrice > 0 ? `• ₹${itemPrice.toLocaleString("en-IN")}` : ""}
                                </p>
                              </div>
                              <div className="sm:text-right font-bold text-emerald-900 text-base mt-2 sm:mt-0">
                                ₹{(itemPrice * (item.quantity || 1)).toLocaleString("en-IN")}
                              </div>
                            </div>
                          );
                        })}
                        {(!order.items || order.items.length === 0) && (
                          <div className="text-sm text-slate-500 italic p-4">No items data available for this order.</div>
                        )}
                      </div>
                    </div>

                    {/* Meta Details Section */}
                    <div className="space-y-6">
                      
                      {/* Summary Container */}
                      <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
                        <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-3">Order Summary</h4>
                        <div className="space-y-2 text-sm text-slate-600 mb-3 pb-3 border-b border-slate-200">
                          <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>₹{Number(order.total_amount || 0).toLocaleString("en-IN")}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Shipping</span>
                            <span>Free</span>
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-base font-bold text-slate-900">
                          <span>Total</span>
                          <span className="text-emerald-700">₹{Number(order.total_amount || 0).toLocaleString("en-IN")}</span>
                        </div>
                      </div>

                      {/* Delivery Address */}
                      {order.shipping_address && typeof order.shipping_address === 'object' && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Delivery Address</h4>
                          <div className="text-sm text-slate-600 leading-relaxed bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                            <p className="font-semibold text-slate-900 mb-1">
                              {order.shipping_address.firstName} {order.shipping_address.lastName}
                            </p>
                            <p>{order.shipping_address.address}</p>
                            <p>{order.shipping_address.city}, {order.shipping_address.state} {order.shipping_address.pinCode}</p>
                            <div className="mt-2 pt-2 border-t border-slate-50 text-slate-500">
                              <p>Tel: {order.shipping_address.phone}</p>
                              {order.shipping_address.email && <p>{order.shipping_address.email}</p>}
                            </div>
                          </div>
                        </div>
                      )}
                      {order.shipping_address && typeof order.shipping_address === 'string' && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Delivery Address</h4>
                          <div className="text-sm text-slate-600 leading-relaxed bg-white border border-slate-100 rounded-xl p-4 shadow-sm">
                            <p>{order.shipping_address}</p>
                          </div>
                        </div>
                      )}

                      {/* Tracking / Action Buttons */}
                      {(order.awb_code || order.estimated_delivery_date || isPaid) && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-900 uppercase tracking-wider mb-2">Order Status</h4>
                          <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm space-y-3">
                            {order.awb_code && (
                              <div>
                                <p className="text-xs text-slate-500 mb-1">Tracking Number</p>
                                <a
                                  href={getTrackingUrl(order.awb_code)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center text-sm font-bold text-emerald-600 hover:text-emerald-700 group transition-colors"
                                >
                                  {order.awb_code} <ArrowRightIcon className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                                </a>
                              </div>
                            )}
                            {order.estimated_delivery_date && (
                              <div>
                                <p className="text-xs text-slate-500 mb-1">Estimated Delivery</p>
                                <p className="text-sm font-medium text-slate-900">
                                  {new Date(order.estimated_delivery_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                                </p>
                              </div>
                            )}
                            {isPaid && !order.awb_code && (
                              <button
                                type="button"
                                onClick={() => refreshTracking(order.id)}
                                disabled={refreshingId === order.id}
                                className="w-full mt-2 inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-50"
                              >
                                {refreshingId === order.id ? (
                                  <span className="flex items-center gap-2">
                                    <svg className="animate-spin h-4 w-4 text-emerald-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Refreshing...
                                  </span>
                                ) : (
                                  "Track Shipment Status"
                                )}
                              </button>
                            )}

                            {isCancelable && (
                              <div className="pt-3 mt-3 border-t border-slate-100">
                                <button
                                  type="button"
                                  onClick={() => handleCancelOrder(order.id)}
                                  disabled={cancelingId === order.id}
                                  className="w-full inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-rose-700 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors disabled:opacity-50"
                                >
                                  {cancelingId === order.id ? (
                                    <span className="flex items-center gap-2">
                                      <svg className="animate-spin h-4 w-4 text-rose-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                      </svg>
                                      Canceling...
                                    </span>
                                  ) : (
                                    "Cancel Order"
                                  )}
                                </button>
                                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-3 text-center shadow-sm">
                                  <p className="text-[12px] font-medium text-amber-800 leading-snug flex items-center justify-center gap-2">
                                    <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    You can cancel this order because it has been less than 12 hours since placement and it hasn't been shipped yet.
                                  </p>
                                </div>
                              </div>
                            )}

                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-6">
                <span className="text-sm text-slate-500">Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={prevPage}
                    disabled={page <= 1}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={nextPage}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default OrderHistory;
