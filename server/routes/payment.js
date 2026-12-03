import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import crypto from "crypto";
import { supabase } from "../utils/supabase.js";
import { razorpay, RAZORPAY_KEY_ID } from "../utils/razorpay.js";
import { sendOrderPlacedEmails } from "./notifications.js";
import {
  getCredentials,
  buildOrderPayload,
  createOrder,
  getShiprocketRates,
  assignAwb,
} from "../utils/shiprocket.js";

const router = Router();

router.post("/create-order", requireAuth, async (req, res) => {
  try {
    const { user_id, items, shipping_address, shipping_amount = 0 } = req.body;
    if (!user_id || !items?.length || !shipping_address) {
      return res.status(400).json({ error: "Missing user_id, items, or shipping_address" });
    }
    if (req.auth.userId !== user_id) {
      return res.status(403).json({ error: "Access denied: User ID mismatch" });
    }

    // Price every item from the database, never from what the browser sent
    const ids = [...new Set(items.map((it) => it.id).filter(Boolean))];
    const { data: rows, error: priceError } = await supabase
      .from("products")
      .select("id, title, price, type")
      .in("id", ids);
    if (priceError) throw priceError;
    const byId = new Map((rows || []).map((r) => [r.id, r]));
    const firstAmount = (p) => {
      const m = String(p ?? "").replace(/,/g, "").match(/\d+(\.\d+)?/);
      return m ? Number(m[0]) : NaN;
    };
    const priced = [];
    for (const it of items) {
      const row = byId.get(it.id);
      const amount = row ? firstAmount(row.price) : NaN;
      const quantity = Math.max(1, Math.floor(Number(it.quantity) || 1));
      if (!row || !["kit", "single"].includes(row.type) || !(amount > 0)) {
        return res.status(400).json({ error: `Item not available to order: ${it.id}` });
      }
      priced.push({ id: row.id, title: row.title, price: row.price, amount, quantity });
    }

    const items_total_paise = priced.reduce((sum, it) => sum + Math.round(it.amount * 100) * it.quantity, 0);

    const shipping_paise = Math.round(Number(shipping_amount || 0) * 100);
    const total_amount_paise = items_total_paise + shipping_paise;

    if (total_amount_paise < 100) {
      return res.status(400).json({ error: "Minimum order amount is ₹1" });
    }

    const orderItems = priced.map((it) => ({
      product_id: it.id,
      title: it.title,
      price: it.price,
      quantity: it.quantity,
    }));

    const total_amount = total_amount_paise / 100;

    const { data: dbOrder, error: dbError } = await supabase
      .from("orders")
      .insert({
        user_id,
        status: "Pending",
        total_amount,
        shipping_address,
        shipping_amount: shipping_amount ? Number(shipping_amount) : 0,
        items: orderItems,
      })
      .select("id")
      .single();

    if (dbError) {
      console.error("Supabase order error:", dbError);
      return res.status(500).json({ error: dbError.message });
    }

    const razorpayOrder = await razorpay.orders.create({
      amount: total_amount_paise,
      currency: "INR",
      receipt: dbOrder.id,
      notes: { order_id: dbOrder.id },
    });

    await supabase
      .from("orders")
      .update({ razorpay_order_id: razorpayOrder.id })
      .eq("id", dbOrder.id);

    res.json({
      order_id: dbOrder.id,
      razorpay_order_id: razorpayOrder.id,
      amount: total_amount_paise,
      key_id: RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ error: err.message || "Failed to create order" });
  }
});

router.post("/verify-payment", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !order_id) {
      return res.status(400).json({ error: "Missing payment details" });
    }

    const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto
      .createHmac("sha256", RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: "Payment verification failed" });
    }

    const { data: order, error: fetchError } = await supabase
      .from("orders")
      .select("id, user_id, items, total_amount, shipping_address")
      .eq("id", order_id)
      .single();

    if (fetchError || !order) {
      return res.status(404).json({ error: "Order not found" });
    }

    await supabase
      .from("orders")
      .update({
        status: "Processing",
        razorpay_payment_id,
        razorpay_order_id,
      })
      .eq("id", order_id);

    const addr = order.shipping_address || {};
    let customerEmail = addr.email?.trim();
    if (!customerEmail && order.user_id) {
      try {
        const { data } = await supabase.auth.admin.getUserById(order.user_id);
        customerEmail = data?.user?.email?.trim();
      } catch (_) {}
    }
    const customerName = [addr.firstName, addr.lastName].filter(Boolean).join(" ") || "Customer";
    const customerPhone = addr.phone || "";
    const shippingAddress = [addr.address, [addr.city, addr.state, addr.pinCode].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    const emailItems = (order.items || []).map((i) => ({
      id: i.product_id || i.id,
      name: i.title || i.name || "Item",
      price: i.price,
      quantity: i.quantity || 1,
    }));

    for (const item of order.items || []) {
      const idToDecrement = item.product_id || item.id;
      if (!idToDecrement) continue;

      const { data: product } = await supabase
        .from("products")
        .select("stock")
        .eq("id", idToDecrement)
        .single();
        
      if (product) {
        const newStock = Math.max(0, (product.stock ?? 0) - (item.quantity || 1));
        const { error } = await supabase.from("products").update({ stock: newStock }).eq("id", idToDecrement);
        if (error) {
          console.error("Failed to decrement stock for item:", idToDecrement, error);
        }
      }
    }

    // Auto-create Shiprocket order and assign AWB after payment
    let awbCode = "";
    let shipmentStatus = "";
    if (getCredentials().hasCredentials) {
      try {
        const buyer = {
          name: [addr.firstName, addr.lastName].filter(Boolean).join(" ") || "Customer",
          email: addr.email || "",
          phone: addr.phone || "",
          address: addr.address || "",
          city: addr.city || "Not Provided",
          state: addr.state || "Not Provided",
          pin: addr.pinCode || "",
        };
        const srItems = (order.items || []).map((i) => ({
          id: i.product_id || i.id,
          name: i.title || i.name || "Item",
          price: Number(String(i.price || 0).replace(/[^0-9.]/g, "")),
          quantity: i.quantity || 1,
        }));
        const ids = [...new Set(srItems.map((i) => i.id).filter(Boolean))];
        const { data: products } = await supabase
          .from("products")
          .select("id, weight, description, length_cm, breadth_cm, height_cm")
          .in("id", ids);
        const productsFromDb = {};
        (products || []).forEach((p) => {
          productsFromDb[p.id] = {
            weight: p.weight,
            description: p.description,
            length_cm: p.length_cm,
            breadth_cm: p.breadth_cm,
            height_cm: p.height_cm,
          };
        });
        const payload = buildOrderPayload({
          orderId: order_id,
          buyer,
          items: srItems,
          subTotal: order.total_amount,
          productsFromDb,
        });
        const result = await createOrder(payload);
        const shipmentId = result?.shipment_id ?? result?.order?.shipments?.[0]?.id ?? null;
        const shiprocketOrderId = result?.order?.id ?? result?.order_id ?? result?.order?.order_id ?? null;
        if (shipmentId && buyer.pin) {
          try {
            const ratesResult = await getShiprocketRates({
              deliveryPostcode: String(buyer.pin || "").replace(/\D/g, "").slice(0, 6),
              weightKg: payload.weight,
              cod: 0,
              mode: "Surface",
            });
            const awbResult = await assignAwb(shipmentId, ratesResult.courierId);
            if (awbResult.awb_code || awbResult.status) {
              result.awb_code = awbResult.awb_code ?? result.awb_code;
              result.shipment_status = awbResult.status ?? result.status;
            }
          } catch (awbErr) {
            console.warn("[Payment] Shiprocket AWB assign failed:", awbErr?.message);
          }
        }
        awbCode = result.awb_code || "";
        shipmentStatus = result.shipment_status || result.status || "";
        const updatePayload = {};
        if (result.awb_code) updatePayload.awb_code = result.awb_code;
        if (shipmentStatus) updatePayload.shipment_status = shipmentStatus;
        if (shiprocketOrderId != null) updatePayload.shiprocket_order_id = shiprocketOrderId;
        if (Object.keys(updatePayload).length > 0) {
          await supabase.from("orders").update(updatePayload).eq("id", order_id);
        }
      } catch (srErr) {
        console.error("[Payment] Shiprocket order creation failed:", srErr?.message);
      }
    }

    if (customerEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      try {
        await sendOrderPlacedEmails({
          customerEmail,
          customerName,
          customerPhone,
          orderId: order_id,
          items: emailItems,
          total: order.total_amount,
          shippingAddress,
          paymentId: razorpay_payment_id,
          awbCode,
          shipmentStatus,
        });
      } catch (mailErr) {
        console.error("[Payment] Order confirmation email failed:", mailErr?.message);
      }
    }

    res.json({ success: true, order_id });
  } catch (err) {
    console.error("Verify payment error:", err);
    res.status(500).json({ error: err.message || "Verification failed" });
  }
});

export default router;
