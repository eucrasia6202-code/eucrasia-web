import axios from "axios";

/**
 * Shiprocket API helper - backend only.
 * Credentials from process.env (never exposed to frontend).
 * Uses lazy loading so dotenv runs before env is read.
 */

function getConfig() {
  const email = (process.env.SHIPROCKET_EMAIL || '').trim();
  const password = (process.env.SHIPROCKET_PASSWORD || '').trim();
  const pickupPincode = String(process.env.SHIPROCKET_PICKUP_PINCODE || '').replace(/\D/g, '').slice(0, 6);
  return {
    baseUrl: (process.env.SHIPROCKET_BASE_URL || 'https://apiv2.shiprocket.in').replace(/\/$/, ''),
    email,
    password,
    pickupLocation: (process.env.SHIPROCKET_PICKUP_LOCATION || 'warehouse').trim(),
    pickupPincode: pickupPincode || null,
    hasCredentials: !!email && !!password,
  };
}

let cachedToken = null;
let tokenExpiry = 0;
const TOKEN_TTL_MS = 23 * 60 * 60 * 1000; // Shiprocket token ~24h

export function getCredentials() {
  return { hasCredentials: getConfig().hasCredentials };
}

/** Force refresh token (call when API returns token_expired) */
export function clearTokenCache() {
  cachedToken = null;
  tokenExpiry = 0;
}

function isTokenError(errorLike) {
  const status = Number(errorLike?.response?.status || 0);
  const data = errorLike?.response?.data ?? errorLike?.data ?? {};
  const raw = typeof data === "string" ? data : JSON.stringify(data);
  return status === 401 || /token_expired|unauthorized|invalid.*token/i.test(raw);
}

function extractShiprocketError(error, fallbackMessage) {
  const status = error?.response?.status;
  const data = error?.response?.data;
  // Always log full detail — critical for diagnosing 422/401 in production
  console.error("[Shiprocket] API error:", {
    status,
    message: error?.message,
    data: JSON.stringify(data ?? null),
  });
  if (!data) return fallbackMessage;
  if (typeof data === "string") return data;
  // Flatten nested errors object into readable string
  const nestedErrors = data.errors && typeof data.errors === 'object' && !Array.isArray(data.errors)
    ? Object.entries(data.errors).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join(' | ')
    : null;
  return data.message || data.error || nestedErrors || (Array.isArray(data.errors) ? data.errors.join(" ") : null) || fallbackMessage;
}

async function requestWithAuth(config, { retryOnAuth = true } = {}) {
  const { baseUrl } = getConfig();
  const token = await getToken();

  try {
    return await axios({
      baseURL: baseUrl,
      timeout: 30000,
      ...config,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(config.headers || {}),
      },
    });
  } catch (error) {
    if (retryOnAuth && isTokenError(error)) {
      clearTokenCache();
      const freshToken = await getToken(true);
      return axios({
        baseURL: baseUrl,
        timeout: 30000,
        ...config,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${freshToken}`,
          ...(config.headers || {}),
        },
      });
    }
    throw error;
  }
}

export async function getToken(forceRefresh = false) {
  const { email, password, baseUrl } = getConfig();
  if (!email || !password) {
    throw new Error('Shiprocket credentials not configured (SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD)');
  }

  if (!forceRefresh && cachedToken && Date.now() < tokenExpiry) return cachedToken;

  let data;
  try {
    const response = await axios.post(
      `${baseUrl}/v1/external/auth/login`,
      { email, password },
      { headers: { "Content-Type": "application/json" }, timeout: 30000 }
    );
    data = response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket auth failed"));
  }

  if (!data.token) {
    throw new Error("Shiprocket auth failed: token missing in response");
  }

  cachedToken = data.token;
  tokenExpiry = Date.now() + TOKEN_TTL_MS;
  return cachedToken;
}

/**
 * Fetch shipping rates from Shiprocket Courier Serviceability API.
 * Returns the lowest available rate for the given delivery pincode and weight.
 *
 * @param {Object} opts
 * @param {string} deliveryPostcode - Customer delivery pincode (6 digits)
 * @param {number} weightKg - Total weight in kg (product + packaging)
 * @param {number} [cod=0] - 0 = Prepaid, 1 = Cash on Delivery
 * @param {string} [mode='Surface'] - 'Surface' or 'Air'
 * @returns {Promise<{ shippingCharge: number, courierName?: string, estimatedDays?: string }>}
 */
export async function getShiprocketRates({ deliveryPostcode, weightKg, cod = 0, mode = 'Surface' }) {
  const { baseUrl, pickupPincode } = getConfig();

  if (!pickupPincode) {
    throw new Error('SHIPROCKET_PICKUP_PINCODE not configured in .env');
  }

  const deliveryPin = String(deliveryPostcode || '').replace(/\D/g, '').slice(0, 6);
  if (!deliveryPin || deliveryPin.length !== 6) {
    throw new Error('Valid 6-digit delivery pincode required');
  }

  const weight = Math.max(0.5, Number(weightKg) || 0.5);

  let data;
  try {
    const response = await requestWithAuth({
      method: "GET",
      url: "/v1/external/courier/serviceability/",
      params: {
        pickup_postcode: pickupPincode,
        delivery_postcode: deliveryPin,
        weight: String(weight),
        cod: String(cod),
        mode: mode,
      },
    });
    data = response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket serviceability failed"));
  }

  // Response: data.available_courier_companies or data.data.available_courier_companies
  const companies = data?.data?.available_courier_companies ?? data?.available_courier_companies ?? [];
  if (!Array.isArray(companies) || companies.length === 0) {
    throw new Error('No courier available for this pincode');
  }

  // Find lowest rate - field may be rate, charge, or freight_charge
  let lowest = null;
  for (const c of companies) {
    const rate = Number(c.rate ?? c.charge ?? c.freight_charge ?? c.courier_charge ?? 0);
    if (rate > 0 && (lowest === null || rate < lowest.rate)) {
      lowest = {
        rate,
        courierId: c.courier_id ?? c.id ?? null,
        courierName: c.courier_name ?? c.name ?? c.courier ?? 'Courier',
        estimatedDays: c.etd ?? c.estimated_delivery_days ?? c.delivery_days ?? null,
      };
    }
  }

  if (!lowest) {
    throw new Error('No valid shipping rate for this pincode');
  }

  return {
    shippingCharge: Math.round(lowest.rate * 100) / 100,
    courierId: lowest.courierId,
    courierName: lowest.courierName,
    estimatedDays: lowest.estimatedDays,
  };
}

const VOLUMETRIC_DIVISOR = 5000; // Shiprocket: L×B×H/5000 = volumetric kg

/**
/**
 * Get parcel dimensions (cm) dynamically matching the weight to prevent Shiprocket
 * from overriding the weight via L*B*H/5000 calculations.
 */
function getParcelDimensionsForWeight(weightKg) {
  const w = Math.max(0.1, Number(weightKg) || 0.5);
  const side = Math.max(5, Math.round(Math.pow(w * 5000, 1 / 3)));
  return { length: side, breadth: side, height: side };
}

/**
 * Compute chargeable weight (max of dead weight and volumetric weight).
 * Shiprocket charges on chargeable weight; Serviceability API needs this for accurate rates.
 */
export function computeChargeableWeight(deadWeightKg, dimensions = null) {
  const dead = Math.max(0.1, Number(deadWeightKg) || 0.5);
  const dims = dimensions || getParcelDimensionsForWeight(dead);
  const volumetric = (dims.length * dims.breadth * dims.height) / VOLUMETRIC_DIVISOR;
  const chargeable = Math.max(dead, volumetric);
  return Math.round(chargeable * 100) / 100;
}

/**
 * Get parcel dimensions (L,B,H in cm) for a given volumetric weight in kg.
 */
function getDimensionsForVolumetric(volumetricKg) {
  const v = Math.max(0.1, Number(volumetricKg) || 0.5);
  const side = Math.max(5, Math.round(Math.pow(v * 5000, 1 / 3)));
  return { length: side, breadth: side, height: side };
}

/**
 * Compute chargeable weight from cart items, using product dimensions when set in dashboard.
 * Sums weight for ALL items (2, 3, 4+ combos): deadWeight = Σ(weight × quantity) per item + packaging.
 * Items can have length_cm, breadth_cm, height_cm (from product). Falls back to weight-based estimate.
 * Returns { chargeableWeight, parcelDimensions }.
 */
export function computeChargeableWeightFromItems(items, productsFromDb = {}) {
  // Read exact packaging configs if available, otherwise assume 0 to honor DB strictly
  const PACKAGING_WEIGHT = process.env.SHIPROCKET_PACKAGING_WEIGHT != null ? Number(process.env.SHIPROCKET_PACKAGING_WEIGHT) : 0;
  let deadWeight = 0;
  let totalVolumetric = 0;

  for (const i of items || []) {
    const qty = Math.max(0, Number(i.quantity) || 0);
    if (qty <= 0) continue;

    const w = resolveItemWeight(i, productsFromDb[i.id] ?? null);
    deadWeight += w * qty;

    const L = i.length_cm ?? productsFromDb[i.id]?.length_cm;
    const B = i.breadth_cm ?? productsFromDb[i.id]?.breadth_cm;
    const H = i.height_cm ?? productsFromDb[i.id]?.height_cm;
    if (L != null && L > 0 && B != null && B > 0 && H != null && H > 0) {
      totalVolumetric += (L * B * H) / VOLUMETRIC_DIVISOR * qty;
    } else {
      const dims = getParcelDimensionsForWeight(w);
      totalVolumetric += (dims.length * dims.breadth * dims.height) / VOLUMETRIC_DIVISOR * qty;
    }
  }

  deadWeight = Math.max(0.1, deadWeight + PACKAGING_WEIGHT);
  const chargeable = Math.max(deadWeight, totalVolumetric);
  const chargeableWeight = Math.round(chargeable * 100) / 100;
  
  // Use exact deadWeight derived dimensions to ensure Shiprocket honors requested DB weight
  const parcelDimensions = getDimensionsForVolumetric(deadWeight);

  return { chargeableWeight, deadWeight, parcelDimensions };
}

function safeParseWeight(wRaw) {
  if (wRaw == null || wRaw === '') return null;
  const parsed = Number(String(wRaw).replace(/[^0-9.]/g, ""));
  return !isNaN(parsed) && parsed > 0 ? parsed : null;
}

export function resolveItemWeight(item, productFromDb = null) {
  const dbWeight = safeParseWeight(productFromDb?.weight);
  if (dbWeight) return dbWeight;

  const itemWeight = safeParseWeight(item?.weight);
  if (itemWeight) return itemWeight;

  // Fallback lowest viable minimal weight to avoid inflating shipping fees if someone forgets to input in dashboard
  return 0.1;
}

/**
 * Build Shiprocket adhoc order payload from frontend request.
 * productWeights: { [productId]: weightKg } from DB; used for accurate total weight.
 * productsFromDb: { [productId]: { weight?, description? } } – optional, for dynamic weight resolution.
 */
export function buildOrderPayload({ orderId, buyer, items, subTotal, productWeights = {}, productsFromDb = null }) {
  const { pickupLocation } = getConfig();
  const fullName = (buyer?.name || '').trim();
  const nameParts = fullName.split(/\s+/);
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || '';

  const orderItems = (items || []).map((item, i) => ({
    name: item.name || "Eucrasia Product",
    sku: item.id || `item-${i + 1}`,
    units: item.quantity || 1,
    selling_price: item.price || 0,
    discount: 0,
    tax: 0,
    hsn: 2202,
  }));

  const dbMap = productsFromDb || {};
  const { chargeableWeight, deadWeight, parcelDimensions: dims } = computeChargeableWeightFromItems(items, dbMap);

  // Shiprocket recommends numeric order_id; derive from UUID to avoid "character values" issues
  const srOrderId = (() => {
    if (orderId == null) return String(Date.now());
    const s = String(orderId).replace(/-/g, '');
    const num = parseInt(s.slice(0, 8), 16);
    return Number.isNaN(num) ? String(orderId) : String(num);
  })();

  return {
    order_id: srOrderId,
    order_date: new Date().toISOString().slice(0, 19).replace('T', ' '),
    pickup_location: pickupLocation,
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: buyer?.address || '',
    billing_city: buyer?.city || '',
    billing_pincode: String(buyer?.pin || '').replace(/\D/g, '').slice(0, 6),
    billing_state: buyer?.state || '',
    billing_country: 'India',
    billing_email: buyer?.email || '',
    billing_phone: (() => {
      const raw = String(buyer?.phone || '').replace(/\D/g, '');
      const ten = raw.length > 10 ? raw.slice(-10) : raw;
      if (ten.length === 10 && /^[6-9]\d{9}$/.test(ten)) return ten;
      return '9876543210';
    })(),
    shipping_is_billing: true,
    order_items: orderItems,
    payment_method: 'Prepaid',
    sub_total: subTotal,
    length: dims.length,
    breadth: dims.breadth,
    height: dims.height,
    weight: Math.round(deadWeight * 100) / 100,
  };
}

/**
 * Create order in Shiprocket
 */
export async function createOrder(payload) {
  try {
    const response = await requestWithAuth({
      method: "POST",
      url: "/v1/external/orders/create/adhoc",
      data: payload,
    });
    return response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket order creation failed"));
  }
}

/**
 * Fetch order details from Shiprocket by order_id.
 * Accepts: Shiprocket order_id (86913757) or custom order_id we sent (759678).
 */
export async function getOrderByOrderId(orderId) {
  try {
    const response = await requestWithAuth({
      method: "GET",
      url: `/v1/external/orders/view/${orderId}`,
    });
    return response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket order fetch failed"));
  }
}

/**
 * List orders from Shiprocket (fallback when view fails).
 * GET /v1/external/orders returns paginated orders.
 */
export async function getOrdersList(params = {}) {
  try {
    const response = await requestWithAuth({
      method: "GET",
      url: "/v1/external/orders",
      params: {
        page: String(params.page ?? 1),
        ...(params.per_page != null && { per_page: String(params.per_page) }),
      },
    });
    return response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket orders list failed"));
  }
}

/**
 * Assign courier and generate AWB for a shipment.
 * Automatically selects the lowest-rate courier if courierId not provided.
 *
 * @param {number} shipmentId - Shiprocket shipment ID from create order response
 * @param {number|null} [courierId] - Courier ID to assign (from serviceability). If null, Shiprocket uses default.
 * @returns {Promise<{ awb_code?: string, courier_name?: string, status?: string }>}
 */
export async function assignAwb(shipmentId, courierId = null) {
  const body = { shipment_id: Number(shipmentId) };
  if (courierId != null) body.courier_id = Number(courierId);
  let data;
  try {
    const response = await requestWithAuth({
      method: "POST",
      url: "/v1/external/courier/assign/awb",
      data: body,
    });
    data = response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket assign AWB failed"));
  }

  return {
    awb_code: data?.awb_code ?? data?.awb ?? null,
    courier_name: data?.courier_name ?? data?.courier ?? null,
    status: data?.status ?? null,
  };
}

/**
 * Cancel order in Shiprocket.
 * @param {number|string} shiprocketOrderId - Shiprocket order ID (integer)
 * @returns {Promise<{ success: boolean, message?: string }>}
 */
export async function cancelOrder(shiprocketOrderId) {
  const id = Number(shiprocketOrderId);
  if (!id || !Number.isInteger(id)) {
    throw new Error('Valid Shiprocket order ID required');
  }
  try {
    const response = await requestWithAuth({
      method: "POST",
      url: "/v1/external/orders/cancel",
      data: { ids: [id] },
    });
    return { success: true, ...(response.data || {}) };
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket cancel failed"));
  }
}

/**
 * Fetch tracking by AWB code
 */
export async function getTrackingByAwb(awbCode) {
  try {
    const response = await requestWithAuth({
      method: "GET",
      url: `/v1/external/courier/track/awb/${encodeURIComponent(awbCode)}`,
    });
    return response.data || {};
  } catch (error) {
    throw new Error(extractShiprocketError(error, "Shiprocket tracking failed"));
  }
}
