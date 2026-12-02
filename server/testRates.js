import * as url from "url";
import * as path from "path";
import dotenv from "dotenv";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

import { getOrdersList } from "./utils/shiprocket.js";

async function test() {
  try {
    console.log("Fetching orders list...");
    const orders = await getOrdersList();
    console.log("SUCCESS! Got orders:", Object.keys(orders));
  } catch (err) {
    console.error("FAILED ORDERS:");
    console.error(err);
  }
}

test();
