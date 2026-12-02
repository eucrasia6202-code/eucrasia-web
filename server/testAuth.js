import * as url from "url";
import * as path from "path";
import dotenv from "dotenv";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

import { getToken } from "./utils/shiprocket.js";

async function test() {
  try {
    const token = await getToken(true);
    console.log("SUCCESS! Token received:", token.substring(0, 15) + "...");
  } catch (err) {
    console.error("FAILED TO GET TOKEN:", err.message);
  }
}

test();
