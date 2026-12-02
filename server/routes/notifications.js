import express from "express";
import nodemailer from "nodemailer";
import { supabase } from "../utils/supabase.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

const BRAND = "Eucrasia";
const SITE = "eucrasia.in";

/** Escape HTML for safe insertion into email */
function escapeHtml(s) {
  if (s == null || typeof s !== "string") return "";
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Parse mixed currency strings to strict Numbers safely */
function parsePrice(value) {
  return Number(String(value || 0).replace(/[^0-9.]/g, "")) || 0;
}

function isValidImageUrl(url) {
  return typeof url === "string" && url.trim().length > 0 && /^https?:\/\//i.test(url) && !url.startsWith("data:");
}

/** Enrich order items with product images (products use 'image' column) */
async function enrichItemsWithImages(items) {
  if (!Array.isArray(items) || items.length === 0) return items;
  const ids = [...new Set(items.map((i) => i.product_id || i.id).filter(Boolean))];
  if (ids.length === 0) return items;
  const { data: products } = await supabase.from("products").select("id, image").in("id", ids);
  const imgMap = {};
  (products || []).forEach((p) => {
    if (isValidImageUrl(p.image)) imgMap[p.id] = p.image;
  });
  return items.map((i) => {
    const pid = i.product_id || i.id;
    const url = i.image || (pid ? imgMap[pid] : null);
    return { ...i, name: i.title || i.name || "Item", image: isValidImageUrl(url) ? url : null };
  });
}

/** Build notification payload from order (Eucrasia schema: shipping_address jsonb, items, razorpay_payment_id) */
function buildPayloadFromOrder(order) {
  const addr = order.shipping_address || {};
  const customerName = [addr.firstName, addr.lastName].filter(Boolean).join(" ") || "Customer";
  const customerEmail = addr.email?.trim() || "";
  const customerPhone = addr.phone || "";
  const shippingAddress = [
    addr.address,
    [addr.city, addr.state, addr.pinCode].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");
  const items = (order.items || []).map((i) => ({
    id: i.product_id || i.id,
    name: i.title || i.name || "Item",
    price: i.price,
    quantity: i.quantity || 1,
  }));
  return {
    customerName,
    customerEmail,
    customerPhone,
    orderId: order.id,
    items,
    total: order.total_amount,
    shippingAddress,
    paymentId: order.razorpay_payment_id || "",
    awbCode: order.awb_code || "",
    shipmentStatus: order.shipment_status || "",
  };
}

/** Get customer email from order (shipping_address or auth) */
async function getCustomerEmailForOrder(order) {
  const addr = order.shipping_address || {};
  let email = addr.email?.trim();
  let name = [addr.firstName, addr.lastName].filter(Boolean).join(" ") || "Customer";
  let phone = addr.phone || "";
  if (!email && order.user_id) {
    const { data } = await supabase.auth.admin.getUserById(order.user_id);
    const u = data?.user;
    if (u) {
      email = u.email?.trim() || u.user_metadata?.email?.trim();
      name = u.user_metadata?.full_name || name;
    }
  }
  return { email, name, phone };
}

function createTransporter() {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) throw new Error("SMTP credentials missing (SMTP_USER/SMTP_PASS)");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user, pass },
    pool: true,
    maxConnections: 3,
  });
}

const mailHeaders = {
  "Precedence": "auto",
  "Auto-Submitted": "auto-generated",
  "X-Mailer": `${BRAND} Order System`,
};

// ---- Order Placed ----
function buildOrderPlacedCustomerHtml(p) {
  const orderShort = String(p.orderId).slice(-8).toUpperCase();
  const itemRows = (p.items || [])
    .map((i) => {
      const imgCell = i.image 
        ? `<td style="padding:8px 0;width:56px"><img src="${i.image}" width="48" height="48" alt="${escapeHtml(i.name)}" style="border-radius:6px;object-fit:cover;display:block;border:1px solid #e5e7eb"/></td>` 
        : `<td style="padding:8px 0;width:56px"></td>`;
      return `<tr>${imgCell}<td style="padding:8px 0;vertical-align:middle">${escapeHtml(i.name || "Item")} <span style="color:#64748b;font-size:12px">x${i.quantity || 1}</span></td><td style="text-align:right;font-weight:600;vertical-align:middle">₹${(parsePrice(i.price) * (i.quantity || 1)).toFixed(2)}</td></tr>`;
    })
    .join("");
  const awbBlock = p.awbCode
    ? `<div style="margin-top:16px;padding:12px;background:#f0fdfa;border-radius:8px;border-left:4px solid #047857"><p style="margin:0 0 4px;font-size:12px;color:#666">AWB / Tracking</p><p style="margin:0;font-weight:600;color:#047857">${escapeHtml(p.awbCode)}</p><a href="https://shiprocket.in/shipment-tracking" style="color:#047857">Track shipment →</a></div>`
    : "";
  return `<!DOCTYPE html><html><head><meta charset="utf-8"></head><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333">
<div style="background:linear-gradient(135deg,#047857 0%,#059669 100%);color:#fff;padding:24px;text-align:center;border-radius:12px 12px 0 0">
<h1 style="margin:0;font-size:22px">${BRAND}</h1>
<p style="margin:4px 0 0;font-size:13px;opacity:0.9">Ayurvedic Wellness</p>
</div>
<div style="padding:24px;background:#fff;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">
<p style="font-size:16px">Hi ${escapeHtml(p.customerName)},</p>
<p>Thank you for your order. Here is your confirmation:</p>
<div style="background:#f8fafc;padding:16px;border-radius:8px;margin:16px 0">
<p style="margin:0 0 4px;font-size:12px;color:#64748b">Order ID</p>
<p style="margin:0;font-size:18px;font-weight:700;color:#047857">#${orderShort}</p>
</div>
<table style="width:100%;border-collapse:collapse;margin:16px 0">
${itemRows}
<tr style="border-top:2px solid #e5e7eb"><td style="padding:12px 0;font-weight:600">Total</td><td style="text-align:right;font-size:18px;font-weight:700;color:#047857">₹${(Number(p.total) || 0).toFixed(2)}</td></tr>
</table>
<div style="border:1px solid #e5e7eb;padding:16px;border-radius:8px">
<p style="margin:0 0 4px;font-size:12px;color:#64748b">Shipping to</p>
<p style="margin:0">${escapeHtml(p.shippingAddress)}</p>
<p style="margin:8px 0 0;font-size:12px;color:#666">Payment ID: ${escapeHtml(p.paymentId)}</p>
${awbBlock}
</div>
<p style="margin:24px 0 0;font-size:12px;color:#64748b">You received this because you placed an order at ${SITE}. Reply to this email for any queries.</p>
<p style="margin:8px 0 0;font-size:12px;color:#94a3b8">${BRAND} | ${SITE}</p>
</div></body></html>`;
}

function buildOrderPlacedAdminHtml(p) {
  const itemList = (p.items || []).map((i) => {
    const imgNode = i.image ? `<img src="${i.image}" width="32" height="32" style="vertical-align:middle;border-radius:4px;margin-right:8px;border:1px solid #e5e7eb"/>` : "";
    return `<div style="margin-bottom:8px;display:flex;align-items:center">${imgNode} <span>${escapeHtml(i.name || "Item")} x${i.quantity || 1} — ₹${(parsePrice(i.price) * (i.quantity || 1)).toFixed(2)}</span></div>`;
  }).join("");
  return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px">
<h2 style="color:#047857">New Order #${escapeHtml(String(p.orderId).slice(-8).toUpperCase())}</h2>
<table style="width:100%;font-size:14px">
<tr><td style="padding:6px 0;font-weight:600;width:120px">Customer</td><td>${escapeHtml(p.customerName)} (${escapeHtml(p.customerEmail)})</td></tr>
<tr><td style="padding:6px 0;font-weight:600">Phone</td><td>${escapeHtml(p.customerPhone)}</td></tr>
<tr><td style="padding:6px 0;font-weight:600">Items</td><td>${itemList}</td></tr>
<tr><td style="padding:6px 0;font-weight:600">Total</td><td style="font-weight:700;color:#047857">₹${(Number(p.total) || 0).toFixed(2)}</td></tr>
<tr><td style="padding:6px 0;font-weight:600">Ship to</td><td>${escapeHtml(p.shippingAddress)}</td></tr>
<tr><td style="padding:6px 0;font-weight:600">Payment ID</td><td>${escapeHtml(p.paymentId)}</td></tr>
${p.awbCode ? `<tr><td style="padding:6px 0;font-weight:600">AWB</td><td>${escapeHtml(p.awbCode)}</td></tr>` : ""}
</table>
<p style="margin:16px 0 0;font-size:12px;color:#64748b">${BRAND} Admin</p>
</body></html>`;
}

// ---- Order Received (Delivered) ----
function buildOrderReceivedHtml(p) {
  const orderShort = String(p.orderId).slice(-8).toUpperCase();
  return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333">
<div style="background:linear-gradient(135deg,#047857 0%,#059669 100%);color:#fff;padding:24px;text-align:center;border-radius:12px">
<h1 style="margin:0;font-size:22px">${BRAND}</h1>
</div>
<div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">
<p style="font-size:16px">Hi ${escapeHtml(p.customerName)},</p>
<p>Your order <strong>#${orderShort}</strong> has been delivered. We hope you enjoy your Ayurvedic wellness products.</p>
<p>Thank you for choosing ${BRAND}. We'd love to hear your feedback.</p>
<p style="margin:24px 0 0;font-size:12px;color:#64748b">${BRAND} | ${SITE}</p>
</div></body></html>`;
}

// ---- Order Cancelled ----
function buildOrderCancelledHtml(p) {
  const orderShort = String(p.orderId).slice(-8).toUpperCase();
  return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333">
<div style="background:#dc2626;color:#fff;padding:24px;text-align:center;border-radius:12px 12px 0 0">
<h1 style="margin:0;font-size:22px">${BRAND}</h1>
<p style="margin:4px 0 0;font-size:13px">Order Cancelled</p>
</div>
<div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">
<p style="font-size:16px">Hi ${escapeHtml(p.customerName)},</p>
<p>Your order <strong>#${orderShort}</strong> has been cancelled.</p>
${p.reason ? `<p style="color:#64748b;font-size:14px">Reason: ${escapeHtml(p.reason)}</p>` : ""}
<p>If you have any questions, please reply to this email.</p>
<p style="margin:24px 0 0;font-size:12px;color:#64748b">${BRAND} | ${SITE}</p>
</div></body></html>`;
}

// ---- Refund ----
function buildRefundHtml(p) {
  const orderShort = String(p.orderId).slice(-8).toUpperCase();
  return `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;color:#333">
<div style="background:linear-gradient(135deg,#047857 0%,#059669 100%);color:#fff;padding:24px;text-align:center;border-radius:12px">
<h1 style="margin:0;font-size:22px">${BRAND}</h1>
<p style="margin:4px 0 0;font-size:13px">Refund Processed</p>
</div>
<div style="padding:24px;border:1px solid #e5e7eb;border-top:none;border-radius:0 0 12px 12px">
<p style="font-size:16px">Hi ${escapeHtml(p.customerName)},</p>
<p>We have processed a refund of <strong>₹${(Number(p.amount) || 0).toFixed(2)}</strong> for your order <strong>#${orderShort}</strong>.</p>
<p>The amount will be credited to your original payment method within 5-7 business days.</p>
${p.reason ? `<p style="color:#64748b;font-size:14px">Reason: ${escapeHtml(p.reason)}</p>` : ""}
<p style="margin:24px 0 0;font-size:12px;color:#64748b">${BRAND} | ${SITE}</p>
</div></body></html>`;
}

/** Send order-placed emails (customer + admin). Exported for payment verify. */
export async function sendOrderPlacedEmails(payload) {
  const { customerEmail, orderId, items, ...rest } = payload;
  if (!customerEmail || !orderId) throw new Error("customerEmail and orderId required");

  let enrichedItems = await enrichItemsWithImages(items || []);
  const p = { ...rest, customerEmail, orderId, items: enrichedItems };

  const fromUser = process.env.SMTP_USER;
  const adminEmail = process.env.ADMIN_EMAIL || fromUser;
  const fromAddress = `"${BRAND} Orders" <${fromUser}>`;

  const transporter = createTransporter();
  const orderShort = String(orderId).slice(-8).toUpperCase();

  const results = await Promise.allSettled([
    transporter.sendMail({
      from: fromAddress,
      to: customerEmail,
      subject: `Order Confirmation #${orderShort} — ${BRAND}`,
      html: buildOrderPlacedCustomerHtml(p),
      headers: mailHeaders,
    }),
    transporter.sendMail({
      from: fromAddress,
      to: adminEmail,
      subject: `New Order #${orderShort} — ${p.customerName}`,
      html: buildOrderPlacedAdminHtml(p),
      headers: mailHeaders,
    }),
  ]);

  const success = results.every((r) => r.status === "fulfilled");
  console.log("[Notifications] order-placed:", success ? "ok" : "failed", results.map((r) => r.status));
  return { success, results };
}

/** POST /api/notifications/order-placed — fetch order from DB and send */
router.post("/order-placed", requireAuth, async (req, res) => {
  try {
    if (!req.auth.isAdmin) return res.status(403).json({ success: false, message: "Admin access required" });
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: "orderId required" });

    const { data: order, error } = await supabase.from("orders").select("*").eq("id", orderId).single();
    if (error || !order) return res.status(404).json({ success: false, message: "Order not found" });

    const { email, name, phone } = await getCustomerEmailForOrder(order);
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ success: false, message: "Customer email not found for this order" });
    }

    const payload = buildPayloadFromOrder(order);
    payload.customerEmail = email;
    payload.customerName = name;
    payload.customerPhone = phone;

    const out = await sendOrderPlacedEmails(payload);
    if (!out.success) return res.status(502).json({ success: false, message: "Email send failed", results: out.results });
    res.json({ success: true, results: out.results });
  } catch (err) {
    console.error("[Notifications] order-placed:", err?.message);
    res.status(500).json({ success: false, message: err?.message || "Server error" });
  }
});

/** POST /api/notifications/order-received — order delivered (customer + admin) */
router.post("/order-received", requireAuth, async (req, res) => {
  try {
    if (!req.auth.isAdmin) return res.status(403).json({ success: false, message: "Admin access required" });
    const { orderId } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: "orderId required" });

    const { data: order, error } = await supabase.from("orders").select("id, user_id, shipping_address").eq("id", orderId).single();
    if (error || !order) return res.status(404).json({ success: false, message: "Order not found" });

    const { email, name } = await getCustomerEmailForOrder(order);
    if (!email) return res.status(400).json({ success: false, message: "Customer email not found" });

    const fromUser = process.env.SMTP_USER;
    const adminEmail = process.env.ADMIN_EMAIL || fromUser;
    const orderShort = String(orderId).slice(-8).toUpperCase();
    const p = { customerName: name, orderId };

    const transporter = createTransporter();
    await Promise.all([
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: email,
        subject: `Order Delivered #${orderShort} — ${BRAND}`,
        html: buildOrderReceivedHtml(p),
        headers: mailHeaders,
      }),
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: adminEmail,
        subject: `Order Delivered #${orderShort} — ${name}`,
        html: `<p>Order #${orderShort} marked as delivered. Customer: ${escapeHtml(name)} (${escapeHtml(email)})</p>`,
        headers: mailHeaders,
      }),
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error("[Notifications] order-received:", err?.message);
    res.status(500).json({ success: false, message: err?.message || "Server error" });
  }
});

/** POST /api/notifications/order-cancelled */
router.post("/order-cancelled", requireAuth, async (req, res) => {
  try {
    if (!req.auth.isAdmin) return res.status(403).json({ success: false, message: "Admin access required" });
    const { orderId, reason } = req.body;
    if (!orderId) return res.status(400).json({ success: false, message: "orderId required" });

    const { data: order, error } = await supabase.from("orders").select("id, user_id, shipping_address").eq("id", orderId).single();
    if (error || !order) return res.status(404).json({ success: false, message: "Order not found" });

    const { email, name } = await getCustomerEmailForOrder(order);
    if (!email) return res.status(400).json({ success: false, message: "Customer email not found" });

    const fromUser = process.env.SMTP_USER;
    const adminEmail = process.env.ADMIN_EMAIL || fromUser;
    const orderShort = String(orderId).slice(-8).toUpperCase();
    const p = { customerName: name, orderId, reason };

    const transporter = createTransporter();
    await Promise.all([
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: email,
        subject: `Order Cancelled #${orderShort} — ${BRAND}`,
        html: buildOrderCancelledHtml(p),
        headers: mailHeaders,
      }),
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: adminEmail,
        subject: `Order Cancelled #${orderShort} — ${name}`,
        html: `<p>Order #${orderShort} cancelled. Customer: ${escapeHtml(name)} (${escapeHtml(email)}). ${reason ? `Reason: ${escapeHtml(reason)}` : ""}</p>`,
        headers: mailHeaders,
      }),
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error("[Notifications] order-cancelled:", err?.message);
    res.status(500).json({ success: false, message: err?.message || "Server error" });
  }
});

/** POST /api/notifications/refund */
router.post("/refund", requireAuth, async (req, res) => {
  try {
    if (!req.auth.isAdmin) return res.status(403).json({ success: false, message: "Admin access required" });
    const { orderId, amount, reason } = req.body;
    if (!orderId || amount == null) return res.status(400).json({ success: false, message: "orderId and amount required" });

    const { data: order, error } = await supabase.from("orders").select("id, user_id, shipping_address").eq("id", orderId).single();
    if (error || !order) return res.status(404).json({ success: false, message: "Order not found" });

    const { email, name } = await getCustomerEmailForOrder(order);
    if (!email) return res.status(400).json({ success: false, message: "Customer email not found" });

    const fromUser = process.env.SMTP_USER;
    const adminEmail = process.env.ADMIN_EMAIL || fromUser;
    const orderShort = String(orderId).slice(-8).toUpperCase();
    const p = { customerName: name, orderId, amount, reason };

    const transporter = createTransporter();
    await Promise.all([
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: email,
        subject: `Refund Processed #${orderShort} — ${BRAND}`,
        html: buildRefundHtml(p),
        headers: mailHeaders,
      }),
      transporter.sendMail({
        from: `"${BRAND}" <${fromUser}>`,
        to: adminEmail,
        subject: `Refund Processed #${orderShort} — ₹${(Number(amount) || 0).toFixed(2)}`,
        html: `<p>Refund of ₹${(Number(amount) || 0).toFixed(2)} for order #${orderShort}. Customer: ${escapeHtml(name)} (${escapeHtml(email)}). ${reason ? `Reason: ${escapeHtml(reason)}` : ""}</p>`,
        headers: mailHeaders,
      }),
    ]);
    res.json({ success: true });
  } catch (err) {
    console.error("[Notifications] refund:", err?.message);
    res.status(500).json({ success: false, message: err?.message || "Server error" });
  }
});

/** GET /api/notifications/test-email */
router.get("/test-email", requireAuth, async (req, res) => {
  try {
    if (!req.auth.isAdmin) return res.status(403).json({ success: false, message: "Admin access required" });
    const to = req.query.to || process.env.ADMIN_EMAIL || process.env.SMTP_USER;
    if (!to) return res.status(400).json({ success: false, message: "Provide ?to=email or set ADMIN_EMAIL" });
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"${BRAND}" <${process.env.SMTP_USER}>`,
      to,
      subject: `✅ ${BRAND} SMTP Test`,
      html: `<p>If you received this, SMTP is working correctly.</p><p>${BRAND} | ${SITE}</p>`,
    });
    res.json({ success: true, message: `Test email sent to ${to}` });
  } catch (err) {
    console.error("[Notifications] test-email:", err?.message);
    res.status(500).json({ success: false, message: err?.message || "SMTP test failed" });
  }
});

export default router;
