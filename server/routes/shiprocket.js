import express from "express";
import { createClient } from "@supabase/supabase-js";
import { requireAuth, verifyAuthWithRole } from "../middleware/auth.js";
import {
  getToken,
  getCredentials,
  buildOrderPayload,
  createOrder,
  getOrderByOrderId,
  getOrdersList,
  getTrackingByAwb,
  getShiprocketRates,
  assignAwb,
  computeChargeableWeightFromItems,
  cancelOrder,
} from "../utils/shiprocket.js";

const router = express.Router();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function getSupabaseAdmin() {
  if (!supabaseUrl || !serviceRoleKey) return null;
  return createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
}

router.get("/health", (req, res) => res.json({ ok: true, service: "shiprocket" }));

/**
 * POST /api/shiprocket/rates
 * Flow: Cart items → count weight from items → Shiprocket.
 * Checkout sends cart items; we sum weight (from DB/dashboard) and fetch rates from Shiprocket.
 * Returns the lowest available rate. Public (no auth) - used on checkout before payment.
 * Body: { deliveryPin: string, items: [{ id, quantity, weight?, length_cm?, breadth_cm?, height_cm? }] }
 */
router.post('/rates', async (req, res) => {
  try {
    const { deliveryPin, items: rawItems } = req.body || {};

    const items = Array.isArray(rawItems)
      ? rawItems.map((i) => ({ id: i.id ?? i.product_id, quantity: i.quantity ?? 1 })).filter((i) => i.id)
      : [];

    const pin = String(deliveryPin || '').replace(/\D/g, '').slice(0, 6);

    if (!pin || pin.length !== 6) {
      return res.status(400).json({
        success: false,
        message: 'Valid 6-digit delivery PIN required',
      });
    }

    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Cart is empty or items missing product IDs',
      });
    }

    // Fetch products for dynamic weight resolution (DB + description fallback)
    const admin = getSupabaseAdmin();
    const productsFromDb = {};
    const ids = [...new Set(items.map((i) => i.id).filter(Boolean))];
    if (admin && ids.length > 0) {
      const { data, error } = await admin.from('products').select('id, weight, description, length_cm, breadth_cm, height_cm').in('id', ids);
      if (!error && data?.length) {
        data.forEach((p) => {
          productsFromDb[p.id] = { weight: p.weight, description: p.description, length_cm: p.length_cm, breadth_cm: p.breadth_cm, height_cm: p.height_cm };
        });
      }
    }

    const { chargeableWeight } = computeChargeableWeightFromItems(items, productsFromDb);

    if (process.env.NODE_ENV !== 'production') {
      console.log('SHIPROCKET RATES DEBUG', {
        deliveryPostcode: deliveryPin,
        chargeableWeight,
      });
    }

    const result = await getShiprocketRates({
      deliveryPostcode: pin,
      weightKg: chargeableWeight,
      cod: 0, // Prepaid (Razorpay)
      mode: 'Surface',
    });

    res.json({
      success: true,
      shippingCharge: result.shippingCharge,
      courierId: result.courierId,
      courierName: result.courierName,
      estimatedDays: result.estimatedDays,
      weightUsedKg: Math.round(chargeableWeight * 100) / 100,
    });
  } catch (err) {
    const msg = err.message || 'Failed to fetch shipping rates';
    if (process.env.NODE_ENV !== 'production') {
      console.error('[Shiprocket rates] Error:', msg);
    }
    const isConfig = msg.includes('not configured');
    const isClient = msg.includes('required') || msg.includes('empty');
    const isAuth = /unauthorized|permission|invalid|credential/i.test(msg);
    const userMessage = isAuth
      ? 'Shiprocket auth failed. Verify SHIPROCKET_EMAIL and SHIPROCKET_PASSWORD in .env, then restart the server.'
      : msg;
    const status = isConfig ? 500 : isClient ? 400 : 200;
    res.status(status).json({
      success: false,
      message: userMessage,
    });
  }
});

/**
 * POST /api/shiprocket/login
 * Optional: test auth. Returns token info (not the token itself for security).
 */
router.post('/login', async (req, res) => {
  try {
    const { hasCredentials } = getCredentials();
    if (!hasCredentials) {
      return res.status(500).json({
        success: false,
        message: 'Shiprocket credentials not configured',
      });
    }
    const token = await getToken();
    res.json({
      success: true,
      message: 'Login successful',
      tokenLength: token?.length ?? 0,
    });
  } catch (err) {
    res.status(403).json({
      success: false,
      message: err.message || 'Shiprocket login failed',
    });
  }
});

/**
 * POST /api/shiprocket/create-order
 * Main endpoint: create shipment order in Shiprocket.
 * Body: { orderId, buyer: { name, email, phone, address, city, state, pin }, items, subTotal }
 * Requires auth; verifies order belongs to user.
 */
router.post('/create-order', requireAuth, async (req, res) => {
  try {
    const { orderId, buyer, items, subTotal } = req.body;
    const userId = req.auth?.userId;

    if (!orderId || !buyer || !items || !Array.isArray(items) || subTotal == null) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: orderId, buyer, items, subTotal',
      });
    }

    // Verify order belongs to authenticated user
    const admin = getSupabaseAdmin();
    if (admin && userId) {
      const { data: order, error } = await admin.from('orders').select('user_id').eq('id', orderId).single();
      if (error || !order || order.user_id !== userId) {
        return res.status(403).json({ success: false, message: 'Order not found or access denied' });
      }
    }

    // Fetch products for dynamic weight resolution (DB + description fallback)
    const productsFromDb = {};
    const ids = [...new Set((items || []).map((i) => i.id).filter(Boolean))];
    if (admin && ids.length > 0) {
      const { data, error } = await admin.from('products').select('id, weight, description, length_cm, breadth_cm, height_cm').in('id', ids);
      if (error) {
        console.warn('[Shiprocket] Could not fetch products:', error.message);
      } else if (data?.length) {
        data.forEach((p) => {
          productsFromDb[p.id] = { weight: p.weight, description: p.description, length_cm: p.length_cm, breadth_cm: p.breadth_cm, height_cm: p.height_cm };
        });
      }
    }

    const payload = buildOrderPayload({ orderId, buyer, items, subTotal, productsFromDb });
    const result = await createOrder(payload);

    const shipmentId = result?.shipment_id ?? result?.order?.shipments?.[0]?.id ?? null;
    const shiprocketOrderId = result?.order?.id ?? result?.order_id ?? result?.order?.order_id ?? null;

    // Auto-assign lowest-rate courier and generate AWB (use chargeable weight to match rates)
    if (shipmentId && buyer?.pin) {
      try {
        const chargeableKg = payload.weight; // buildOrderPayload already uses chargeable weight
        const ratesResult = await getShiprocketRates({
          deliveryPostcode: String(buyer.pin || '').replace(/\D/g, '').slice(0, 6),
          weightKg: chargeableKg,
          cod: 0,
          mode: 'Surface',
        });
        const awbResult = await assignAwb(shipmentId, ratesResult.courierId);
        if (awbResult.awb_code || awbResult.status) {
          result.awb_code = awbResult.awb_code ?? result.awb_code;
          result.shipment_status = awbResult.status ?? result.status;
        }
      } catch (awbErr) {
        console.warn('[Shiprocket] Auto-assign AWB failed (order created):', awbErr.message);
      }
    }

    // Always save shiprocket_order_id + AWB when we have them (needed for view API + main site sync)
    if (admin && (result.awb_code || result.shipment_status || shiprocketOrderId)) {
      const updatePayload = {};
      if (result.awb_code) updatePayload.awb_code = result.awb_code;
      if (result.shipment_status) updatePayload.shipment_status = result.shipment_status;
      if (shiprocketOrderId != null) updatePayload.shiprocket_order_id = shiprocketOrderId;
      if (Object.keys(updatePayload).length > 0) {
        await admin.from('orders').update(updatePayload).eq('id', orderId);
      }
    }

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    const status = err.message?.includes('credentials') ? 500 : 502;
    res.status(status).json({
      success: false,
      message: err.message || 'Shiprocket order creation failed',
    });
  }
});

/**
 * GET /api/shiprocket/order/:orderId
 * Fetch order details from Shiprocket. Uses shiprocket_order_id first (Shiprocket API expects this),
 * then our UUID as fallback. Syncs AWB to DB for main site and dashboard.
 * Requires auth: order must belong to user, or user must be admin.
 */
router.get('/order/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId required' });
    }
    const auth = await verifyAuthWithRole(req.headers.authorization);
    if (!auth) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const admin = getSupabaseAdmin();
    const { data: row } = admin
      ? await admin.from('orders').select('user_id, shiprocket_order_id, status').eq('id', orderId).maybeSingle()
      : { data: null };
    if (!row) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (row.user_id !== auth.userId && !auth.isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    const srOrderId = row.shiprocket_order_id;
    const orderStatus = row.status;

    // Derive numeric order_id (same as create payload) for fallback when shiprocket_order_id is null
    const numericOrderId = (() => {
      const s = String(orderId || '').replace(/-/g, '');
      const num = parseInt(s.slice(0, 8), 16);
      return Number.isNaN(num) ? null : String(num);
    })();

    const idsToTry = [
      ...(srOrderId != null ? [String(srOrderId)] : []),
      ...(numericOrderId ? [numericOrderId] : []),
      orderId,
    ].filter(Boolean);

    let data;
    let lastErr;
    for (const tryId of idsToTry) {
      try {
        data = await getOrderByOrderId(tryId);
        break;
      } catch (err) {
        lastErr = err;
      }
    }

    if (!data) {
      // Fallback: list orders and find by our custom order_id (Shiprocket view may expect their id)
      try {
        const listRes = await getOrdersList({ page: 1, per_page: 100 });
        const raw = listRes?.data ?? listRes?.orders ?? listRes;
        const orders = Array.isArray(raw) ? raw : (raw?.data ? [raw.data] : []);
        const match = orders.find(
          (o) =>
            String(o.order_id || o.id || '') === orderId ||
            String(o.order_id || o.id || '') === (numericOrderId || '') ||
            (srOrderId != null && String(o.id || o.order_id || '') === String(srOrderId))
        );
        if (match) {
          data = match.order ?? match;
          if (!data || typeof data !== 'object') data = match;
          const srId = match.id ?? match.order_id ?? data?.id ?? data?.order_id;
          if (srId != null && !row.shiprocket_order_id && admin) {
            await admin.from('orders').update({ shiprocket_order_id: srId }).eq('id', orderId);
          }
        }
      } catch (listErr) {
        /* ignore */
      }
    }

    if (!data) {
      if (orderStatus === 'Cancelled' || /404|not found/i.test(String(lastErr?.message || ''))) {
        return res.json({ success: true, data: { status: 'CANCELLED', order_cancelled: true } });
      }
      console.error('[Shiprocket] Order view failed:', orderId, 'tried:', idsToTry, lastErr?.message);
      return res.status(502).json({
        success: false,
        message: lastErr?.message || 'Shiprocket order not found. Add AWB manually in Order Management.',
      });
    }
    if (admin && data) {
      // Save shiprocket_order_id from response when we don't have it (for future fetches)
      const srIdFromResponse = data.order?.id ?? data.id ?? data.order_id ?? data.order?.order_id;
      if (srIdFromResponse != null && !row.shiprocket_order_id) {
        await admin.from('orders').update({ shiprocket_order_id: srIdFromResponse }).eq('id', orderId);
      }

      // Extract AWB from various Shiprocket API response structures (view + list formats)
      const orderObj = data.order ?? data.data?.order ?? data;
      const shipments = orderObj?.shipments ?? (orderObj?.shipment ? [orderObj.shipment] : []) ?? data.shipments ?? (data.shipment ? [data.shipment] : []);
      const firstShipment = Array.isArray(shipments) ? shipments[0] : null;
      const track0 = data.tracking_data?.shipment_track?.[0] ?? data.tracking_data?.tracking_data?.shipment_track?.[0];
      const awbFromSr = data.awb_code ?? data.awb ?? data.awbCode
        ?? orderObj?.awb_code ?? orderObj?.awb ?? orderObj?.awbCode
        ?? firstShipment?.awb_code ?? firstShipment?.awb ?? firstShipment?.awbCode
        ?? data.order?.shipments?.[0]?.awb_code ?? data.order?.shipments?.[0]?.awb ?? data.order?.shipments?.[0]?.awbCode
        ?? data.order?.shipment?.awb_code ?? data.order?.shipment?.awb
        ?? data.shipments?.[0]?.awb_code ?? data.shipments?.[0]?.awb
        ?? data.shipment?.awb_code ?? data.shipment?.awb
        ?? track0?.awb ?? track0?.awb_code
        ?? data.tracking_data?.awb ?? data.tracking_data?.awb_code;
      const statusFromSr = data.status ?? orderObj?.status ?? data.shipment_status
        ?? firstShipment?.status ?? data.order?.shipments?.[0]?.status ?? data.order?.shipment?.status;
      const track = data.tracking_data?.shipment_track?.[0];
      const statusUpper = (statusFromSr || track?.current_status || '').toUpperCase();
      const trackForEdd = data.tracking_data?.shipment_track?.[0] ?? data.tracking_data?.tracking_data?.shipment_track?.[0];
      const eddRaw = trackForEdd?.edd ?? trackForEdd?.etd ?? data.tracking_data?.etd ?? data.tracking_data?.edd ?? firstShipment?.etd ?? firstShipment?.edd;

      if (awbFromSr || statusFromSr || eddRaw) {
        const { data: existing } = await admin.from('orders').select('awb_code, shipment_status, delivered_at, status').eq('id', orderId).maybeSingle();
        const payload = {};
        // Always update when we have AWB from Shiprocket (overwrites stale/empty)
        if (awbFromSr) payload.awb_code = String(awbFromSr).trim() || null;
        if (statusFromSr) payload.shipment_status = statusFromSr;
        if (eddRaw) {
          const eddDate = new Date(eddRaw);
          if (!isNaN(eddDate.getTime())) payload.estimated_delivery_date = eddDate.toISOString();
        }
        if (statusUpper === 'DELIVERED' && !existing?.delivered_at) {
          const scan = track?.scan;
          const lastScan = Array.isArray(scan) && scan.length ? scan[scan.length - 1] : null;
          payload.delivered_at = lastScan?.date ? new Date(lastScan.date).toISOString() : new Date().toISOString();
        }
        // If our DB says Cancelled but Shiprocket has AWB (order shipped), correct the status.
        // Shiprocket is source of truth - a shipped order cannot be "cancelled".
        if (awbFromSr && existing?.status === 'Cancelled') {
          payload.status = 'New';
        }
        if (Object.keys(payload).length > 0) {
          await admin.from('orders').update(payload).eq('id', orderId);
        }
      }
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('[Shiprocket] Order route error:', err);
    res.status(502).json({
      success: false,
      message: err.message || 'Failed to fetch Shiprocket order',
    });
  }
});

/**
 * GET /api/shiprocket/track/awb/:awb
 * Fetch tracking by AWB code. Saves estimated_delivery_date to order when available.
 */
router.get('/track/awb/:awb', async (req, res) => {
  try {
    const { awb } = req.params;
    if (!awb) {
      return res.status(400).json({ success: false, message: 'AWB code required' });
    }
    const data = await getTrackingByAwb(awb);
    const admin = getSupabaseAdmin();
    if (admin && data) {
      const track0 = data?.tracking_data?.shipment_track?.[0] ?? data?.tracking_data?.tracking_data?.shipment_track?.[0];
      const eddRaw = track0?.edd ?? track0?.etd ?? data?.tracking_data?.etd ?? data?.tracking_data?.edd;
      if (eddRaw) {
        const eddDate = new Date(eddRaw);
        if (!isNaN(eddDate.getTime())) {
          await admin.from('orders').update({ estimated_delivery_date: eddDate.toISOString() }).eq('awb_code', awb);
        }
      }
    }
    res.json({ success: true, data });
  } catch (err) {
    res.status(502).json({
      success: false,
      message: err.message || 'Failed to fetch tracking',
    });
  }
});

/**
 * POST /api/shiprocket/cancel/:orderId
 * Cancel an order if it is within 12 hours and has no AWB.
 * Reflects in both DB and Shiprocket.
 */
router.post('/cancel/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId required' });
    }

    const auth = await verifyAuthWithRole(req.headers.authorization);
    if (!auth) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const admin = getSupabaseAdmin();
    if (!admin) {
      return res.status(500).json({ success: false, message: 'Server configuration error' });
    }

    const { data: order, error } = await admin
      .from('orders')
      .select('id, user_id, created_at, awb_code, shiprocket_order_id, status')
      .eq('id', orderId)
      .maybeSingle();

    if (error || !order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    if (order.user_id !== auth.userId && !auth.isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    if (order.status === 'Cancelled' || order.status === 'Canceled') {
      return res.status(400).json({ success: false, message: 'Order is already canceled' });
    }

    if (order.awb_code) {
      return res.status(400).json({ success: false, message: 'Order cannot be canceled because it has already been shipped (AWB generated)' });
    }

    const createdTime = new Date(order.created_at).getTime();
    const now = Date.now();
    const diffHours = (now - createdTime) / (1000 * 60 * 60);

    if (diffHours > 12) {
      return res.status(400).json({ success: false, message: 'Order can only be canceled within 12 hours of placement' });
    }

    let srCanceled = false;
    if (order.shiprocket_order_id) {
      try {
        await cancelOrder(order.shiprocket_order_id);
        srCanceled = true;
      } catch (srErr) {
        console.error('Shiprocket cancel error:', srErr.message);
        // If shiprocket order wasn't found or already canceled, we still want to cancel locally.
        if (!/404|not found/i.test(srErr.message)) {
          return res.status(502).json({ success: false, message: 'Failed to cancel order with shipping partner: ' + srErr.message });
        }
      }
    }

    const { error: updateError } = await admin
      .from('orders')
      .update({ status: 'Cancelled', shipment_status: 'CANCELED' })
      .eq('id', orderId);

    if (updateError) {
      return res.status(500).json({ success: false, message: 'Failed to update order status in database' });
    }

    res.json({ success: true, message: 'Order canceled successfully' });
  } catch (err) {
    console.error('Cancel order route error:', err);
    res.status(500).json({ success: false, message: 'Internal server error while canceling order' });
  }
});

export default router;
