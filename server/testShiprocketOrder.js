import "./loadEnv.js";
import { getToken, createOrder, buildOrderPayload, getCredentials } from "./utils/shiprocket.js";
import { createClient } from "@supabase/supabase-js";

async function main() {
  console.log("\n=== Shiprocket Diagnostic ===\n");

  // 1. Check credentials
  const creds = getCredentials();
  console.log("1. Credentials configured:", creds.hasCredentials);
  const email = process.env.SHIPROCKET_EMAIL;
  const pickup = process.env.SHIPROCKET_PICKUP_LOCATION;
  const pickupPin = process.env.SHIPROCKET_PICKUP_PINCODE;
  console.log("   Email:", email);
  console.log("   Pickup location:", pickup);
  console.log("   Pickup pincode:", pickupPin);

  if (!creds.hasCredentials) {
    console.error("❌ Credentials missing. Check .env");
    process.exit(1);
  }

  // 2. Test login / token
  console.log("\n2. Testing Shiprocket login...");
  let token;
  try {
    token = await getToken(true); // force fresh
    console.log("   ✅ Login OK. Token length:", token?.length ?? 0);
  } catch (err) {
    console.error("   ❌ Login FAILED:", err.message);
    process.exit(1);
  }

  // 3. Test order creation with minimal test payload
  console.log("\n3. Testing dynamic weight lookup from database...");
  const supabase = createClient(
    process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY
  );

  // Grab the first kit or product from DB
  const { data: dbItem, error } = await supabase.from('products').select('*').limit(1).single();
  
  if (error || !dbItem) {
    console.error("   ❌ Could not connect to DB or find products:", error?.message);
    process.exit(1);
  }

  const testProductId = dbItem.id;
  console.log(`   Found Product in DB: ${dbItem.title}`);
  console.log(`   Weight inside DB: ${dbItem.weight || "Not set (will use default)"}`);

  const productsFromDb = {
    [testProductId]: {
      weight: dbItem.weight || 0.5,
      description: dbItem.description,
      length_cm: dbItem.length_cm,
      breadth_cm: dbItem.breadth_cm,
      height_cm: dbItem.height_cm,
    }
  };

  console.log("\n4. Creating test order with dynamic weight...");
  const testOrderId = "test-" + Date.now();
  const payload = buildOrderPayload({
    orderId: testOrderId,
    buyer: {
      name: "Test Customer",
      email: "test@example.com",
      phone: "9876543210",
      address: "123 Test Street",
      city: "Hyderabad",
      state: "Telangana",
      pin: pickupPin || "500060",
    },
    items: [
      { id: testProductId, name: dbItem.title, price: 500, quantity: 2 }, // Buying 2 units
    ],
    subTotal: 1000,
    productsFromDb
  });

  console.log("   Payload:");
  console.log("   order_id:", payload.order_id);
  console.log("   pickup_location:", payload.pickup_location);
  console.log("   billing_pincode:", payload.billing_pincode);
  console.log("   billing_phone:", payload.billing_phone);
  console.log("   weight:", payload.weight, "kg");
  console.log("   sub_total:", payload.sub_total);
  console.log("   Full payload:", JSON.stringify(payload, null, 2));

  try {
    const result = await createOrder(payload);
    console.log("\n   ✅ Order created in Shiprocket!");
    console.log("   Response:", JSON.stringify(result, null, 2));
  } catch (err) {
    console.error("\n   ❌ Order creation FAILED:", err.message);
    console.log("\n   This is why orders aren't appearing in Shiprocket panel.");
  }
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
