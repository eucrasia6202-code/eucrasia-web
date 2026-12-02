import React, { useState } from "react";
import { supabase } from "../../supabaseClient";
import { invalidateCache } from "../../utils/fetchCache";
import { usePaginatedFetch } from "../../hooks/usePaginatedFetch";

const API_URL = import.meta.env.VITE_API_URL || "https://api.eucrasia.in";

const ORDERS_LIST_COLUMNS =
  "id, user_id, status, total_amount, razorpay_payment_id, razorpay_order_id, shipping_address, items, awb_code, shipment_status, shiprocket_order_id, delivered_at, estimated_delivery_date, created_at";

const formatOrderId = (id) => String(id || "").slice(-8).toUpperCase();

const formatCustomer = (addr) => {
  if (!addr || typeof addr !== "object") return "—";
  const name = [addr.firstName, addr.lastName].filter(Boolean).join(" ");
  return name || addr.email || "—";
};

const formatAddress = (addr) => {
  if (!addr || typeof addr !== "object") return "";
  return [addr.address, [addr.city, addr.state, addr.pinCode].filter(Boolean).join(", ")].filter(Boolean).join(", ");
};

const getTrackingUrl = (awb) =>
  awb ? `https://shiprocket.in/shipment-tracking?awb=${encodeURIComponent(awb)}` : "https://shiprocket.in/shipment-tracking";

const OrderManagement = () => {
  const [expandedId, setExpandedId] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [initialStoredPage] = useState(() => Number(localStorage.getItem('admin_orders_page')) || 1);

  const {
    data: orders,
    loading,
    page,
    totalPages,
    totalCount,
    nextPage,
    prevPage,
    refresh,
  } = usePaginatedFetch("orders", ORDERS_LIST_COLUMNS, {
    orderBy: "created_at",
    orderAsc: false,
    cacheKey: "admin:orders",
    pageSize: 10,
    initialPage: initialStoredPage
  });

  React.useEffect(() => {
    localStorage.setItem('admin_orders_page', page);
  }, [page]);

  const updateStatus = async (id, newStatus) => {
    setUpdating(id);
    try {
      const { error } = await supabase.from("orders").update({ status: newStatus }).eq("id", id);

      if (error) {
        alert("Error updating status: " + (error.message || "Unknown error"));
        return;
      }

      invalidateCache("admin:orders:");
      refresh();

      if (newStatus === "Delivered" || newStatus === "Cancelled") {
        try {
          const endpoint = newStatus === "Delivered" ? "/api/notifications/order-received" : "/api/notifications/order-cancelled";
          await fetch(`${API_URL}${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: id, ...(newStatus === "Cancelled" && { reason: "Cancelled by admin" }) }),
          });
        } catch (notifErr) {
          console.warn("Notification send failed:", notifErr?.message);
        }
      }
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-6 px-4 sm:px-0">Order Management</h1>
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white shadow rounded-xl overflow-hidden">
          {orders.length === 0 ? (
            <div className="p-12 text-center text-slate-500">No orders found.</div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Order</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Customer</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider hidden sm:table-cell">Date</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Total</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Payment</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {orders.map((order) => {
                      const addr = order.shipping_address || {};
                      const isExpanded = expandedId === order.id;
                      return (
                        <React.Fragment key={order.id}>
                          <tr className="hover:bg-slate-50/50">
                            <td className="px-4 sm:px-6 py-4">
                              <button
                                type="button"
                                onClick={() => setExpandedId(isExpanded ? null : order.id)}
                                className="font-mono text-sm font-medium text-slate-900 hover:text-emerald-700"
                              >
                                #{formatOrderId(order.id)}
                              </button>
                            </td>
                            <td className="px-4 sm:px-6 py-4 text-sm text-slate-600">
                              {formatCustomer(addr)}
                              {addr.email && (
                                <span className="block text-xs text-slate-400 truncate max-w-[140px]">{addr.email}</span>
                              )}
                            </td>
                            <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500 hidden sm:table-cell">
                              {new Date(order.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                            </td>
                            <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                              ₹{Number(order.total_amount || 0).toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                              {order.razorpay_payment_id ? (
                                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Paid</span>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>
                            <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 inline-flex text-xs font-semibold rounded-full ${
                                  order.status === "Delivered"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : order.status === "Cancelled"
                                    ? "bg-red-100 text-red-800"
                                    : order.status === "Shipped"
                                    ? "bg-blue-100 text-blue-800"
                                    : order.status === "Processing"
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-slate-100 text-slate-700"
                                }`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="px-4 sm:px-6 py-4">
                              <select
                                value={order.status}
                                onChange={(e) => updateStatus(order.id, e.target.value)}
                                disabled={updating === order.id}
                                className="block w-full min-w-[120px] py-2 px-3 border border-slate-200 rounded-lg text-sm focus:ring-emerald-500 focus:border-emerald-500 disabled:opacity-50"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                          {isExpanded && (
                            <tr>
                              <td colSpan={7} className="px-4 sm:px-6 py-4 bg-slate-50/80">
                                <div className="grid gap-4 sm:grid-cols-2 text-sm">
                                  <div>
                                    <p className="font-semibold text-slate-700 mb-2">Shipping</p>
                                    <p className="text-slate-600">{formatAddress(addr) || "—"}</p>
                                    {addr.phone && <p className="mt-1 text-slate-500">{addr.phone}</p>}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-slate-700 mb-2">Items</p>
                                    <ul className="space-y-1 text-slate-600">
                                      {(order.items || []).map((item, i) => (
                                        <li key={i}>
                                          {item.title || item.name || "Item"} × {item.quantity || 1} — ₹
                                          {((Number(item.price) || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                  {order.awb_code && (
                                    <div className="sm:col-span-2">
                                      <p className="font-semibold text-slate-700 mb-1">Tracking</p>
                                      <a
                                        href={getTrackingUrl(order.awb_code)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-emerald-700 hover:text-emerald-800 font-medium"
                                      >
                                        AWB: {order.awb_code} →
                                      </a>
                                      {order.shipment_status && (
                                        <span className="ml-2 text-slate-500">({order.shipment_status})</span>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {totalPages > 1 && (
                <div className="px-4 sm:px-6 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-sm text-slate-500">
                    Page {page} of {totalPages} ({totalCount} orders)
                  </span>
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
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
